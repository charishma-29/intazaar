import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  recordVerificationResult,
  startCallSession,
  stepAgent,
  stepCallee,
  summarizeCallOutcome,
} from './src/server/callEngine.ts';
import { buildLocalPlanSummary } from './src/utils/localSummary.ts';
import type { LanguageCode } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_LANGUAGES: Record<LanguageCode, string> = {
  'en-IN': 'English',
  'hi-IN': 'Hindi (Devanagari script)',
  'ta-IN': 'Tamil (Tamil script)',
  'te-IN': 'Telugu (Telugu script)',
  'bn-IN': 'Bengali (Bengali script)',
  'mr-IN': 'Marathi (Devanagari script)',
  'gu-IN': 'Gujarati (Gujarati script)',
  'kn-IN': 'Kannada (Kannada script)',
  'ml-IN': 'Malayalam (Malayalam script)',
  'pa-IN': 'Punjabi (Gurmukhi script)',
};

const TTS_LANG_SHORT: Record<LanguageCode, string> = {
  'en-IN': 'en',
  'hi-IN': 'hi',
  'ta-IN': 'ta',
  'te-IN': 'te',
  'bn-IN': 'bn',
  'mr-IN': 'mr',
  'gu-IN': 'gu',
  'kn-IN': 'kn',
  'ml-IN': 'ml',
  'pa-IN': 'pa',
};

function sanitizeSummaryOutput(raw: string | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^["'`]+|["'`]+$/g, '');
  if (!cleaned) return null;
  if (
    cleaned.startsWith('{') ||
    cleaned.startsWith('[') ||
    /RESOURCE_EXHAUSTED|UNAVAILABLE|high demand|quota|429|503|PERMISSION_DENIED|API_KEY_INVALID/i.test(
      cleaned
    )
  ) {
    return null;
  }
  return cleaned;
}

function isTransient503Error(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /503|UNAVAILABLE|high demand/i.test(msg);
}

function splitTtsChunks(text: string, maxLen = 190): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const chunks: string[] = [];
  let remaining = clean;
  while (remaining.length > 0 && chunks.length < 3) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }
    let splitAt = remaining.lastIndexOf(' ', maxLen);
    if (splitAt < Math.floor(maxLen * 0.5)) {
      splitAt = maxLen;
    }
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }
  return chunks.filter(Boolean);
}

