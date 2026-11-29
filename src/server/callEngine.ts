import crypto from 'crypto';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildAgentSystemPrompt,
  buildCalleeSystemPrompt,
  cleanPurposeForCall,
  extractPreferredTimeFromProblem,
  isDirectHumanVenue,
  resolveScenarioId,
  SCENARIOS,
  type ScenarioDefinition,
  type ScenarioId,
  type VerificationKind,
} from './scenarios.ts';
import {
  CALL_FALLBACKS,
  LANGUAGE_PROMPT_NAMES,
  resolveCallLanguage,
} from './callFallbacks.ts';
import {
  buildLocalPostCallSummary,
  CLARIFY_REPLIES,
} from './postCallSummaries.ts';
import type { LanguageCode } from '../types.ts';

const SCRIPT_RANGES: Record<Exclude<LanguageCode, 'en-IN'>, RegExp> = {
  'hi-IN': /[\u0900-\u097F]/g,
  'mr-IN': /[\u0900-\u097F]/g,
  'bn-IN': /[\u0980-\u09FF]/g,
  'pa-IN': /[\u0A00-\u0A7F]/g,
  'gu-IN': /[\u0A80-\u0AFF]/g,
  'ta-IN': /[\u0B80-\u0BFF]/g,
  'te-IN': /[\u0C00-\u0C7F]/g,
  'kn-IN': /[\u0C80-\u0CFF]/g,
  'ml-IN': /[\u0D00-\u0D7F]/g,
};

export function detectMessageLanguage(
  text: string,
  preferredDevanagari: LanguageCode = 'hi-IN'
): LanguageCode | null {
  const scrubbed = text
    .replace(/\b[A-Z]{2,6}-\d{3,8}\b/g, ' ')
    .replace(/\b(?:AI|OTP|UPI|DTH|TV|SMS|IVR|Intazaar)\b/gi, ' ')
    .trim();
  if (!scrubbed) return null;

  const counts: Array<{ lang: Exclude<LanguageCode, 'en-IN'>; count: number }> = [
    { lang: 'te-IN', count: (scrubbed.match(/[\u0C00-\u0C7F]/g) || []).length },
    { lang: 'ta-IN', count: (scrubbed.match(/[\u0B80-\u0BFF]/g) || []).length },
    { lang: 'bn-IN', count: (scrubbed.match(/[\u0980-\u09FF]/g) || []).length },
    { lang: 'gu-IN', count: (scrubbed.match(/[\u0A80-\u0AFF]/g) || []).length },
    { lang: 'kn-IN', count: (scrubbed.match(/[\u0C80-\u0CFF]/g) || []).length },
    { lang: 'ml-IN', count: (scrubbed.match(/[\u0D00-\u0D7F]/g) || []).length },
    { lang: 'pa-IN', count: (scrubbed.match(/[\u0A00-\u0A7F]/g) || []).length },
  ];

  const devanagariCount = (scrubbed.match(/[\u0900-\u097F]/g) || []).length;
  const topIndic = counts.sort((a, b) => b.count - a.count)[0];

  if (topIndic && topIndic.count >= 2 && topIndic.count >= devanagariCount) {
    return topIndic.lang;
  }

  if (devanagariCount >= 2) {
    if (
      preferredDevanagari === 'mr-IN' ||
      /(नमस्कार|आहे|दाबा|कृपया|अद्यतन|नोंद|शिष्यवृत्ती|तिकीट)/.test(scrubbed)
    ) {
      return 'mr-IN';
    }
    return 'hi-IN';
  }

  const latinCount = (scrubbed.match(/[A-Za-z]/g) || []).length;
  if (latinCount >= 3) {
    return 'en-IN';
  }

  return null;
}

function matchesTargetScript(
  text: string,
  langCode: LanguageCode,
  session: { scenario: { ticket: string }; organization: string; userName: string }
): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;

  // Strip known proper nouns, ticket codes, and short allowed acronyms before checking Latin bleed
  let scrubbed = trimmed
    .replace(session.scenario.ticket, ' ')
    .replace(/\b(?:AI|OTP|UPI|DTH|TV|SMS|IVR|Intazaar)\b/gi, ' ');
  if (session.organization) {
    scrubbed = scrubbed.split(session.organization).join(' ');
  }
  if (session.userName) {
    scrubbed = scrubbed.split(session.userName).join(' ');
  }

  if (langCode === 'en-IN') {
    const hasAnyIndic = /[\u0900-\u0D7F]/.test(scrubbed);
    const latinCount = (scrubbed.match(/[A-Za-z]/g) || []).length;
    return !hasAnyIndic && latinCount >= 3;
  }

  // Non-Devanagari Indian languages must NEVER bleed into Devanagari Hindi
  if (langCode !== 'hi-IN' && langCode !== 'mr-IN') {
    if (/[\u0900-\u097F]/.test(scrubbed)) {
      return false;
    }
  }

  const targetCount = (trimmed.match(SCRIPT_RANGES[langCode]) || []).length;
  const remainingLatinCount = (scrubbed.match(/[A-Za-z]/g) || []).length;

  // Require clear presence of target script and block English sentence drift
  return targetCount >= 4 && remainingLatinCount <= 12;
}

export type CalleeStage =
  | 'menu1'
  | 'menu2'
  | 'menu3'
  | 'hold'
  | 'human'
  | 'listen'
  | 'verify'
  | 'answer'
  | 'close';

export interface CalleeResponse {
  say: string;
  stage: CalleeStage;
  needsVerification: VerificationKind;
  callEnded: boolean;
  ticket: string | null;
  speechLanguage?: LanguageCode;
  source?: 'gemini' | 'fallback';
}

export type AgentAction =
  | 'say'
  | 'press'
  | 'wait'
  | 'ask_user_to_join'
  | 'end';

export interface AgentResponse {
  action: AgentAction;
  say: string | null;
  digit: string | null;
  speechLanguage?: LanguageCode;
  source?: 'gemini' | 'fallback';
}

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export interface CallSession {
  callId: string;
  createdAt: number;
  scenarioId: ScenarioId;
  scenario: ScenarioDefinition;
  isDirectHuman: boolean;
  userName: string;
  language: string;
  activeConversationLanguage: LanguageCode;
  problemText: string;
  amount: string | null;
  organization: string;
  agentHistory: ChatTurn[];
  calleeHistory: ChatTurn[];
  stageOrder: CalleeStage[];
  stageCursor: number;
  verificationState: 'none' | 'awaiting' | 'ok' | 'wrong';
  verificationWrongCount: number;
  lastCalleeResponse: CalleeResponse | null;
  agentHasIntroduced: boolean;
  agentAskedForTicket: boolean;
  agentReceivedResolution: boolean;
  agentFollowUpCount: number;
  agentClarifiedCount: number;
  lastAgentSay: string | null;
}

const sessions = new Map<string, CallSession>();
const MAX_SESSIONS = 200;
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;

function pruneOldSessions(): void {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.createdAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
  while (sessions.size > MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    sessions.delete(oldestKey);
  }
}

function buildStageOrder(
  scenario: ScenarioDefinition,
  isDirectHuman: boolean
): CalleeStage[] {
  if (isDirectHuman) {
    return ['human', 'listen', 'answer', 'close'];
  }
  const stages: CalleeStage[] = [
    'menu1',
    'menu2',
    'menu3',
    'hold',
    'human',
    'listen',
  ];
  if (scenario.verification) {
    stages.push('verify');
  }
  stages.push('answer', 'close');
  return stages;
}

export interface StartCallInput {
  scenarioId?: unknown;
  userName?: unknown;
  language?: unknown;
  problemText?: unknown;
  amount?: unknown;
  organization?: unknown;
  trustStatus?: unknown;
}

export function startCallSession(input: StartCallInput): { callId: string } {
  pruneOldSessions();

  const scenarioId = resolveScenarioId(input.scenarioId);
  const scenario = SCENARIOS[scenarioId];
  const userName =
    typeof input.userName === 'string' && input.userName.trim()
      ? input.userName.trim().slice(0, 80)
      : 'Customer';
  const language = resolveCallLanguage(
    typeof input.language === 'string' && input.language.trim()
      ? input.language.trim().slice(0, 20)
      : 'en-IN'
  );
  const problemText =
    typeof input.problemText === 'string' && input.problemText.trim()
      ? input.problemText.trim().slice(0, 500)
      : 'Help with my request';
  const amount =
    typeof input.amount === 'string' && input.amount.trim()
      ? input.amount.trim().slice(0, 40)
      : null;
  const organization =
    typeof input.organization === 'string' && input.organization.trim()
      ? input.organization.trim().slice(0, 140)
      : scenario.defaultOrgName;

  const isDirectHuman = isDirectHumanVenue({
    scenarioId,
    organization,
    problemText,
    trustStatus: input.trustStatus,
  });

  const callId = crypto.randomUUID();
  const session: CallSession = {
    callId,
    createdAt: Date.now(),
    scenarioId,
    scenario,
    isDirectHuman,
    userName,
    language,
    activeConversationLanguage: language,
    problemText,
    amount,
    organization,
    agentHistory: [],
    calleeHistory: [],
    stageOrder: buildStageOrder(scenario, isDirectHuman),
    stageCursor: 0,
    verificationState: 'none',
    verificationWrongCount: 0,
    lastCalleeResponse: null,
    agentHasIntroduced: false,
    agentAskedForTicket: false,
    agentReceivedResolution: false,
    agentFollowUpCount: 0,
    agentClarifiedCount: 0,
    lastAgentSay: null,
  };

  sessions.set(callId, session);
  return { callId };
}

export function getCallSession(callId: string): CallSession | undefined {
  return sessions.get(callId);
}

const DIRECT_HUMAN_FALLBACKS: Record<
  LanguageCode,
  {
    human: (org: string) => string;
    listen: string;
    answer: (org: string, ticket: string) => string;
  }
> = {
  'en-IN': {
    human: (org) => `Hello, welcome to ${org}! How can I help you today?`,
    listen: 'Sure, let me check our booking log right away. Could you confirm the guest name or preferred time?',
    answer: (org, ticket) =>
      `Your request with ${org} is confirmed. Your reference number is ${ticket}.`,
  },
  'hi-IN': {
    human: (org) => `नमस्ते, ${org} में आपका स्वागत है! आज मैं आपकी क्या सहायता कर सकता हूँ?`,
    listen: 'जी बिल्कुल, मैं अभी देख लेता हूँ। कृपया नाम और समय की पुष्टि कर दें?',
    answer: (org, ticket) =>
      `${org} में आपका अनुरोध पक्का हो गया है। आपका रेफरेंस नंबर ${ticket} है।`,
  },
  'te-IN': {
    human: (org) => `నమస్కారం, ${org}కు స్వాగతం! ఈ రోజు మీకు ఎలా సహాయం చేయగలను?`,
    listen: 'తప్పకుండా, నేను ఇప్పుడే చూస్తాను. దయచేసి పేరు మరియు సమయాన్ని నిర్ధారిస్తారా?',
    answer: (org, ticket) =>
      `${org}లో మీ అభ్యర్థన నిర్ధారించబడింది. మీ రిఫరెన్స్ నంబర్ ${ticket}.`,
  },
  'ta-IN': {
    human: (org) => `வணக்கம், ${org}-க்கு நல்வரவு! இன்று உங்களுக்கு எப்படி உதவலாம்?`,
    listen: 'நிச்சயமாக, இப்போதே பார்க்கிறேன். விருந்தினர் பெயர் மற்றும் நேரத்தை உறுதிப்படுத்த முடியுமா?',
    answer: (org, ticket) =>
      `${org}-இல் உங்கள் கோரிக்கை உறுதி செய்யப்பட்டது. உங்கள் குறிப்பு எண் ${ticket}.`,
  },
  'bn-IN': {
    human: (org) => `নমস্কার, ${org}-এ স্বাগতম! আজ আপনাকে কীভাবে সাহায্য করতে পারি?`,
    listen: 'অবশ্যই, আমি এখনই দেখে নিচ্ছি। অনুগ্রহ করে নাম ও সময়টি নিশ্চিত করবেন?',
    answer: (org, ticket) =>
      `${org}-এ আপনার অনুরোধ নিশ্চিত করা হয়েছে। আপনার রেফারেন্স নম্বর ${ticket}।`,
  },
  'mr-IN': {
    human: (org) => `नमस्कार, ${org} मध्ये आपले स्वागत आहे! आज मी तुम्हाला कशी मदत करू?`,
    listen: 'हो नक्कीच, मी आत्ताच पाहतो. कृपया नाव आणि वेळेची खात्री कराल का?',
    answer: (org, ticket) =>
      `${org} येथे तुमची विनंती निश्चित झाली आहे. तुमचा संदर्भ क्रमांक ${ticket} आहे.`,
  },
  'gu-IN': {
    human: (org) => `નમસ્તે, ${org} માં આપનું સ્વાગત છે! આજે હું તમારી શું મદદ કરી શકું?`,
    listen: 'ચોક્કસ, હું હમણાં જ તપાસું છું. કૃપા કરીને નામ અને સમય જણાવશો?',
    answer: (org, ticket) =>
      `${org} માં તમારી વિનંતી કન્ફર્મ થઈ ગઈ છે. તમારો રેફરન્સ નંબર ${ticket} છે.`,
  },
  'kn-IN': {
    human: (org) => `ನಮಸ್ಕಾರ, ${org} ಗೆ ಸ್ವಾಗತ! ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?`,
    listen: 'ಖಂಡಿತ, ನಾನು ಈಗಲೇ ಪರಿಶೀಲಿಸುತ್ತೇನೆ. ದಯವಿಟ್ಟು ಹೆಸರು ಮತ್ತು ಸಮಯವನ್ನು ಖಚಿತಪಡಿಸಿ?',
    answer: (org, ticket) =>
      `${org} ನಲ್ಲಿ ನಿಮ್ಮ ವಿನಂತಿ ದೃಢೀಕರಿಸಲ್ಪಟ್ಟಿದೆ. ನಿಮ್ಮ ರೆಫರೆನ್ಸ್ ಸಂಖ್ಯೆ ${ticket}.`,
  },
  'ml-IN': {
    human: (org) => `നമസ്കാരം, ${org}-ലേക്ക് സ്വാഗതം! ഇന്ന് എങ്ങനെ സഹായിക്കാം?`,
    listen: 'തീർച്ചയായും, ഞാൻ ഇപ്പോൾ പരിശോധിക്കാം. പേരും സമയവും ഉറപ്പിക്കാമോ?',
    answer: (org, ticket) =>
      `${org}-ൽ നിങ്ങളുടെ അഭ്യർത്ഥന സ്ഥിരീകരിച്ചിട്ടുണ്ട്. നിങ്ങളുടെ റഫറൻസ് നമ്പർ ${ticket}.`,
  },
  'pa-IN': {
    human: (org) => `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ${org} ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ! ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?`,
    listen: 'ਬਿਲਕੁਲ, ਮੈਂ ਹੁਣੇ ਜਾਂਚ ਕਰਦਾ ਹਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਨਾਮ ਅਤੇ ਸਮਾਂ ਪੱਕਾ ਕਰ ਦਿਓ?',
    answer: (org, ticket) =>
      `${org} ਵਿੱਚ ਤੁਹਾਡੀ ਬੇਨਤੀ ਪੱਕੀ ਹੋ ਗਈ ਹੈ। ਤੁਹਾਡਾ ਰੈਫਰੈਂਸ ਨੰਬਰ ${ticket} ਹੈ।`,
  },
};