async function fetchFallbackOnlineTts(
  text: string,
  languageCode: LanguageCode
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const shortLang = TTS_LANG_SHORT[languageCode];
  const chunks = splitTtsChunks(text, 190);
  if (chunks.length === 0) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const buffers = await Promise.all(
      chunks.map(async (chunk) => {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
          chunk
        )}&tl=${encodeURIComponent(shortLang)}&client=tw-ob`;
        const response = await fetch(url, {
          method: 'GET',
          headers: { 'User-Agent': 'Mozilla/5.0' },
          signal: controller.signal,
        });
        if (!response.ok) return null;
        const arr = await response.arrayBuffer();
        return arr && arr.byteLength > 0 ? Buffer.from(arr) : null;
      })
    );
    clearTimeout(timer);

    const validBuffers: Buffer[] = [];
    for (const b of buffers) {
      if (b) validBuffers.push(b);
    }
    if (validBuffers.length === 0) return null;
    const combined = Buffer.concat(validBuffers);
    return {
      audioBase64: combined.toString('base64'),
      mimeType: 'audio/mpeg',
    };
  } catch {
    clearTimeout(timer);
    return null;
  }
}

const apiKey = process.env.GEMINI_API_KEY?.trim();
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

async function generateSummaryWithBudget(
  promptParts: string,
  budgetMs: number
): Promise<string | null> {
  if (!ai) return null;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    const responsePromise = ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptParts,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You write concise, friendly 1-sentence helpline call summaries in the exact requested Indian language or English.',
      },
    });
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('Summary timed out')), budgetMs);
    });
    const response = await Promise.race([responsePromise, timeoutPromise]);
    if (timeoutId) clearTimeout(timeoutId);
    return sanitizeSummaryOutput(response.text);
  } catch (err) {
    if (timeoutId) clearTimeout(timeoutId);
    throw err;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/plan-summary', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const problemText =
      typeof body.problemText === 'string' ? body.problemText.trim().slice(0, 500) : '';
    const organizationName =
      typeof body.organizationName === 'string'
        ? body.organizationName.trim().slice(0, 140)
        : 'Helpline';
    const amount = typeof body.amount === 'string' ? body.amount.trim().slice(0, 40) : null;
    const rawLang = typeof body.languageCode === 'string' ? body.languageCode : 'en-IN';
    const languageCode: LanguageCode =
      rawLang in VALID_LANGUAGES ? (rawLang as LanguageCode) : 'en-IN';
    const familyMemberName =
      typeof body.familyMemberName === 'string' && body.familyMemberName.trim()
        ? body.familyMemberName.trim().slice(0, 80)
        : null;

    if (!problemText) {
      res.status(400).json({ error: 'Problem text is required.' });
      return;
    }

    const localFallback = buildLocalPlanSummary({
      problemText,
      organizationName,
      amount,
      languageCode,
      familyMemberName,
    });

    if (!ai) {
      res.json({ summary: localFallback, source: 'local' });
      return;
    }

    const targetLanguage = VALID_LANGUAGES[languageCode];
    const promptParts = [
      `Write ONE short, warm, plain-language sentence in ${targetLanguage} summarizing this helpline call plan.`,
      `User problem: "${problemText}"`,
      `Organization to call: ${organizationName}`,
      amount ? `Amount mentioned: ${amount}` : '',
      familyMemberName ? `Calling on behalf of: ${familyMemberName}` : '',
      `Rules: Output only that single sentence in ${targetLanguage}. Do not use markdown, JSON, quotes, or technical jargon.`,
    ]
      .filter(Boolean)
      .join('\n');

    const startedAt = Date.now();
    try {
      const firstTry = await generateSummaryWithBudget(promptParts, 3200);
      if (firstTry) {
        res.json({ summary: firstTry, source: 'gemini' });
        return;
      }
      res.json({ summary: localFallback, source: 'local' });
    } catch (firstErr) {
      const elapsed = Date.now() - startedAt;
      if (isTransient503Error(firstErr) && elapsed < 2500) {
        try {
          await new Promise((r) => setTimeout(r, 150));
          const remainingBudget = Math.max(1200, 5000 - (Date.now() - startedAt));
          const retryResult = await generateSummaryWithBudget(
            promptParts,
            remainingBudget
          );
          if (retryResult) {
            res.json({ summary: retryResult, source: 'gemini' });
            return;
          }
        } catch {
          console.info('[Intazaar] Using localized fallback summary after retry.');
        }
      } else {
        console.info('[Intazaar] Using localized fallback summary.');
      }
      res.json({ summary: localFallback, source: 'local' });
    }
  });

  const loggedTtsLangs = new Set<LanguageCode>();

  app.post('/api/tts', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 500) : '';
    const rawLang = typeof body.language === 'string' ? body.language : 'en-IN';
    const languageCode: LanguageCode =
      rawLang in VALID_LANGUAGES ? (rawLang as LanguageCode) : 'en-IN';

    if (!text) {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }

    if (!loggedTtsLangs.has(languageCode)) {
      loggedTtsLangs.add(languageCode);
      console.info(`[Intazaar] Using fallback TTS for ${languageCode}.`);
    }

    const onlineAudio = await fetchFallbackOnlineTts(text, languageCode);
    if (onlineAudio) {
      res.json({
        audioBase64: onlineAudio.audioBase64,
        mimeType: onlineAudio.mimeType,
        source: 'online-tts',
      });
      return;
    }

    res.json({
      audioBase64: null,
      fallback: 'browser',
      source: 'browser',
    });
  });

  app.post('/api/call/start', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { callId } = startCallSession({
      scenarioId: body.scenarioId,
      userName: body.userName,
      language: body.language,
      problemText: body.problemText,
      amount: body.amount,
      organization: body.organization,
      trustStatus: body.trustStatus,
    });
    res.json({ callId });
  });

  app.post('/api/call/summarize', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const callId = typeof body.callId === 'string' ? body.callId.trim() : undefined;
    const rawLang = typeof body.targetLanguage === 'string' ? body.targetLanguage : 'en-IN';
    const targetLanguage: LanguageCode =
      rawLang in VALID_LANGUAGES ? (rawLang as LanguageCode) : 'en-IN';
    const rawScenario = typeof body.scenarioId === 'string' ? body.scenarioId : undefined;
    const scenarioId =
      rawScenario === 'bank' ||
      rawScenario === 'scholarship' ||
      rawScenario === 'dth' ||
      rawScenario === 'general'
        ? rawScenario
        : undefined;
    const outcomeText =
      typeof body.outcomeText === 'string' ? body.outcomeText.trim().slice(0, 600) : '';
    const organizationName =
      typeof body.organizationName === 'string'
        ? body.organizationName.trim().slice(0, 140)
        : undefined;
    const ticket =
      typeof body.ticket === 'string' && body.ticket.trim()
        ? body.ticket.trim().slice(0, 40)
        : null;
    const endedEarly = Boolean(body.endedEarly);
    const durationSeconds =
      typeof body.durationSeconds === 'number' && Number.isFinite(body.durationSeconds)
        ? Math.max(0, Math.round(body.durationSeconds))
        : undefined;
    const transcriptLines = Array.isArray(body.transcriptLines)
      ? body.transcriptLines
          .filter(
            (item: unknown): item is { sender: string; text: string; masked?: boolean } =>
              Boolean(item) &&
              typeof item === 'object' &&
              typeof (item as { sender?: unknown }).sender === 'string' &&
              (item as { sender: string }).sender !== 'system' &&
              !(item as { masked?: unknown }).masked &&
              typeof (item as { text?: unknown }).text === 'string'
          )
          .slice(-10)
          .map((item: { sender: string; text: string }) => ({
            sender: item.sender,
            text: item.text.trim().slice(0, 240),
          }))
      : undefined;

    const result = await summarizeCallOutcome(
      {
        callId,
        targetLanguage,
        scenarioId,
        outcomeText,
        organizationName,
        ticket,
        endedEarly,
        durationSeconds,
        transcriptLines,
      },
      ai
    );
    res.json(result);
  });

  app.post('/api/call/callee', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const callId = typeof body.callId === 'string' ? body.callId.trim() : '';
    if (!callId) {
      res.status(400).json({ error: 'callId is required.' });
      return;
    }

    try {
      const reply = await stepCallee(callId, ai);
      res.json(reply);
    } catch (err) {
      if (err instanceof Error && err.message === 'CALL_NOT_FOUND') {
        res.status(404).json({ error: 'Call session not found.' });
        return;
      }
      res.status(500).json({ error: 'Unable to advance callee turn.' });
    }
  });

  app.post('/api/call/agent', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const callId = typeof body.callId === 'string' ? body.callId.trim() : '';
    const rawMsg =
      typeof body.calleeMessage === 'string'
        ? body.calleeMessage
        : typeof body.lastMessage === 'string'
          ? body.lastMessage
          : typeof body.message === 'string'
            ? body.message
            : body.calleeMessage &&
                typeof body.calleeMessage === 'object' &&
                typeof (body.calleeMessage as { say?: unknown }).say === 'string'
              ? (body.calleeMessage as { say: string }).say
              : '';

    if (!callId || !rawMsg.trim()) {
      res.status(400).json({ error: 'callId and calleeMessage are required.' });
      return;
    }

    try {
      const move = await stepAgent(callId, rawMsg, ai);
      res.json(move);
    } catch (err) {
      if (err instanceof Error && err.message === 'CALL_NOT_FOUND') {
        res.status(404).json({ error: 'Call session not found.' });
        return;
      }
      res.status(500).json({ error: 'Unable to advance agent turn.' });
    }
  });

  app.post('/api/call/verification-result', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const callId = typeof body.callId === 'string' ? body.callId.trim() : '';
    const rawResult =
      body.result ?? body.status ?? body.word;
    const result =
      rawResult === 'ok' || rawResult === 'wrong' ? rawResult : null;

    if (!callId || !result) {
      res.status(400).json({ error: 'callId and result ("ok" or "wrong") are required.' });
      return;
    }

    try {
      recordVerificationResult(callId, result);
      res.json({ ok: true, result });
    } catch (err) {
      if (err instanceof Error && err.message === 'CALL_NOT_FOUND') {
        res.status(404).json({ error: 'Call session not found.' });
        return;
      }
      res.status(500).json({ error: 'Unable to record verification result.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    // Serve a clean WebSocket-free /@vite/client stub so Vite 8 never logs
    // "[vite] connecting..." or throws "WebSocket closed without opened." in hosted preview.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();

export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}

export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}

export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}

export function injectQuery(url) {
  return url;
}

export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Intazaar server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