function buildFallbackCalleeResponse(
  session: CallSession,
  stage: CalleeStage
): CalleeResponse {
  const org = session.organization;
  const ticket = session.scenario.ticket;
  const lang = resolveCallLanguage(session.language);
  const scripts = CALL_FALLBACKS[lang];

  if (session.isDirectHuman) {
    const direct = DIRECT_HUMAN_FALLBACKS[lang];
    switch (stage) {
      case 'human':
        return {
          say: direct.human(org),
          stage: 'human',
          needsVerification: null,
          callEnded: false,
          ticket: null,
          speechLanguage: lang,
        };
      case 'listen':
        return {
          say: direct.listen,
          stage: 'listen',
          needsVerification: null,
          callEnded: false,
          ticket: null,
          speechLanguage: lang,
        };
      case 'answer':
        return {
          say: direct.answer(org, ticket),
          stage: 'answer',
          needsVerification: null,
          callEnded: false,
          ticket,
          speechLanguage: lang,
        };
      case 'close':
      default:
        return {
          say: scripts.close(org),
          stage: 'close',
          needsVerification: null,
          callEnded: true,
          ticket,
          speechLanguage: lang,
        };
    }
  }

  switch (stage) {
    case 'menu1':
      return {
        say: scripts.menu1(org),
        stage: 'menu1',
        needsVerification: null,
        callEnded: false,
        ticket: null,
        speechLanguage: lang,
      };
    case 'menu2':
      return {
        say: scripts.menu2(session.scenarioId),
        stage: 'menu2',
        needsVerification: null,
        callEnded: false,
        ticket: null,
        speechLanguage: lang,
      };
    case 'menu3':
      return {
        say: scripts.menu3,
        stage: 'menu3',
        needsVerification: null,
        callEnded: false,
        ticket: null,
        speechLanguage: lang,
      };
    case 'hold':
      return {
        say: scripts.hold,
        stage: 'hold',
        needsVerification: null,
        callEnded: false,
        ticket: null,
        speechLanguage: lang,
      };
    case 'human':
      return {
        say: scripts.human(org),
        stage: 'human',
        needsVerification: null,
        callEnded: false,
        ticket: null,
        speechLanguage: lang,
      };
    case 'listen':
      return {
        say: scripts.listen(session.scenarioId, session.amount),
        stage: 'listen',
        needsVerification: null,
        callEnded: false,
        ticket: null,
        speechLanguage: lang,
      };
    case 'verify': {
      const kind = session.scenario.verification;
      const verifyKind = kind || 'otp';
      if (session.verificationState === 'wrong') {
        return {
          say: scripts.verifyWrong(verifyKind),
          stage: 'verify',
          needsVerification: kind,
          callEnded: false,
          ticket: null,
          speechLanguage: lang,
        };
      }
      return {
        say: scripts.verifyAsk(verifyKind),
        stage: 'verify',
        needsVerification: kind,
        callEnded: false,
        ticket: null,
        speechLanguage: lang,
      };
    }
    case 'answer':
      return {
        say: scripts.answerFacts(session.scenarioId, ticket),
        stage: 'answer',
        needsVerification: null,
        callEnded: false,
        ticket,
        speechLanguage: lang,
      };
    case 'close':
    default:
      return {
        say: scripts.close(org),
        stage: 'close',
        needsVerification: null,
        callEnded: true,
        ticket,
        speechLanguage: lang,
      };
  }
}

function hasResolutionOrTimeframe(text: string): boolean {
  return /(?:resolv(?:ed|e|ing)|fix(?:ed)?|revers(?:ed|al)|refund(?:ed)?|credit(?:ed)?|sent to|process(?:ed|ing)|logged|registered|booked|confirmed|updated?|within\s+\d+|in\s+(?:one|two|three|four|five|six|seven|\d+|a few)\s+(?:to\s+(?:one|two|three|four|five|six|seven|\d+)\s+)?(?:day|days|hour|hours|week|weeks)|working days|business days|tomorrow|24 hours|48 hours|हल|समाधान|निपट|दिनों|दिन|घंटे|वापस|जमा|दर्ज|పరిష్క|రోజుల|రోజుల్లో|గంటల|తిరిగి|నమోదు|தீர்க்|நாட்கள|மணி|திரும்ப|பதிவு|সমাধান|দিন|ঘণ্টা|ফেরত|নথিভুক্ত|सोडव|दिवस|तास|परत|नोंद|ઉકેલ|દિવસ|કલાક|પરત|નોંધ|ಪರಿಹಾರ|ದಿನ|ಗಂಟೆ|ವಾಪಸ್|ದಾಖಲ|പരിഹര|ദിവസ|മണിക്കൂർ|തിരികെ|രേഖപ്പ|ਹੱਲ|ਦਿਨ|ਘੰਟੇ|ਵਾਪਸ|ਦਰਜ)/i.test(
    text
  );
}

function hasTicketOrReference(text: string, scenarioTicket: string): boolean {
  if (new RegExp(scenarioTicket, 'i').test(text)) {
    return true;
  }
  if (/\b[A-Z]{2,6}-\d{3,8}\b/.test(text)) {
    return true;
  }
  if (
    /(?:ticket|reference|ref\.?\s*(?:no|number|id)?|complaint\s*(?:no|number|id)|docket|case\s*(?:no|id)|టికెట్|टिकट|டிக்கெட்|টিকিট|तिकीट|ટિકિટ|ಟಿಕೆಟ್|ടിക്കറ്റ്|ਟਿਕਟ)/i.test(
      text
    ) &&
    /(?:#?\d{3,}|[A-Z0-9]{4,})/.test(text)
  ) {
    return true;
  }
  return false;
}

function isAskingHowToHelp(text: string): boolean {
  return /(?:how can i help|how may i help|what can i do|ఎలా సహాయం|क्या सहायता|क्या मदद|எப்படி உதவ|কীভাবে সাহায্য|कशी मदत|શું મદદ|ಹೇಗೆ ಸಹಾಯ|എങ്ങനെ സഹായിക്കാം|ਕੀ ਮਦਦ)/i.test(
    text
  );
}

function hasFarewell(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || isAskingHowToHelp(trimmed)) {
    return false;
  }
  return /(?:goodbye|good\s*bye|\bbye\b|have a (?:good|great|nice) day|thank you for calling|thanks for calling|take care|कॉल करने के लिए धन्यवाद|आपका दिन शुभ|धन्यवाद[।.,\s]*नमस्ते|ध्यान रखें|अलविदा|కాల్ చేసినందుకు ధన్యవాదాలు|శుభప్రదంగా|శుభ దినం|ధన్యవాదాలు[.,\s]*నమస్కారం|మళ్ళీ కలుద్దాం|அழைத்ததற்கு நன்றி|இனிய நாள்|நன்றி[.,\s]*வணக்கம்|நலமுடன் இருங்கள்|কল করার জন্য ধন্যবাদ|দিনটি শুভ|শুভ দিন|ধন্যবাদ[।.,\s]*নমস্কার|বিদায়|कॉल केल्याबद्दल धन्यवाद|दिवस शुभ असो|शुभ दिवस|धन्यवाद[।.,\s]*नमस्कार|काळजी घ्या|કૉલ કરવા બદલ આભાર|દિવસ શુભ|શુભ દિવસ|આભાર[।.,\s]*નમસ્તે|આવજો|ಕರೆ ಮಾಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು|ಶುಭ ದಿನ|ಧನ್ಯವಾದಗಳು[.,\s]*ನಮಸ್ಕಾರ|ಮತ್ತೆ ಸಿಗೋಣ|വിളിച്ചതിന് നന്ദി|നല്ലൊരു ദിവസം|ശുഭദിനം|നന്ദി[.,\s]*നമസ്കാരം|വിട|ਕਾਲ ਕਰਨ ਲਈ ਧੰਨਵਾਦ|ਦਿਨ ਸ਼ੁਭ|ਸ਼ੁਭ ਦਿਨ|ਧੰਨਵਾਦ[।.,\s]*ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ|ਅਲਵਿਦਾ)/i.test(
    trimmed
  );
}

function safeProblemForFallbackLang(
  problemText: string,
  lang: LanguageCode,
  organization?: string
): string {
  const cleaned = cleanPurposeForCall(problemText, organization)
    .trim()
    .slice(0, 85);
  if (lang === 'en-IN' && /[\u0900-\u0D7F]/.test(cleaned)) {
    return 'confirming the booking or inquiry';
  }
  return cleaned;
}

function buildClarifyingReply(
  session: CallSession,
  calleeMsg: string,
  lang: LanguageCode
): string | null {
  const replies = CLARIFY_REPLIES[lang];

  if (
    /(?:guest\s*name|your\s*name|confirm.*name|preferred\s*time|what\s*time|timing|నామ|పేరు|సమయ|नाम|समय|पेशेंट|பெயர்|நேரம்|নাম|সময়|नाव|वेळ|નામ|સમય|ಹೆಸರು|ಸಮಯ|പേര്|സമയം|ਨਾਮ|ਸਮਾਂ)/i.test(
      calleeMsg
    )
  ) {
    const preferredTime = extractPreferredTimeFromProblem(session.problemText);
    return replies.guestNameAndTime(session.userName, preferredTime);
  }

  if (
    /(?:upi|net\s*banking|యూపీఐ|నెట్\s*బ్యాంకింగ్|यूपीआई|नेट\s*बैंकिंग|யுபிஐ|நெட்\s*பேங்கிங்|ইউপিআই|নেট\s*ব্যাংকিং|यूपीआय|नेट\s*बँकिंग|યુપીઆઈ|નેટ\s*બેંકિંગ|ಯುಪಿಐ|ನೆಟ್\s*ಬ್ಯಾಂಕಿಂಗ್|യുപിഐ|നെറ്റ്\s*ബാങ്കിംഗ്|ਯੂਪੀਆਈ|ਨੈੱਟ\s*ਬੈਂਕਿੰਗ)/i.test(
      calleeMsg
    )
  ) {
    return replies.upiMethod;
  }

  if (
    /(?:academic\s*year|విద్యా\s*సంవత్సర|शैक्षणिक\s*वर्ष|கல்வியாண்டு|শিক্ষাবর্ষ|शैक्षणिक\s*वर्ष|શૈક્ષણિક\s*વર્ષ|ಶೈಕ್ಷಣಿಕ\s*ವರ್ಷ|അധ്യയന\s*വർഷം|ਵਿਦਿਅਕ\s*ਸਾਲ)/i.test(
      calleeMsg
    )
  ) {
    return replies.academicYear;
  }

  if (
    /(?:no[\s-]*signal|tv\s*screen|సిగ్నల్\s*లేదని|నో\s*సిగ్నల్|नो\s*सिग्नल|சிக்னல்\s*இல்லை|নো\s*সিগন্যাল|सिग्नल\s*नाही|નો\s*સિગ્નલ|ಸಿಗ್ನಲ್\s*ಇಲ್ಲ|സിഗ്നൽ\s*ഇല്ല|ਸਿਗਨਲ\s*ਨਹੀਂ)/i.test(
      calleeMsg
    )
  ) {
    return replies.noSignal;
  }

  if (
    /(?:when\s*(?:did|this).*start|ఎప్పటి\s*నుండి|कब\s*से|எப்போது\s*தொடங்கி|কবে\s*থেকে|कधीपासून|ક્યારથી|ಯಾವಾಗ|എപ്പോൾ|ਕਦੋਂ\s*ਤੋਂ)/i.test(
      calleeMsg
    )
  ) {
    return replies.issueStarted;
  }

  return null;
}

function buildFallbackAgentResponse(
  session: CallSession,
  calleeMsg: string,
  conversationLang?: LanguageCode
): AgentResponse {
  const lower = calleeMsg.toLowerCase();
  const lastCalleeStage = session.lastCalleeResponse?.stage;
  const lang = conversationLang ?? resolveCallLanguage(session.language);
  const scripts = CALL_FALLBACKS[lang];
  const problemSnippet = safeProblemForFallbackLang(
    session.problemText,
    lang,
    session.organization
  );

  if (
    lastCalleeStage === 'verify' ||
    session.lastCalleeResponse?.needsVerification ||
    /otp|registration|account number|verify|ధృవీక|నమోదు|पंजीकरण|सत्याप|सही 6|சரிபார்க்க|যাচাই|पडताळणी|ચકાસ|ದೃಢೀಕರಿಸಿ|സ്ഥിരീകരിക്ക|ਪੁਸ਼ਟੀ/i.test(
      calleeMsg
    )
  ) {
    return {
      action: 'ask_user_to_join',
      say: scripts.agentAskUserJoin(session.userName),
      digit: null,
      speechLanguage: lang,
    };
  }

  if (
    lastCalleeStage === 'menu1' ||
    lastCalleeStage === 'menu2' ||
    lastCalleeStage === 'menu3' ||
    /press\s*\d|దబా|నొక్కండి|दबाएं|अழுத்தவும்|அழுத்தவும்|চাপুন|दाबा|દબાવો|ಒತ್ತಿರಿ|അമർത്തുക|ਦਬਾਓ/i.test(
      lower
    )
  ) {
    return {
      action: 'press',
      say: null,
      digit: '1',
      speechLanguage: lang,
    };
  }

  if (
    lastCalleeStage === 'hold' ||
    /please hold|హోల్డ్|लाइन पर बने|காத்திருக்க|লাইনে থাকুন|होल्डवर|હોલ્ડ પર|ಹೋಲ್ಡ್|ഹോൾഡിൽ|ਹੋਲਡ ਉੱਤੇ/i.test(
      lower
    )
  ) {
    return {
      action: 'wait',
      say: null,
      digit: null,
      speechLanguage: lang,
    };
  }

  const isAutoNonTerminalStage =
    Boolean(session.lastCalleeResponse) &&
    lastCalleeStage !== 'close' &&
    lastCalleeStage !== 'answer' &&
    !session.lastCalleeResponse?.callEnded;

  if (
    lastCalleeStage === 'close' ||
    session.lastCalleeResponse?.callEnded ||
    (!isAutoNonTerminalStage && hasFarewell(calleeMsg))
  ) {
    return {
      action: 'end',
      say: scripts.agentEndClose,
      digit: null,
      speechLanguage: lang,
    };
  }

  const hasTicket =
    hasTicketOrReference(calleeMsg, session.scenario.ticket) ||
    Boolean(lastCalleeStage === 'answer' && session.lastCalleeResponse?.ticket);
  const hasResolution =
    lastCalleeStage === 'answer' || hasResolutionOrTimeframe(calleeMsg);

  if (hasTicket) {
    return {
      action: 'end',
      say: scripts.agentEndAfterAnswer,
      digit: null,
      speechLanguage: lang,
    };
  }

  if (hasResolution) {
    // If we already got a resolution or already asked for the ticket once, finish cleanly instead of looping
    if (session.agentReceivedResolution || session.agentAskedForTicket) {
      return {
        action: 'end',
        say: scripts.agentEndAfterAnswer,
        digit: null,
        speechLanguage: lang,
      };
    }
    session.agentReceivedResolution = true;
    session.agentAskedForTicket = true;
    return {
      action: 'say',
      say: scripts.agentAskTicket,
      digit: null,
      speechLanguage: lang,
    };
  }

  // Answer clarifying questions (guest name, time, UPI, academic year, signal) directly without echoing raw command
  const clarifyingReply = buildClarifyingReply(session, calleeMsg, lang);
  if (
    clarifyingReply &&
    session.agentClarifiedCount < 1 &&
    session.lastAgentSay !== clarifyingReply
  ) {
    session.agentClarifiedCount += 1;
    session.agentHasIntroduced = true;
    return {
      action: 'say',
      say: clarifyingReply,
      digit: null,
      speechLanguage: lang,
    };
  }

  if (!session.agentHasIntroduced || lastCalleeStage === 'human') {
    session.agentHasIntroduced = true;
    return {
      action: 'say',
      say: scripts.agentIntroduce(
        session.userName,
        session.scenarioId,
        session.amount,
        problemSnippet
      ),
      digit: null,
      speechLanguage: lang,
    };
  }

  // Never repeat followUp more than once or loop after ticket ask / resolution
  if (
    session.agentAskedForTicket ||
    session.agentReceivedResolution ||
    session.agentFollowUpCount >= 1
  ) {
    if (!session.agentAskedForTicket) {
      session.agentAskedForTicket = true;
      return {
        action: 'say',
        say: scripts.agentAskTicket,
        digit: null,
        speechLanguage: lang,
      };
    }
    return {
      action: 'end',
      say: scripts.agentEndAfterAnswer,
      digit: null,
      speechLanguage: lang,
    };
  }

  const followUpLine = scripts.agentFollowUp(problemSnippet);
  if (session.lastAgentSay && session.lastAgentSay === followUpLine) {
    session.agentAskedForTicket = true;
    return {
      action: 'say',
      say: scripts.agentAskTicket,
      digit: null,
      speechLanguage: lang,
    };
  }

  session.agentFollowUpCount += 1;
  return {
    action: 'say',
    say: followUpLine,
    digit: null,
    speechLanguage: lang,
  };
}

function validateCalleeJson(
  rawText: string,
  expectedStage: CalleeStage,
  scenario: ScenarioDefinition
): CalleeResponse | null {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed.say !== 'string' || !parsed.say.trim()) {
      return null;
    }

    const validVerification: VerificationKind =
      expectedStage === 'verify' ? scenario.verification : null;

    const needsVerification: VerificationKind =
      parsed.needsVerification === 'otp' ||
      parsed.needsVerification === 'account' ||
      parsed.needsVerification === 'registration'
        ? parsed.needsVerification
        : validVerification;

    const callEnded = expectedStage === 'close';

    const ticket =
      expectedStage === 'answer' || expectedStage === 'close'
        ? scenario.ticket
        : typeof parsed.ticket === 'string' && parsed.ticket.trim()
          ? parsed.ticket.trim()
          : null;

    return {
      say: parsed.say.trim(),
      stage: expectedStage,
      needsVerification: expectedStage === 'verify' ? (needsVerification ?? scenario.verification) : null,
      callEnded,
      ticket,
    };
  } catch {
    return null;
  }
}

function validateAgentJson(rawText: string): AgentResponse | null {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const validActions: AgentAction[] = [
      'say',
      'press',
      'wait',
      'ask_user_to_join',
      'end',
    ];
    if (!validActions.includes(parsed.action as AgentAction)) {
      return null;
    }
    const action = parsed.action as AgentAction;
    const say =
      typeof parsed.say === 'string' && parsed.say.trim()
        ? parsed.say.trim()
        : null;
    const digit =
      typeof parsed.digit === 'string' && parsed.digit.trim()
        ? parsed.digit.trim().slice(0, 2)
        : null;

    if (action === 'press' && !digit) {
      return null;
    }
    if ((action === 'say' || action === 'ask_user_to_join') && !say) {
      return null;
    }

    return { action, say, digit };
  } catch {
    return null;
  }
}

async function callGeminiJsonWithRetry<T>(params: {
  ai: GoogleGenAI;
  systemInstruction: string;
  history: ChatTurn[];
  nextPrompt: string;
  schema: Record<string, unknown>;
  validator: (raw: string) => T | null;
}): Promise<T | null> {
  const { ai, systemInstruction, history, nextPrompt, schema, validator } = params;

  const contents = [
    ...history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    {
      role: 'user' as const,
      parts: [{ text: nextPrompt }],
    },
  ];

  const attemptOnce = async (budgetMs: number): Promise<string | undefined> => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const promise = ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: schema as never,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('Gemini call timed out')), budgetMs);
      });
      const response = await Promise.race([promise, timeoutPromise]);
      if (timeoutId) clearTimeout(timeoutId);
      return response.text;
    } catch (err) {
      if (timeoutId) clearTimeout(timeoutId);
      throw err;
    }
  };

  try {
    const rawFirst = await attemptOnce(2400);
    if (rawFirst) {
      const validated = validator(rawFirst);
      if (validated) return validated;
    }
    // Invalid JSON -> retry once
    const rawRetry = await attemptOnce(1700);
    if (rawRetry) {
      const validatedRetry = validator(rawRetry);
      if (validatedRetry) return validatedRetry;
    }
    return null;
  } catch {
    return null;
  }
}

const CALLEE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    say: { type: Type.STRING },
    stage: { type: Type.STRING },
    needsVerification: { type: Type.STRING, nullable: true },
    callEnded: { type: Type.BOOLEAN },
    ticket: { type: Type.STRING, nullable: true },
  },
  required: ['say', 'stage', 'needsVerification', 'callEnded', 'ticket'],
};

const AGENT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    action: { type: Type.STRING },
    say: { type: Type.STRING, nullable: true },
    digit: { type: Type.STRING, nullable: true },
  },
  required: ['action', 'say', 'digit'],
};

export async function stepCallee(
  callId: string,
  ai: GoogleGenAI | null
): Promise<CalleeResponse> {
  const session = sessions.get(callId);
  if (!session) {
    throw new Error('CALL_NOT_FOUND');
  }

  // Determine the stage for this turn
  let currentStage: CalleeStage;
  const maxIdx = session.stageOrder.length - 1;
  const cursorStage = session.stageOrder[Math.min(session.stageCursor, maxIdx)];

  if (cursorStage === 'verify') {
    if (session.verificationState === 'ok') {
      session.stageCursor = Math.min(session.stageCursor + 1, maxIdx);
      currentStage = session.stageOrder[session.stageCursor];
    } else if (
      session.verificationState === 'wrong' &&
      session.verificationWrongCount >= 2
    ) {
      // If user failed twice, close politely rather than looping infinitely
      currentStage = 'close';
      session.stageCursor = maxIdx;
    } else {
      currentStage = 'verify';
      session.verificationState = 'awaiting';
    }
  } else {
    currentStage = cursorStage;
  }

  const langCode = resolveCallLanguage(session.language);
  const languageName = LANGUAGE_PROMPT_NAMES[langCode];
  const systemInstruction = buildCalleeSystemPrompt({
    orgName: session.organization,
    scenario: session.scenario,
    languageName,
    languageCode: langCode,
    isDirectHuman: session.isDirectHuman,
    problemText: session.problemText,
  });

  const stageInstruction =
    currentStage === 'verify' && session.verificationState === 'wrong'
      ? `The verification input was "wrong". Stay in stage "verify", say ONLY in ${languageName} (${langCode}) that it is incorrect, and ask once more for ${session.scenario.verificationPromptLabel}.`
      : `Produce your next reply for stage "${currentStage}" strictly in ${languageName} (${langCode}).`;

  let calleeResult: CalleeResponse | null = null;
  if (ai) {
    calleeResult = await callGeminiJsonWithRetry<CalleeResponse>({
      ai,
      systemInstruction,
      history: session.calleeHistory,
      nextPrompt: stageInstruction,
      schema: CALLEE_SCHEMA,
      validator: (raw) => validateCalleeJson(raw, currentStage, session.scenario),
    });
  }

  let usedFallback = false;
  if (!calleeResult || !matchesTargetScript(calleeResult.say, langCode, session)) {
    calleeResult = buildFallbackCalleeResponse(session, currentStage);
    usedFallback = true;
  }
  calleeResult = {
    ...calleeResult,
    speechLanguage: langCode,
    source: usedFallback ? 'fallback' : 'gemini',
  };

  // Record ONLY into calleeHistory
  if (session.calleeHistory.length === 0) {
    session.calleeHistory.push({ role: 'user', text: 'Call connected.' });
  } else {
    const lastTurn = session.calleeHistory[session.calleeHistory.length - 1];
    if (lastTurn.role === 'model') {
      session.calleeHistory.push({ role: 'user', text: stageInstruction });
    }
  }
  session.calleeHistory.push({
    role: 'model',
    text: JSON.stringify(calleeResult),
  });

  session.lastCalleeResponse = calleeResult;

  // Advance cursor unless we are still waiting on verification
  if (currentStage !== 'verify') {
    session.stageCursor = Math.min(session.stageCursor + 1, maxIdx);
  }

  return calleeResult;
}

export async function stepAgent(
  callId: string,
  calleeMessage: string,
  ai: GoogleGenAI | null
): Promise<AgentResponse> {
  const session = sessions.get(callId);
  if (!session) {
    throw new Error('CALL_NOT_FOUND');
  }

  const cleanCalleeMsg = calleeMessage.trim().slice(0, 500);
  const goal = session.scenario.buildGoal({
    amount: session.amount,
    problemText: session.problemText,
  });

  const userDefaultLang = resolveCallLanguage(session.language);
  const detectedLang = detectMessageLanguage(cleanCalleeMsg, userDefaultLang);
  const langCode: LanguageCode =
    detectedLang || session.activeConversationLanguage || userDefaultLang;
  session.activeConversationLanguage = langCode;

  const languageName = LANGUAGE_PROMPT_NAMES[langCode];
  const systemInstruction = buildAgentSystemPrompt({
    userName: session.userName,
    goal,
    languageName,
    languageCode: langCode,
    isDirectHuman: session.isDirectHuman,
  });

  const promptTurn = `Helpline said: "${cleanCalleeMsg}". Reply strictly in ${languageName} (${langCode}) matching the helpline's spoken language.`;

  let agentResult: AgentResponse | null = null;
  if (ai) {
    agentResult = await callGeminiJsonWithRetry<AgentResponse>({
      ai,
      systemInstruction,
      history: session.agentHistory,
      nextPrompt: promptTurn,
      schema: AGENT_SCHEMA,
      validator: validateAgentJson,
    });
  }

  const lastCalleeStage = session.lastCalleeResponse?.stage;
  const calleeGaveResolution =
    lastCalleeStage === 'answer' || hasResolutionOrTimeframe(cleanCalleeMsg);
  const calleeGaveTicket =
    hasTicketOrReference(cleanCalleeMsg, session.scenario.ticket) ||
    Boolean(lastCalleeStage === 'answer' && session.lastCalleeResponse?.ticket);
  const calleeSaidGoodbye = hasFarewell(cleanCalleeMsg);
  const scripts = CALL_FALLBACKS[langCode];

  const isMenuStage =
    lastCalleeStage === 'menu1' ||
    lastCalleeStage === 'menu2' ||
    lastCalleeStage === 'menu3';
  const isHoldStage = lastCalleeStage === 'hold';
  const isVerifyStage =
    lastCalleeStage === 'verify' ||
    Boolean(session.lastCalleeResponse?.needsVerification);

  const canEndCallNow = session.lastCalleeResponse
    ? lastCalleeStage === 'close' ||
      Boolean(session.lastCalleeResponse.callEnded) ||
      lastCalleeStage === 'answer' ||
      calleeGaveTicket ||
      (calleeGaveResolution &&
        (session.agentAskedForTicket || session.agentReceivedResolution))
    : calleeSaidGoodbye ||
      calleeGaveTicket ||
      (calleeGaveResolution &&
        (session.agentAskedForTicket || session.agentReceivedResolution)) ||
      (session.agentHasIntroduced && session.agentAskedForTicket);

  let usedFallback = false;
  if (
    !agentResult ||
    (agentResult.say && !matchesTargetScript(agentResult.say, langCode, session)) ||
    (isMenuStage && agentResult.action !== 'press') ||
    (isHoldStage && agentResult.action === 'end') ||
    (isVerifyStage && agentResult.action !== 'ask_user_to_join') ||
    (agentResult.action === 'end' && !canEndCallNow)
  ) {
    agentResult = buildFallbackAgentResponse(session, cleanCalleeMsg, langCode);
    usedFallback = true;
  } else {
    const normCurrent = (agentResult.say || '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .toLowerCase();
    const normLast = (session.lastAgentSay || '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .toLowerCase();

    // If Gemini echoed raw dialing instructions ("all/call the number ..."), replace with clean fallback reply
    const echoedDialing =
      /\b(?:all|call|dial|phone)\s+(?:the\s+)?number\s+\d/i.test(
        agentResult.say || ''
      );

    if (echoedDialing) {
      agentResult = buildFallbackAgentResponse(session, cleanCalleeMsg, langCode);
      usedFallback = true;
    } else if (
      agentResult.action === 'say' &&
      normCurrent &&
      normLast &&
      normCurrent === normLast
    ) {
      if (
        !session.agentAskedForTicket &&
        (calleeGaveResolution || session.agentReceivedResolution)
      ) {
        agentResult = {
          action: 'say',
          say: scripts.agentAskTicket,
          digit: null,
        };
      } else if (canEndCallNow) {
        agentResult = {
          action: 'end',
          say: scripts.agentEndAfterAnswer,
          digit: null,
        };
      } else {
        agentResult = buildFallbackAgentResponse(session, cleanCalleeMsg, langCode);
      }
      usedFallback = true;
    } else if (
      (calleeGaveResolution || session.agentReceivedResolution) &&
      (calleeGaveTicket || calleeSaidGoodbye || session.agentAskedForTicket) &&
      agentResult.action === 'say'
    ) {
      agentResult = {
        action: 'end',
        say: scripts.agentEndAfterAnswer,
        digit: null,
      };
      usedFallback = true;
    } else if (
      calleeGaveResolution &&
      !calleeGaveTicket &&
      !session.agentAskedForTicket &&
      agentResult.action === 'say'
    ) {
      const askedForRef =
        /(?:ticket|reference|confirm|number|id|టికెట్|टिकट|டிக்கெட்|টিকিট|तिकीट|ટિકિટ|ಟಿಕೆಟ್|ടിക്കറ്റ്|ਟਿਕਟ)/i.test(
          agentResult.say || ''
        );
      if (!askedForRef) {
        agentResult = {
          action: 'say',
          say: scripts.agentAskTicket,
          digit: null,
        };
        usedFallback = true;
      }
      session.agentAskedForTicket = true;
    } else if (
      session.agentHasIntroduced &&
      agentResult.action === 'say' &&
      !calleeGaveResolution &&
      !calleeGaveTicket &&
      !session.agentAskedForTicket
    ) {
      if (session.agentFollowUpCount >= 2) {
        session.agentAskedForTicket = true;
        agentResult = {
          action: 'say',
          say: scripts.agentAskTicket,
          digit: null,
        };
        usedFallback = true;
      } else {
        session.agentFollowUpCount += 1;
      }
    }
  }

  if (calleeGaveResolution) {
    session.agentReceivedResolution = true;
  }

  // Ensure first spoken line introduces Intazaar AND clearly states the issue across all 10 languages
  if (
    agentResult.action === 'say' &&
    agentResult.say &&
    !session.agentHasIntroduced
  ) {
    const mentionsIntazaar =
      /ai|इंटज़ार|इंतज़ार|ఇంతజార్|இன்தசார்|ইন্তেজার|इंतजार|ಇಂತಜಾರ್|ഇന്തസാർ|ਇੰਤਜ਼ਾਰ|ఏఐ|ஏஐ|এআই|एआय|એઆઈ|ಎಐ|എഐ|ਏਆਈ|सहायक|సహాయకు|உதவியாளர்|সহকারী|सहाय्यक|સಹાયક|ಸಹಾಯಕ|സഹായി|ਸਹਾਇਕ/i.test(
        agentResult.say
      );
    const mentionsIssueByScenario =
      session.scenarioId === 'bank'
        ? /(?:payment|transaction|fail|money|return|refund|₹|rs|rupee|भुगतान|पैसे|लेनदेन|असफल|చెల్లింపు|డబ్బు|విఫల|பரிவர்த்தனை|பணம்|தோல்வி|পেমেন্ট|টাকা|ব্যর্থ|पेमेंट|पैसे|अयशस्वी|ચુકવણી|પૈસા|નિષ્ફળ|ಪಾವತಿ|ಹಣ|ವಿಫಲ|പേയ്‌മെന്റ്|പണം|പരാജയ|ਭੁਗਤਾਨ|ਪੈਸੇ|ਅਸਫਲ)/i.test(
            agentResult.say
          )
        : session.scenarioId === 'scholarship'
          ? /(?:scholarship|fund|money|arrived|status|छात्रवृत्ति|राशि|पैसा|స్కాలర్‌షిప్|డబ్బు|నిధుల|உதவித்தொகை|பணம்|বৃত্তি|টাকা|शिष्यवृत्ती|रक्कम|શિષ્યવૃત્તિ|પૈસા|ವಿದ್ಯಾರ್ಥಿವೇತನ|ಹಣ|സ്കോളർഷിപ്പ്|തുക|ਵਜ਼ੀਫ਼|ਰਕਮ)/i.test(
              agentResult.say
            )
          : session.scenarioId === 'dth'
            ? /(?:signal|tv|set-top|working|सिग्नल|टीवी|సిగ్నల్|టీవీ|சிக்னல்|டிவி|সিগন্যাল|টিভি|सिग्नल|टीव्ही|સિગ્નલ|ટીવી|ಸಿಗ್ನಲ್|ಟಿವಿ|സിഗ്നൽ|ടിവി|ਸਿਗਨਲ|ਟੀਵੀ)/i.test(
                agentResult.say
              )
            : agentResult.say.trim().length >= 45 && !isAskingHowToHelp(agentResult.say);

    if (!calleeGaveResolution && (!mentionsIntazaar || !mentionsIssueByScenario)) {
      agentResult.say = scripts.agentIntroduce(
        session.userName,
        session.scenarioId,
        session.amount,
        safeProblemForFallbackLang(
          session.problemText,
          langCode,
          session.organization
        )
      );
      usedFallback = true;
    }
    session.agentHasIntroduced = true;
  }

  if (
    agentResult.action === 'say' &&
    agentResult.say &&
    /(?:ticket|reference|టికెట్|टिकट|டிக்கெட்|টিকিট|तिकीट|ટિકિટ|ಟಿಕೆಟ್|ടിക്കറ്റ്|ਟਿਕਟ)/i.test(
      agentResult.say
    )
  ) {
    session.agentAskedForTicket = true;
  }

  if (agentResult.say) {
    session.lastAgentSay = agentResult.say;
  }

  agentResult = {
    ...agentResult,
    speechLanguage: langCode,
    source: usedFallback ? 'fallback' : 'gemini',
  };

  // Record in agentHistory ONLY
  session.agentHistory.push({ role: 'user', text: promptTurn });
  session.agentHistory.push({
    role: 'model',
    text: JSON.stringify(agentResult),
  });

  // Forward ONLY the Agent's public line/DTMF action to calleeHistory (never any user verification secret)
  if (agentResult.action === 'press' && agentResult.digit) {
    session.calleeHistory.push({
      role: 'user',
      text: `Caller pressed ${agentResult.digit}.`,
    });
  } else if (agentResult.action === 'wait') {
    session.calleeHistory.push({
      role: 'user',
      text: 'Caller is holding quietly.',
    });
  } else if (agentResult.action === 'say' && agentResult.say) {
    session.calleeHistory.push({
      role: 'user',
      text: `Caller said: "${agentResult.say}"`,
    });
  } else if (agentResult.action === 'ask_user_to_join') {
    session.calleeHistory.push({
      role: 'user',
      text: 'Caller is joining to enter verification.',
    });
  } else if (agentResult.action === 'end') {
    session.calleeHistory.push({
      role: 'user',
      text: `Caller said: "${agentResult.say || 'Thank you, goodbye.'}"`,
    });
  }

  return agentResult;
}

export function recordVerificationResult(
  callId: string,
  result: 'ok' | 'wrong'
): void {
  const session = sessions.get(callId);
  if (!session) {
    throw new Error('CALL_NOT_FOUND');
  }

  // Strictly add ONLY the single word "ok" or "wrong" to calleeHistory ONLY.
  // Never touch agentHistory!
  session.calleeHistory.push({
    role: 'user',
    text: result,
  });

  if (result === 'ok') {
    session.verificationState = 'ok';
  } else {
    session.verificationState = 'wrong';
    session.verificationWrongCount += 1;
  }
}

export interface TranscriptSummaryLine {
  sender: string;
  text: string;
}

export async function summarizeCallOutcome(
  params: {
    callId?: string;
    targetLanguage: LanguageCode;
    scenarioId?: ScenarioId;
    outcomeText: string;
    organizationName?: string;
    ticket?: string | null;
    endedEarly?: boolean;
    durationSeconds?: number;
    transcriptLines?: TranscriptSummaryLine[];
  },
  ai: GoogleGenAI | null
): Promise<{ summary: string; source: 'gemini' | 'fallback' }> {
  const session = params.callId ? sessions.get(params.callId) : undefined;
  const targetLang = resolveCallLanguage(
    params.targetLanguage || session?.language || 'en-IN'
  );
  const scenarioId = resolveScenarioId(
    params.scenarioId || session?.scenarioId || 'general'
  );
  const organization = (
    params.organizationName ||
    session?.organization ||
    'Helpline'
  ).trim();

  // NEVER fabricate a ticket ID when the call did not issue one
  const ticket =
    typeof params.ticket === 'string' && params.ticket.trim()
      ? params.ticket.trim().slice(0, 40)
      : null;

  const cleanTranscript = (params.transcriptLines || [])
    .filter(
      (line) =>
        line &&
        line.sender !== 'system' &&
        typeof line.text === 'string' &&
        line.text.trim().length > 0
    )
    .map((line) => ({
      sender: line.sender,
      // Scrub any stray 6-digit codes just in case before sending to LLM/summary
      text: line.text
        .trim()
        .replace(/\b\d{6}\b/g, '••••••')
        .slice(0, 240),
    }))
    .slice(-10);

  const rawOutcome = params.outcomeText.trim().slice(0, 600);
  const cleanOutcome = /^(?:ready to call|preparing call)/i.test(rawOutcome)
    ? ''
    : rawOutcome;

  const endedEarly = Boolean(params.endedEarly && !ticket && !cleanOutcome);
  const hadMenuOnly =
    cleanTranscript.some((line) => line.sender === 'callee') &&
    (session?.lastCalleeResponse?.stage === 'menu1' ||
      session?.lastCalleeResponse?.stage === 'menu2' ||
      session?.lastCalleeResponse?.stage === 'menu3' ||
      cleanTranscript.every((line) =>
        line.sender === 'user' ||
        /press\s*\d|welcome|menu|hold|దబా|నొక్కండి|दबाएं|अழுத்தவும்|அழுத்தவும்|চাপুন|दाबा|દબાવો|ಒತ್ತಿರಿ|അമർത്തുക|ਦਬਾਓ/i.test(
          line.text
        )
      ));

  const syntheticSession = {
    scenario: { ticket: ticket || 'GEN-55001' },
    organization,
    userName: session?.userName || 'Customer',
  };

  const languageName = LANGUAGE_PROMPT_NAMES[targetLang];
  if (ai && (cleanOutcome || cleanTranscript.length > 0)) {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const formattedTranscript = cleanTranscript
        .map((line) => {
          const who =
            line.sender === 'callee'
              ? organization
              : line.sender === 'agent'
                ? 'Intazaar AI'
                : 'Caller';
          return `${who}: ${line.text}`;
        })
        .join('\n');

      const prompt = endedEarly
        ? [
            `Write 1-2 short, factual sentences strictly in ${languageName} (${targetLang}) summarizing this incomplete phone call.`,
            `Organization called: ${organization}`,
            `Call ended early: YES (the caller hung up after ${params.durationSeconds ?? 0}s before an agent provided an outcome or ticket ID).`,
            formattedTranscript ? `Transcript:\n${formattedTranscript}` : '',
            `Rules: Write ONLY in ${languageName} (${targetLang}). Clearly state that ${organization} was called and the call ended early before any resolution or ticket/reference ID was shared. NEVER invent a ticket ID or fake outcome.`,
          ]
            .filter(Boolean)
            .join('\n')
        : [
            `Write 2 clear, natural sentences strictly in ${languageName} (${targetLang}) explaining what happened on this call and the outcome.`,
            `Organization called: ${organization}`,
            ticket
              ? `Ticket/Reference ID given on the call: ${ticket}`
              : `Ticket/Reference ID given on the call: NONE (do not invent any ticket ID)`,
            cleanOutcome ? `Helpline's key explanation: "${cleanOutcome}"` : '',
            formattedTranscript ? `Transcript:\n${formattedTranscript}` : '',
            `Rules: Write ONLY in ${languageName} (${targetLang}) using its native script. Sentence 1: state that ${organization} was called. Sentence 2: explain clearly what ${organization} said happened / what the outcome or timeline is${ticket ? `, including ticket ${ticket}` : ''}. Do NOT invent OTPs, account numbers, or unstated facts.`,
          ]
            .filter(Boolean)
            .join('\n');

      const responsePromise = ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `You write clear, truthful post-call summaries strictly in ${languageName}.`,
        },
      });
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('Summary timed out')), 3200);
      });
      const response = await Promise.race([responsePromise, timeoutPromise]);
      if (timeoutId) clearTimeout(timeoutId);
      const translated = response.text?.trim().replace(/^["'`]+|["'`]+$/g, '');
      if (translated && matchesTargetScript(translated, targetLang, syntheticSession)) {
        return { summary: translated, source: 'gemini' };
      }
    } catch {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  const outcomeMatchesTargetLang = Boolean(
    cleanOutcome && matchesTargetScript(cleanOutcome, targetLang, syntheticSession)
  );

  return {
    summary: buildLocalPostCallSummary({
      targetLang,
      scenarioId,
      organization,
      ticket,
      endedEarly,
      hadMenuOnly,
      cleanOutcome,
      outcomeMatchesTargetLang,
    }),
    source: 'fallback',
  };
}
