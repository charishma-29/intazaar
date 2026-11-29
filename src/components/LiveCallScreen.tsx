import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Edit3,
  FastForward,
  Grid3X3,
  Hand,
  KeyRound,
  PhoneOff,
  Send,
  ShieldCheck,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AUTH_THEME_TRANSLATIONS } from '../i18n/authThemeTranslations.ts';
import { CALL_TRANSLATIONS } from '../i18n/callTranslations.ts';
import { PHONE_CALL_TRANSLATIONS } from '../i18n/phoneCallTranslations.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  EscalationStep,
  LanguageCode,
  ParsedPlan,
  PlaybackSpeed,
} from '../types.ts';
import { useSpeech } from '../hooks/useSpeech.ts';
import {
  computeFollowUpIsoDate,
  getFollowUpDaysForScenario,
} from '../utils/escalation.ts';
import { PostCallReportView } from './PostCallReportView.tsx';

type VerificationKind = 'otp' | 'account' | 'registration';
type AgentAction = 'say' | 'press' | 'wait' | 'ask_user_to_join' | 'end';

const SPEED_OPTIONS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];
const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

const DTMF_FREQS: Record<string, [number, number]> = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
};

function playDtmfTone(digit: string): void {
  try {
    const freqs = DTMF_FREQS[digit];
    if (!freqs || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.frequency.value = freqs[0];
    osc2.frequency.value = freqs[1];
    gain.gain.value = 0.05;
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.12);
    osc2.stop(now + 0.12);
    setTimeout(() => {
      try {
        void ctx.close();
      } catch {
        // Ignore close errors
      }
    }, 200);
  } catch {
    // Ignore audio context errors cleanly
  }
}

function detectClientSpeechLang(
  text: string,
  fallbackLang: LanguageCode
): LanguageCode {
  const scrubbed = text
    .replace(/\b[A-Z]{2,6}-\d{3,8}\b/g, ' ')
    .replace(/\b(?:AI|OTP|UPI|DTH|TV|SMS|IVR|Intazaar)\b/gi, ' ')
    .trim();
  if (!scrubbed) return fallbackLang;

  if (/[\u0C00-\u0C7F]{2,}/.test(scrubbed)) return 'te-IN';
  if (/[\u0B80-\u0BFF]{2,}/.test(scrubbed)) return 'ta-IN';
  if (/[\u0980-\u09FF]{2,}/.test(scrubbed)) return 'bn-IN';
  if (/[\u0A80-\u0AFF]{2,}/.test(scrubbed)) return 'gu-IN';
  if (/[\u0C80-\u0CFF]{2,}/.test(scrubbed)) return 'kn-IN';
  if (/[\u0D00-\u0D7F]{2,}/.test(scrubbed)) return 'ml-IN';
  if (/[\u0A00-\u0A7F]{2,}/.test(scrubbed)) return 'pa-IN';
  if (/[\u0900-\u097F]{2,}/.test(scrubbed)) {
    return fallbackLang === 'mr-IN' ? 'mr-IN' : 'hi-IN';
  }
  if (/[A-Za-z]{3,}/.test(scrubbed)) return 'en-IN';
  return fallbackLang;
}

interface TranscriptItem {
  id: string;
  sender: 'callee' | 'agent' | 'user' | 'system';
  text: string;
  chip?: string | null;
  masked?: boolean;
  speechLanguage?: LanguageCode;
}

interface CalleeApiResult {
  say: string;
  stage: string;
  needsVerification: VerificationKind | null;
  callEnded: boolean;
  ticket: string | null;
  speechLanguage?: LanguageCode;
  source?: 'gemini' | 'fallback';
}

interface AgentApiResult {
  action: AgentAction;
  say: string | null;
  digit: string | null;
  speechLanguage?: LanguageCode;
  source?: 'gemini' | 'fallback';
}

interface LiveCallScreenProps {
  callId: string;
  plan: ParsedPlan;
  userName: string;
  language: LanguageCode;
  playHelplineYourself: boolean;
  defaultPlaybackSpeed?: PlaybackSpeed;
  autoReadAloud?: boolean;
  onReportOpenChange?: (isOpen: boolean) => void;
  onSaveReportCase?: (reportData: {
    ticket: string | null;
    outcomeSummary: string;
    durationSeconds: number;
    escalationLevel: EscalationStep;
  }) => void;
  onFinishAndReturn: (reportData: {
    ticket: string | null;
    outcomeSummary: string;
    durationSeconds: number;
    escalationLevel: EscalationStep;
    destination: 'cases' | 'home';
    followUpEscalationLevel?: EscalationStep;
  }) => void;
}

function formatTimer(seconds: number): string {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function LiveCallScreen({
  callId,
  plan,
  userName,
  language,
  playHelplineYourself,
  defaultPlaybackSpeed = 1,
  autoReadAloud = true,
  onReportOpenChange,
  onSaveReportCase,
  onFinishAndReturn,
}: LiveCallScreenProps) {
  const t = TRANSLATIONS[language];
  const ct = CALL_TRANSLATIONS[language].liveCall;
  const pct = PHONE_CALL_TRANSLATIONS[language];
  const att = AUTH_THEME_TRANSLATIONS[language];

  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [callStage, setCallStage] = useState<string>('dialing');
  const [lastAgentAction, setLastAgentAction] = useState<AgentAction | null>(null);
  const [isMuted, setIsMuted] = useState(!autoReadAloud);
  const [playbackSpeed, setPlaybackSpeed] =
    useState<PlaybackSpeed>(defaultPlaybackSpeed);
  const [replayingId, setReplayingId] = useState<string | null>(null);
  const [isBackupScript, setIsBackupScript] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [ticket, setTicket] = useState<string | null>(null);
  const [outcomeSummary, setOutcomeSummary] = useState<string>('');
  const [reportEscalationLevel, setReportEscalationLevel] =
    useState<EscalationStep>(plan.escalationLevel ?? 1);
  const [reportFollowUpDate] = useState<string>(() =>
    computeFollowUpIsoDate(getFollowUpDaysForScenario(plan.scenarioId, false))
  );

  // Dialpad drawer & pressed key highlight
  const [showKeypad, setShowKeypad] = useState(false);
  const [activeKeyDigit, setActiveKeyDigit] = useState<string | null>(null);
  const [keypadActionBanner, setKeypadActionBanner] = useState<string | null>(null);

  // Slide-up verification sheet state (digits strictly ephemeral in browser input)
  const [verificationKind, setVerificationKind] =
    useState<VerificationKind | null>(null);
  const [verifySheetOpen, setVerifySheetOpen] = useState(false);
  const [manuallyOpenedVerify, setManuallyOpenedVerify] = useState(false);
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyError, setVerifyError] = useState(false);
  const [isSubmittingVerify, setIsSubmittingVerify] = useState(false);

  // Take over & manual helpline input states
  const [userTookOver, setUserTookOver] = useState(false);
  const [takeOverDraft, setTakeOverDraft] = useState('');
  const [helplineDraft, setHelplineDraft] = useState('');
  const [isBusyStep, setIsBusyStep] = useState(false);

  const { speak, stopSpeaking, updatePlaybackRate, isSpeaking } =
    useSpeech(language);

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const playbackSpeedRef = useRef<PlaybackSpeed>(playbackSpeed);
  playbackSpeedRef.current = playbackSpeed;

  const callEndedRef = useRef(callEnded);
  callEndedRef.current = callEnded;

  const userTookOverRef = useRef(userTookOver);
  userTookOverRef.current = userTookOver;

  const verificationActiveRef = useRef(Boolean(verificationKind));
  verificationActiveRef.current = Boolean(verificationKind);

  const showKeypadRef = useRef(showKeypad);
  showKeypadRef.current = showKeypad;
  const autoOpenedKeypadRef = useRef(false);
  const lastCalleeLangRef = useRef<LanguageCode>(language);
  const outcomeSummaryRef = useRef(outcomeSummary);
  outcomeSummaryRef.current = outcomeSummary;
  const ticketRef = useRef(ticket);
  ticketRef.current = ticket;
  const hasOutcomeRef = useRef(false);
  const transcriptRef = useRef<TranscriptItem[]>([]);
  transcriptRef.current = transcript;
  const elapsedSecondsRef = useRef(elapsedSeconds);
  elapsedSecondsRef.current = elapsedSeconds;

  const mountedRef = useRef(true);
  const loopStartedRef = useRef(false);
  const loopRunningRef = useRef(false);
  const waitResolverRef = useRef<(() => void) | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const keyHighlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      onReportOpenChange?.(false);
      if (keyHighlightTimerRef.current) {
        clearTimeout(keyHighlightTimerRef.current);
      }
      if (waitResolverRef.current) {
        waitResolverRef.current();
        waitResolverRef.current = null;
      }
      try {
        stopSpeaking();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [onReportOpenChange, stopSpeaking]);

  const autoReportOpenedRef = useRef(false);
  const savedReportCaseRef = useRef(false);

  const prepareUserLanguageReportSummary = useCallback(async () => {
    const currentOutcome = outcomeSummaryRef.current.trim();
    const endedEarly = !hasOutcomeRef.current && !ticketRef.current;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3800);
    try {
      const res = await fetch('/api/call/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callId,
          targetLanguage: language,
          scenarioId: plan.scenarioId,
          outcomeText: currentOutcome,
          organizationName: plan.organizationName,
          ticket: ticketRef.current,
          endedEarly,
          durationSeconds: elapsedSecondsRef.current,
          transcriptLines: transcriptRef.current
            .filter((item) => item.sender !== 'system' && !item.masked && item.text.trim())
            .slice(-10)
            .map((item) => ({ sender: item.sender, text: item.text })),
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (res.ok && mountedRef.current) {
        const data = (await res.json()) as { summary?: string };
        if (data.summary && data.summary.trim()) {
          outcomeSummaryRef.current = data.summary.trim();
          setOutcomeSummary(data.summary.trim());
          return;
        }
      }
    } catch {
      clearTimeout(timeoutId);
    }

    if (mountedRef.current && !outcomeSummaryRef.current.trim()) {
      const fallbackText = ct.callFinishedBanner;
      outcomeSummaryRef.current = fallbackText;
      setOutcomeSummary(fallbackText);
    }
  }, [callId, ct.callFinishedBanner, language, plan.organizationName, plan.scenarioId]);

  useEffect(() => {
    onReportOpenChange?.(showReport);
  }, [onReportOpenChange, showReport]);

  // Auto-open Post-Call Report shortly after the call completes naturally
  useEffect(() => {
    if (!callEnded || showReport || autoReportOpenedRef.current) return;
    let cancelled = false;
    void (async () => {
      await Promise.all([
        prepareUserLanguageReportSummary(),
        new Promise<void>((resolve) => setTimeout(resolve, 950)),
      ]);
      if (cancelled || !mountedRef.current || autoReportOpenedRef.current) return;
      autoReportOpenedRef.current = true;
      onReportOpenChange?.(true);
      setShowReport(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [callEnded, onReportOpenChange, prepareUserLanguageReportSummary, showReport]);

  // Persist finished call report into Cases as soon as the report opens so footer navigation never loses it
  useEffect(() => {
    if (!showReport || savedReportCaseRef.current) return;
    savedReportCaseRef.current = true;
    const summaryText =
      outcomeSummaryRef.current.trim() || outcomeSummary.trim() || ct.callFinishedBanner;
    onSaveReportCase?.({
      ticket: ticketRef.current,
      outcomeSummary: summaryText,
      durationSeconds: elapsedSeconds,
      escalationLevel: reportEscalationLevel,
    });
  }, [
    ct.callFinishedBanner,
    elapsedSeconds,
    onSaveReportCase,
    outcomeSummary,
    reportEscalationLevel,
    showReport,
  ]);

  // Clear replay highlight when speech finishes
  useEffect(() => {
    if (!isSpeaking && replayingId) {
      setReplayingId(null);
    }
  }, [isSpeaking, replayingId]);

  // Silence active speech and open sheet when verification is required
  useEffect(() => {
    if (verificationKind) {
      setVerifySheetOpen(true);
      try {
        stopSpeaking();
      } catch {
        // Ignore stop errors
      }
    } else {
      setVerifySheetOpen(false);
      setManuallyOpenedVerify(false);
    }
  }, [verificationKind, stopSpeaking]);

  // Live timer
  useEffect(() => {
    if (callEnded) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [callEnded]);

  // Auto-scroll live transcript card smoothly
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, callEnded]);

  const flashKeypadDigit = useCallback((digit: string, badgeText?: string | null) => {
    setActiveKeyDigit(digit);
    if (badgeText !== undefined) {
      setKeypadActionBanner(badgeText);
    }
    if (keyHighlightTimerRef.current) {
      clearTimeout(keyHighlightTimerRef.current);
    }
    keyHighlightTimerRef.current = setTimeout(() => {
      setActiveKeyDigit(null);
      setKeypadActionBanner(null);
    }, 950);
  }, []);

  const appendTranscript = useCallback((item: Omit<TranscriptItem, 'id'>) => {
    setTranscript((prev) => [
      ...prev,
      {
        ...item,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      },
    ]);
  }, []);

  const interruptibleWait = useCallback((ms: number) => {
    const safeMs = Math.max(180, ms);
    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        waitResolverRef.current = null;
        resolve();
      }, safeMs);
      waitResolverRef.current = () => {
        clearTimeout(timer);
        waitResolverRef.current = null;
        resolve();
      };
    });
  }, []);

  const speakAndWait = useCallback(
    async (text: string | null | undefined, speechLang?: LanguageCode) => {
      if (!text || !mountedRef.current) return;
      const speed = playbackSpeedRef.current;

      if (isMutedRef.current) {
        const silentReadMs = Math.min(
          3000,
          Math.max(900, Math.round((text.length * 42) / speed))
        );
        await interruptibleWait(silentReadMs);
        return;
      }

      try {
        await speak(text, speechLang ?? language, { rate: speed });
      } catch {
        // Ignore TTS playback failures cleanly
      }
    },
    [interruptibleWait, language, speak]
  );

  const callCalleeEndpoint =
    useCallback(async (): Promise<CalleeApiResult | null> => {
      const attempt = async (): Promise<CalleeApiResult | null> => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8500);
        try {
          const res = await fetch('/api/call/callee', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callId }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (!res.ok) return null;
          return (await res.json()) as CalleeApiResult;
        } catch {
          clearTimeout(timeoutId);
          return null;
        }
      };

      const first = await attempt();
      if (first) return first;
      if (!mountedRef.current || callEndedRef.current) return null;
      await interruptibleWait(300);
      return attempt();
    }, [callId, interruptibleWait]);

  const callAgentEndpoint = useCallback(
    async (calleeMessage: string): Promise<AgentApiResult | null> => {
      const attempt = async (): Promise<AgentApiResult | null> => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8500);
        try {
          const res = await fetch('/api/call/agent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callId, calleeMessage }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (!res.ok) return null;
          return (await res.json()) as AgentApiResult;
        } catch {
          clearTimeout(timeoutId);
          return null;
        }
      };

      const first = await attempt();
      if (first) return first;
      if (!mountedRef.current || callEndedRef.current) return null;
      await interruptibleWait(300);
      return attempt();
    },
    [callId, interruptibleWait]
  );

  const runAgentForCalleeLine = useCallback(
    async (calleeSay: string): Promise<AgentApiResult | null> => {
      if (
        !mountedRef.current ||
        callEndedRef.current ||
        userTookOverRef.current ||
        verificationActiveRef.current
      ) {
        return null;
      }

      const agent = await callAgentEndpoint(calleeSay);
      if (!agent || !mountedRef.current || callEndedRef.current) return null;

      if (agent.source === 'fallback') {
        setIsBackupScript(true);
      }

      setLastAgentAction(agent.action);

      let chip: string | null = null;
      const text = agent.say || '';
      const replyLang = agent.speechLanguage ?? lastCalleeLangRef.current ?? language;

      if (agent.action === 'press' && agent.digit) {
        if (!showKeypadRef.current) {
          autoOpenedKeypadRef.current = true;
          setShowKeypad(true);
        }
        flashKeypadDigit(agent.digit, ct.pressedDigit(agent.digit));
        if (!isMutedRef.current) {
          playDtmfTone(agent.digit);
        }
        await interruptibleWait(Math.round(900 / playbackSpeedRef.current));
        return agent;
      }

      if (agent.action === 'wait') {
        chip = ct.waitingOnHold;
      }

      if (text || chip) {
        appendTranscript({
          sender: 'agent',
          text: text || chip || '',
          chip: text && chip ? chip : null,
          speechLanguage: replyLang,
        });
        if (text) {
          await speakAndWait(text, replyLang);
        }
      }

      if (agent.action === 'ask_user_to_join') {
        verificationActiveRef.current = true;
        setVerificationKind((prev) => prev || 'otp');
        setCallStage('verify');
      }

      return agent;
    },
    [appendTranscript, callAgentEndpoint, ct, flashKeypadDigit, interruptibleWait, language, speakAndWait]
  );

  const runAutoLoop = useCallback(async () => {
    if (playHelplineYourself || loopRunningRef.current) return;
    loopRunningRef.current = true;

    try {
      while (
        mountedRef.current &&
        !callEndedRef.current &&
        !verificationActiveRef.current &&
        !userTookOverRef.current
      ) {
        setIsBusyStep(true);
        const callee = await callCalleeEndpoint();
        setIsBusyStep(false);

        if (!callee || !mountedRef.current || callEndedRef.current) {
          break;
        }

        if (callee.source === 'fallback') {
          setIsBackupScript(true);
        }

        if (
          autoOpenedKeypadRef.current &&
          callee.stage !== 'menu1' &&
          callee.stage !== 'menu2' &&
          callee.stage !== 'menu3'
        ) {
          autoOpenedKeypadRef.current = false;
          setShowKeypad(false);
        }

        const calleeLang =
          callee.speechLanguage ?? detectClientSpeechLang(callee.say, language);
        lastCalleeLangRef.current = calleeLang;

        setCallStage(callee.stage);
        if (callee.ticket) {
          ticketRef.current = callee.ticket;
          setTicket(callee.ticket);
          hasOutcomeRef.current = true;
        }
        if (callee.stage === 'answer' && callee.say) {
          hasOutcomeRef.current = true;
          outcomeSummaryRef.current = callee.say;
          setOutcomeSummary(callee.say);
        }

        appendTranscript({
          sender: 'callee',
          text: callee.say,
          speechLanguage: calleeLang,
        });
        await speakAndWait(callee.say, calleeLang);

        if (!mountedRef.current || callEndedRef.current) {
          break;
        }

        if (callee.callEnded) {
          callEndedRef.current = true;
          setCallEnded(true);
          setCallStage('close');
          break;
        }

        if (callee.needsVerification) {
          verificationActiveRef.current = true;
          setVerificationKind(callee.needsVerification);
          setCallStage('verify');
          break;
        }

        const speed = playbackSpeedRef.current;
        const pauseBeforeAgent =
          callee.stage === 'hold'
            ? Math.round(2800 / speed)
            : Math.round(700 / speed);
        await interruptibleWait(pauseBeforeAgent);

        if (
          !mountedRef.current ||
          callEndedRef.current ||
          verificationActiveRef.current ||
          userTookOverRef.current
        ) {
          break;
        }

        const agent = await runAgentForCalleeLine(callee.say);
        if (!agent || !mountedRef.current || callEndedRef.current) {
          break;
        }

        if (agent.action === 'ask_user_to_join') {
          break;
        }

        if (agent.action === 'end') {
          await interruptibleWait(Math.round(700 / playbackSpeedRef.current));
          if (!mountedRef.current || callEndedRef.current) break;
          const finalCallee = await callCalleeEndpoint();
          if (finalCallee && mountedRef.current && !callEndedRef.current) {
            if (finalCallee.source === 'fallback') setIsBackupScript(true);
            if (finalCallee.ticket) {
              ticketRef.current = finalCallee.ticket;
              setTicket(finalCallee.ticket);
              hasOutcomeRef.current = true;
            }
            if (finalCallee.stage === 'answer' && finalCallee.say) {
              hasOutcomeRef.current = true;
              outcomeSummaryRef.current = finalCallee.say;
              setOutcomeSummary(finalCallee.say);
            }
            const finalLang =
              finalCallee.speechLanguage ??
              detectClientSpeechLang(finalCallee.say, language);
            appendTranscript({
              sender: 'callee',
              text: finalCallee.say,
              speechLanguage: finalLang,
            });
            await speakAndWait(finalCallee.say, finalLang);
          }
          callEndedRef.current = true;
          setCallEnded(true);
          setCallStage('close');
          break;
        }

        const pauseAfterAgent =
          agent.action === 'wait'
            ? Math.round(2400 / playbackSpeedRef.current)
            : Math.round(700 / playbackSpeedRef.current);
        await interruptibleWait(pauseAfterAgent);
      }
    } finally {
      loopRunningRef.current = false;
    }
  }, [
    appendTranscript,
    callCalleeEndpoint,
    interruptibleWait,
    language,
    playHelplineYourself,
    runAgentForCalleeLine,
    speakAndWait,
  ]);

  useEffect(() => {
    if (playHelplineYourself || loopStartedRef.current) return;
    loopStartedRef.current = true;
    void runAutoLoop();
  }, [playHelplineYourself, runAutoLoop]);

  const handleSpeedChange = (speed: PlaybackSpeed) => {
    playbackSpeedRef.current = speed;
    setPlaybackSpeed(speed);
    updatePlaybackRate(speed);
  };

  const handleSkipHold = () => {
    try {
      stopSpeaking();
    } catch {
      // Ignore stop errors
    }
    if (waitResolverRef.current) {
      waitResolverRef.current();
    }
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    isMutedRef.current = next;
    setIsMuted(next);
    if (next) {
      try {
        stopSpeaking();
      } catch {
        // Ignore stop errors
      }
      setReplayingId(null);
    }
  };

  const handleEndCall = async () => {
    callEndedRef.current = true;
    verificationActiveRef.current = false;
    autoReportOpenedRef.current = true;
    if (waitResolverRef.current) {
      waitResolverRef.current();
    }
    try {
      stopSpeaking();
    } catch {
      // Ignore stop errors
    }
    setReplayingId(null);
    setVerificationKind(null);
    setVerifySheetOpen(false);
    setShowKeypad(false);
    autoOpenedKeypadRef.current = false;
    setCallEnded(true);
    setCallStage('close');
    await prepareUserLanguageReportSummary();
    if (!mountedRef.current) return;
    onReportOpenChange?.(true);
    setShowReport(true);
  };

  const handleTakeOverToggle = () => {
    const next = !userTookOver;
    userTookOverRef.current = next;
    setUserTookOver(next);
    if (next) {
      if (waitResolverRef.current) {
        waitResolverRef.current();
      }
      setCallStage('waiting_user');
    } else if (
      !playHelplineYourself &&
      !callEndedRef.current &&
      !verificationActiveRef.current
    ) {
      void runAutoLoop();
    }
  };

  const handleKeypadPress = (digit: string) => {
    if (callEnded) return;
    flashKeypadDigit(digit);
    if (!isMutedRef.current) {
      playDtmfTone(digit);
    }
    if (playHelplineYourself) {
      setHelplineDraft((prev) => `${prev}${digit}`);
      return;
    }
    appendTranscript({
      sender: 'user',
      text: pct.keypadPressedNote(digit),
      chip: ct.pressedDigit(digit),
    });
  };

  const handleOpenVerifyTrigger = () => {
    if (callEnded) return;
    if (verificationKind) {
      setVerifySheetOpen(true);
      return;
    }
    const defaultKind: VerificationKind =
      plan.scenarioId === 'scholarship' ? 'registration' : 'otp';
    verificationActiveRef.current = true;
    setManuallyOpenedVerify(true);
    setVerificationKind(defaultKind);
    setVerifySheetOpen(true);
  };

  const handleDismissManualVerify = () => {
    setVerifyInput('');
    setVerifyError(false);
    setManuallyOpenedVerify(false);
    setVerifySheetOpen(false);
    setVerificationKind(null);
    verificationActiveRef.current = false;
    if (!playHelplineYourself && !callEndedRef.current && !userTookOverRef.current) {
      void runAutoLoop();
    }
  };

  const handleReplayItem = (item: TranscriptItem) => {
    if (item.sender === 'system' || !item.text.trim()) return;
    if (replayingId === item.id && isSpeaking) {
      stopSpeaking();
      setReplayingId(null);
      return;
    }
    setReplayingId(item.id);
    void speak(item.text, item.speechLanguage ?? language, {
      rate: playbackSpeedRef.current,
    });
  };

  const handleSendUserTakeOver = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = takeOverDraft.trim();
    if (!trimmed || callEnded) return;
    setTakeOverDraft('');
    appendTranscript({ sender: 'user', text: trimmed, speechLanguage: language });

    if (!playHelplineYourself) {
      await interruptibleWait(Math.round(500 / playbackSpeedRef.current));
      const nextCallee = await callCalleeEndpoint();
      if (nextCallee && mountedRef.current && !callEndedRef.current) {
        if (nextCallee.source === 'fallback') setIsBackupScript(true);
        const calleeLang =
          nextCallee.speechLanguage ??
          detectClientSpeechLang(nextCallee.say, language);
        lastCalleeLangRef.current = calleeLang;
        setCallStage(nextCallee.stage);
        if (nextCallee.ticket) {
          ticketRef.current = nextCallee.ticket;
          setTicket(nextCallee.ticket);
          hasOutcomeRef.current = true;
        }
        if (nextCallee.stage === 'answer' && nextCallee.say) {
          hasOutcomeRef.current = true;
          outcomeSummaryRef.current = nextCallee.say;
          setOutcomeSummary(nextCallee.say);
        }
        appendTranscript({
          sender: 'callee',
          text: nextCallee.say,
          speechLanguage: calleeLang,
        });
        await speakAndWait(nextCallee.say, calleeLang);
        if (nextCallee.needsVerification) {
          verificationActiveRef.current = true;
          setVerificationKind(nextCallee.needsVerification);
        }
        if (nextCallee.callEnded) {
          callEndedRef.current = true;
          setCallEnded(true);
          setCallStage('close');
        }
      }
    }
  };

  const handleSendManualHelpline = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = helplineDraft.trim();
    if (!trimmed || callEnded) return;
    setHelplineDraft('');

    const detectedLang = detectClientSpeechLang(trimmed, language);
    lastCalleeLangRef.current = detectedLang;

    if (
      autoOpenedKeypadRef.current &&
      !/press\s*\d|దబా|నొక్కండి|दबाएं|अழுத்தவும்|அழுத்தவும்|চাপুন|दाबा|દબાવો|ಒತ್ತಿರಿ|അമർത്തുക|ਦਬਾਓ/i.test(
        trimmed
      )
    ) {
      autoOpenedKeypadRef.current = false;
      setShowKeypad(false);
    }

    appendTranscript({
      sender: 'callee',
      text: trimmed,
      speechLanguage: detectedLang,
    });

    // Extract any ticket code and capture meaningful helpline answers for the Post-Call Report
    const ticketMatch = trimmed.match(/\b([A-Z]{2,6}-\d{3,8})\b/);
    if (ticketMatch?.[1]) {
      ticketRef.current = ticketMatch[1];
      setTicket(ticketMatch[1]);
      hasOutcomeRef.current = true;
    }
    const looksLikeMenuHoldOrGreeting =
      /(?:press\s*\d|please hold|for\s+(?:english|hindi|telugu|tamil|customer care|support)|దబా|నొక్కండి|दबाएं|अழுத்தவும்|அழுத்தவும்|চাপুন|दाबा|દબાવો|ಒತ್ತಿರಿ|അമർത്തുക|ਦਬਾਓ)/i.test(
        trimmed
      ) ||
      (/^(?:welcome|hello|hi\b|namaste|namaskaram|vanakkam)/i.test(trimmed) &&
        (trimmed.length < 70 || trimmed.trim().endsWith('?')));
    if ((!looksLikeMenuHoldOrGreeting || Boolean(ticketMatch?.[1])) && trimmed.length >= 6) {
      hasOutcomeRef.current = true;
      outcomeSummaryRef.current = trimmed;
      setOutcomeSummary(trimmed);
    }

    await speakAndWait(trimmed, detectedLang);

    const isAskingHowToHelp =
      /(?:how can i help|how may i help|what can i do|ఎలా సహాయం|क्या सहायता|क्या मदद|எப்படி உதவ|কীভাবে সাহায্য|कशी मदत|શું મદદ|ಹೇಗೆ ಸಹಾಯ|എങ്ങനെ സഹായിക്കാം|ਕੀ ਮਦਦ)/i.test(
        trimmed
      );
    const isTrueFarewell =
      !isAskingHowToHelp &&
      /(?:goodbye|good\s*bye|\bbye\b|have a (?:good|great|nice) day|thank you for calling|thanks for calling|take care|कॉल करने के लिए धन्यवाद|आपका दिन शुभ|धन्यवाद[।.,\s]*नमस्ते|ध्यान रखें|अलविदा|కాల్ చేసినందుకు ధన్యవాదాలు|శుభప్రదంగా|శుభ దినం|ధన్యవాదాలు[.,\s]*నమస్కారం|మళ్ళీ కలుద్దాం|அழைத்ததற்கு நன்றி|இனிய நாள்|நன்றி[.,\s]*வணக்கம்|நலமுடன் இருங்கள்|কল করার জন্য ধন্যবাদ|দিনটি শুভ|শুভ দিন|ধন্যবাদ[।.,\s]*নমস্কার|বিদায়|कॉल केल्याबद्दल धन्यवाद|दिवस शुभ असो|शुभ दिवस|धन्यवाद[।.,\s]*नमस्कार|काळजी घ्या|કૉલ કરવા બદલ આભાર|દિવસ શુભ|શુભ દિવસ|આભાર[।.,\s]*નમસ્તે|આવજો|ಕರೆ ಮಾಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು|ಶುಭ ದಿನ|ಧನ್ಯವಾದಗಳು[.,\s]*ನಮಸ್ಕಾರ|ಮತ್ತೆ ಸಿಗೋಣ|വിളിച്ചതിന് നന്ദി|നല്ലൊരു ദിവസം|ശുഭദിനം|നന്ദി[.,\s]*നമസ്കാരം|വിട|ਕਾਲ ਕਰਨ ਲਈ ਧੰਨਵਾਦ|ਦਿਨ ਸ਼ੁਭ|ਸ਼ੁਭ ਦਿਨ|ਧੰਨਵਾਦ[।.,\s]*ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ|ਅਲਵਿਦਾ)/i.test(
        trimmed
      );

    if (
      !isTrueFarewell &&
      /(?:otp|registration|account number|verify|ధృవీక|నమోదు|पंजीकरण|सत्याप|सही 6|சரிபார்க்க|যাচাই|पडताळणी|ચકાસ|ದೃಢೀಕರಿಸಿ|സ്ഥിരീകരിക്ക|ਪੁਸ਼ਟੀ)/i.test(
        trimmed
      )
    ) {
      verificationActiveRef.current = true;
      setCallStage('verify');
      setVerificationKind(
        plan.scenarioId === 'scholarship' ? 'registration' : 'otp'
      );
      return;
    }

    if (isTrueFarewell) {
      callEndedRef.current = true;
      setCallEnded(true);
      setCallStage('close');
      return;
    }

    if (!userTookOver) {
      setIsBusyStep(true);
      const agent = await runAgentForCalleeLine(trimmed);
      setIsBusyStep(false);
      if (agent?.action === 'end') {
        callEndedRef.current = true;
        setCallEnded(true);
        setCallStage('close');
      }
    }
  };

  const handleTriggerManualVerify = () => {
    if (callEnded) return;
    const promptLine = `${ct.verifyTitle} — ${ct.verifyOtpLabel}`;
    setHelplineDraft('');
    appendTranscript({ sender: 'callee', text: promptLine });
    verificationActiveRef.current = true;
    setCallStage('verify');
    setVerificationKind(
      plan.scenarioId === 'scholarship' ? 'registration' : 'otp'
    );
  };

  const handleSubmitVerification = async (e: FormEvent) => {
    e.preventDefault();
    const digitsOnly = verifyInput.replace(/\D/g, '');
    if (digitsOnly.length !== 6) {
      setVerifyError(true);
      return;
    }

    const result: 'ok' | 'wrong' = digitsOnly === '000000' ? 'wrong' : 'ok';

    // Immediately clear typed digits from UI state; NEVER log or persist them
    setVerifyInput('');
    setVerifyError(false);
    setIsSubmittingVerify(true);

    try {
      await fetch('/api/call/verification-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callId, result }),
      });
    } catch {
      // Proceed cleanly even if transient network issue
    }

    if (!mountedRef.current) return;

    setIsSubmittingVerify(false);
    verificationActiveRef.current = false;
    setVerificationKind(null);
    setVerifySheetOpen(false);

    appendTranscript({
      sender: 'system',
      text:
        result === 'ok' ? ct.verifiedPrivatelyPill : ct.verificationWrongPill,
      masked: true,
    });

    if (
      !playHelplineYourself &&
      !callEndedRef.current &&
      !userTookOverRef.current
    ) {
      setCallStage('speaking');
      if (loopRunningRef.current) {
        await interruptibleWait(150);
      }
      if (mountedRef.current && !callEndedRef.current) {
        void runAutoLoop();
      }
    } else if (playHelplineYourself) {
      setCallStage('speaking');
    }
  };

  const getStatusLabel = (): string => {
    if (callEnded) return ct.statusFinished;
    if (verificationKind || userTookOver) return ct.statusWaitingForYou;
    if (callStage === 'hold' || lastAgentAction === 'wait') return ct.statusHold;
    if (callStage === 'menu1' || callStage === 'menu2' || callStage === 'menu3') {
      return ct.statusMenu;
    }
    if (callStage === 'dialing') return ct.statusDialing;
    return ct.statusSpeaking;
  };

  const isOnHold =
    !callEnded &&
    !verificationKind &&
    (callStage === 'hold' || lastAgentAction === 'wait');

  const showSkipHoldButton = isOnHold && !playHelplineYourself;

  const isVoiceAnimating =
    !callEnded &&
    !verificationKind &&
    (isSpeaking || isBusyStep || callStage === 'dialing' || (!isMuted && !isOnHold));

  const finalTicket = ticket;
  const followUpDays = getFollowUpDaysForScenario(plan.scenarioId, false);
  const orgInitial =
    plan.organizationName.trim().charAt(0).toUpperCase() || 'I';

  const getVerifyLabel = () => {
    if (verificationKind === 'account') return ct.verifyAccountLabel;
    if (verificationKind === 'registration') return ct.verifyRegistrationLabel;
    return ct.verifyOtpLabel;
  };

  const getUppercaseSpeakerHeader = (sender: TranscriptItem['sender']) => {
    if (sender === 'callee') return plan.organizationName.toUpperCase();
    if (sender === 'user') return ct.youLabel.toUpperCase();
    if (sender === 'system') return pct.privacyCheckSpeaker.toUpperCase();
    return ct.aiAgentLabel.toUpperCase();
  };

  if (showReport) {
    return (
      <PostCallReportView
        mode="post_call"
        language={language}
        scenarioId={plan.scenarioId}
        organizationName={plan.organizationName}
        phoneNumber={plan.phoneNumber}
        trustStatus={plan.trustStatus}
        ticket={finalTicket}
        outcomeSummary={outcomeSummary}
        durationSeconds={elapsedSeconds}
        followUpDays={followUpDays}
        followUpDate={reportFollowUpDate}
        escalationLevel={reportEscalationLevel}
        initialSpeed={playbackSpeed}
        autoSpeakDefault={autoReadAloud && !isMuted}
        onAdvanceEscalation={(nextLvl) => {
          setReportEscalationLevel(nextLvl);
          onSaveReportCase?.({
            ticket: finalTicket,
            outcomeSummary:
              outcomeSummaryRef.current.trim() ||
              outcomeSummary.trim() ||
              ct.callFinishedBanner,
            durationSeconds: elapsedSeconds,
            escalationLevel: nextLvl,
          });
        }}
        onRunFollowUpCall={(lvl) =>
          onFinishAndReturn({
            ticket: finalTicket,
            outcomeSummary,
            durationSeconds: elapsedSeconds,
            escalationLevel: lvl,
            destination: 'home',
            followUpEscalationLevel: lvl,
          })
        }
        onSaveAndViewCases={() =>
          onFinishAndReturn({
            ticket: finalTicket,
            outcomeSummary,
            durationSeconds: elapsedSeconds,
            escalationLevel: reportEscalationLevel,
            destination: 'cases',
          })
        }
        onStartNewCall={() =>
          onFinishAndReturn({
            ticket: finalTicket,
            outcomeSummary,
            durationSeconds: elapsedSeconds,
            escalationLevel: reportEscalationLevel,
            destination: 'home',
          })
        }
        onBackToHome={() =>
          onFinishAndReturn({
            ticket: finalTicket,
            outcomeSummary,
            durationSeconds: elapsedSeconds,
            escalationLevel: reportEscalationLevel,
            destination: 'home',
          })
        }
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#071126] via-[#0b1730] to-[#071126] text-white px-4 pt-3.5 pb-5 flex flex-col justify-between gap-3">
      {/* Top Bar Row: Demo Pill, Backup Script Indicator & Speed Pills */}
      <header className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-slate-200 truncate max-w-[190px]">
          {t.demoBanner}
        </span>

        <div className="flex items-center gap-1.5 ml-auto">
          {isBackupScript && (
            <span className="inline-flex items-center px-2 py-1 rounded-full bg-amber-500/20 border border-amber-400/35 text-[11px] font-semibold text-amber-200 whitespace-nowrap">
              {pct.backupScriptBadge}
            </span>
          )}

          <div
            className="inline-flex items-center rounded-full bg-white/10 border border-white/15 p-0.5 gap-0.5"
            role="group"
            aria-label={ct.speedLabel}
          >
            {SPEED_OPTIONS.map((spd) => {
              const active = playbackSpeed === spd;
              return (
                <button
                  key={spd}
                  type="button"
                  onClick={() => handleSpeedChange(spd)}
                  aria-pressed={active}
                  className={`min-h-[26px] px-2 rounded-full text-[11px] font-bold tabular-nums transition-colors ${
                    active
                      ? 'bg-white text-[#071126]'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {spd}x
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Centered Caller Hero */}
      <section className="flex flex-col items-center text-center pt-1 pb-1 space-y-2">
        <p className="text-xs font-medium text-indigo-200/80 tracking-wide">
          {pct.internetCallSubtitle}
        </p>

        {/* Large Circular Initial Avatar with Animated Voice Rings */}
        <div className="relative w-24 h-24 flex items-center justify-center my-1">
          {!callEnded && (
            <>
              <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-full border ${
                  verificationKind
                    ? 'border-emerald-400/60'
                    : isOnHold
                      ? 'border-[#FF9933]/60 call-ring-pulse'
                      : isVoiceAnimating
                        ? 'border-indigo-300/60 call-ring-pulse'
                        : 'border-white/20'
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute inset-1.5 rounded-full border ${
                  verificationKind
                    ? 'border-emerald-300/40'
                    : isOnHold
                      ? 'border-[#FF9933]/35 call-ring-pulse-delayed'
                      : isVoiceAnimating
                        ? 'border-white/35 call-ring-pulse-delayed'
                        : 'border-white/10'
                }`}
              />
            </>
          )}

          <div
            className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center shadow-lg border ${
              callEnded
                ? 'bg-emerald-600/30 border-emerald-400/60 text-emerald-200'
                : 'bg-gradient-to-br from-[#3F51B5] to-[#1E40AF] border-indigo-300/40 text-white'
            }`}
          >
            {callEnded ? (
              <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
            ) : (
              <span className="font-display text-3xl font-bold select-none">
                {orgInitial}
              </span>
            )}
          </div>
        </div>

        <h1 className="font-display text-2xl font-bold text-white leading-tight px-2">
          {plan.organizationName}
        </h1>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm font-medium text-slate-300 tabular-nums tracking-wider">
            {plan.phoneNumber}
          </span>

          {plan.trustStatus === 'verified' ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.plan.trustBadges.verified}</span>
            </span>
          ) : plan.trustStatus === 'provided' ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold">
              <Edit3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.plan.trustBadges.provided}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-200 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.plan.trustBadges.search}</span>
            </span>
          )}
        </div>

        <div className="pt-0.5 flex flex-col items-center gap-0.5">
          <p
            className={`text-xs font-semibold tracking-wide ${
              callEnded
                ? 'text-emerald-300'
                : verificationKind || userTookOver
                  ? 'text-[#FF9933]'
                  : isOnHold
                    ? 'text-amber-300'
                    : 'text-indigo-200'
            }`}
          >
            {getStatusLabel()}
          </p>
          <p className="text-3xl font-bold text-white tabular-nums tracking-wider">
            {formatTimer(elapsedSeconds)}
          </p>
          <p className="text-[11px] text-slate-400">
            {ct.aiAgentActiveBadge(userName)}
          </p>
        </div>
      </section>

      {/* Hold & Fast-Forward Banner */}
      {showSkipHoldButton && (
        <div className="rounded-2xl bg-[#101e3c] border border-white/15 px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-200 min-w-0">
            <Clock className="w-4 h-4 shrink-0 text-[#FF9933]" aria-hidden="true" />
            <span className="text-sm font-semibold truncate">{ct.statusHold}</span>
          </div>
          <button
            type="button"
            onClick={handleSkipHold}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#FF9933] hover:bg-[#e68622] text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0 transition-transform active:scale-95"
          >
            <FastForward className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{ct.skipHoldButton}</span>
          </button>
        </div>
      )}

      {/* Dark Translucent Live Transcript / Captions Card */}
      <section
        aria-label={pct.liveCaptionsTitle}
        className="rounded-2xl bg-[#0b1936] border border-white/10 p-4 flex-1 min-h-[165px] max-h-[270px] overflow-y-auto space-y-3"
      >
        {transcript.length === 0 ? (
          <div className="h-full min-h-[110px] flex items-center justify-center text-center">
            <p className="text-sm text-slate-300">
              {playHelplineYourself ? ct.playHelplinePrompt : pct.noCaptionsYet}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[11px] font-medium text-slate-400 text-center">
              {pct.tapCaptionReplay}
            </p>
            {transcript.map((item) => {
              if (item.sender === 'system') {
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 flex items-center gap-2 text-emerald-200"
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold">{item.text}</span>
                  </div>
                );
              }

              const isReplaying = replayingId === item.id && isSpeaking;
              const isAgent = item.sender === 'agent';
              const isUser = item.sender === 'user';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleReplayItem(item)}
                  className={`w-full text-left rounded-xl px-3 py-2.5 transition-colors border space-y-1 ${
                    isReplaying
                      ? 'bg-white/15 border-[#FF9933]'
                      : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold tracking-wider uppercase truncate ${
                        isAgent
                          ? 'text-indigo-300'
                          : isUser
                            ? 'text-[#FF9933]'
                            : 'text-emerald-300'
                      }`}
                    >
                      {getUppercaseSpeakerHeader(item.sender)}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.chip && (
                        <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[11px] font-semibold text-white">
                          {item.chip}
                        </span>
                      )}
                      <Volume2
                        className={`w-3.5 h-3.5 ${
                          isReplaying ? 'text-[#FF9933]' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <p className="text-[15px] leading-relaxed text-slate-100">
                    {item.text}
                  </p>
                </button>
              );
            })}
            <div ref={transcriptEndRef} />
          </div>
        )}
      </section>

      {/* Manual "Play the helpline yourself" input */}
      {playHelplineYourself && !callEnded && !verifySheetOpen && (
        <form
          onSubmit={handleSendManualHelpline}
          className="rounded-2xl bg-[#0b1936] border border-white/15 p-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-200">
              {ct.playHelplinePrompt}
            </p>
            <button
              type="button"
              onClick={handleTriggerManualVerify}
              className="min-h-[32px] px-2.5 rounded-lg bg-[#3F51B5] text-xs font-bold text-white hover:bg-[#4b5fc7] shrink-0"
            >
              {ct.quickTriggerVerify}
            </button>
          </div>
          <div className="flex items-stretch gap-2">
            <input
              type="text"
              value={helplineDraft}
              onChange={(e) => setHelplineDraft(e.target.value)}
              placeholder={ct.playHelplinePlaceholder}
              className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-xl border border-white/20 bg-[#071126] text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
            />
            <button
              type="submit"
              disabled={!helplineDraft.trim() || isBusyStep}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#3F51B5] disabled:bg-slate-700 text-white font-semibold text-sm flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ct.sendLine}</span>
            </button>
          </div>
        </form>
      )}

      {/* User Take-Over Direct Input */}
      {userTookOver && !callEnded && !verifySheetOpen && (
        <form
          onSubmit={handleSendUserTakeOver}
          className="rounded-2xl bg-[#0b1936] border-2 border-[#FF9933]/70 p-3.5 space-y-2"
        >
          <div className="flex items-stretch gap-2">
            <input
              type="text"
              value={takeOverDraft}
              onChange={(e) => setTakeOverDraft(e.target.value)}
              placeholder={ct.takeOverPlaceholder}
              className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-xl border border-white/20 bg-[#071126] text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#FF9933]"
            />
            <button
              type="submit"
              disabled={!takeOverDraft.trim()}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#FF9933] disabled:bg-slate-700 text-slate-950 font-bold text-sm flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ct.sendLine}</span>
            </button>
          </div>
        </form>
      )}

      {/* Expandable Interactive Dialpad Drawer */}
      {showKeypad && !callEnded && (
        <section className="rounded-2xl bg-[#0b1936] border border-white/15 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              {keypadActionBanner ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF9933]/20 border border-[#FF9933]/50 text-[#FF9933] font-bold">
                  {keypadActionBanner}
                </span>
              ) : (
                pct.keypadHint
              )}
            </span>
            <button
              type="button"
              onClick={() => {
                autoOpenedKeypadRef.current = false;
                setShowKeypad(false);
              }}
              className="text-xs font-bold text-indigo-300 hover:underline min-h-[30px] px-2 shrink-0"
            >
              {pct.hideKeypadLabel}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {KEYPAD_KEYS.map((digit) => {
              const highlighted = activeKeyDigit === digit;
              return (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleKeypadPress(digit)}
                  className={`min-h-[44px] rounded-xl text-lg font-bold tabular-nums transition-all duration-150 ${
                    highlighted
                      ? 'bg-[#FF9933] text-slate-950 ring-4 ring-[#FF9933]/40 scale-95 shadow-lg'
                      : 'bg-white/10 border border-white/10 text-white hover:bg-white/15 active:scale-95'
                  }`}
                >
                  {digit}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Bottom Action Dock / Call End Controls */}
      {callEnded ? (
        <div className="rounded-2xl bg-[#0b1936] border border-emerald-400/35 p-4 space-y-3">
          <div className="flex items-center justify-center gap-2 text-emerald-300">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="font-display text-base font-bold">
              {ct.callFinishedBanner}
            </p>
          </div>
          <p className="text-xs text-center text-slate-300">
            {att.autoEndingNotice}
          </p>
          <button
            type="button"
            onClick={() => {
              void (async () => {
                await prepareUserLanguageReportSummary();
                if (!mountedRef.current) return;
                autoReportOpenedRef.current = true;
                onReportOpenChange?.(true);
                setShowReport(true);
              })();
            }}
            className="w-full min-h-[50px] px-4 rounded-2xl bg-[#3F51B5] hover:bg-[#4e61cc] text-white font-semibold text-base transition-all active:scale-[0.99]"
          >
            {ct.viewCallReport}
          </button>
        </div>
      ) : (
        <footer className="space-y-3.5 pt-1">
          {/* 4 Evenly Spaced Circular Call Action Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {/* 1. Keypad */}
            <button
              type="button"
              onClick={() => {
                autoOpenedKeypadRef.current = false;
                setShowKeypad((prev) => !prev);
              }}
              aria-pressed={showKeypad}
              className="flex flex-col items-center gap-1.5 group"
            >
              <span
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95 ${
                  showKeypad
                    ? 'bg-white text-[#071126] shadow-md'
                    : 'bg-white/10 border border-white/15 text-white group-hover:bg-white/15'
                }`}
              >
                <Grid3X3 className="w-6 h-6" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-medium text-slate-200 truncate max-w-full">
                {pct.keypadLabel}
              </span>
            </button>

            {/* 2. Speaker / Mute (Highlighted white circle when speaker/voice is active) */}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={!isMuted}
              className="flex flex-col items-center gap-1.5 group"
            >
              <span
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95 ${
                  !isMuted
                    ? 'bg-white text-[#071126] shadow-md'
                    : 'bg-white/10 border border-white/15 text-slate-300 group-hover:bg-white/15'
                }`}
              >
                {isMuted ? (
                  <VolumeX className="w-6 h-6" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-6 h-6" aria-hidden="true" />
                )}
              </span>
              <span className="text-[11px] font-medium text-slate-200 truncate max-w-full">
                {isMuted ? ct.unmuteSound : pct.speakerLabel}
              </span>
            </button>

            {/* 3. Private Verification / OTP keypad trigger */}
            <button
              type="button"
              onClick={handleOpenVerifyTrigger}
              aria-pressed={verifySheetOpen}
              className="flex flex-col items-center gap-1.5 group"
            >
              <span
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95 ${
                  verifySheetOpen || verificationKind
                    ? 'bg-[#FF9933] text-slate-950 shadow-md'
                    : 'bg-white/10 border border-white/15 text-white group-hover:bg-white/15'
                }`}
              >
                <KeyRound className="w-6 h-6" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-medium text-slate-200 truncate max-w-full">
                {pct.verifyIconLabel}
              </span>
            </button>

            {/* 4. Hand / Take Over Call */}
            <button
              type="button"
              onClick={handleTakeOverToggle}
              aria-pressed={userTookOver}
              className="flex flex-col items-center gap-1.5 group"
            >
              <span
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95 ${
                  userTookOver
                    ? 'bg-[#FF9933] text-slate-950 shadow-md'
                    : 'bg-white/10 border border-white/15 text-white group-hover:bg-white/15'
                }`}
              >
                <Hand className="w-6 h-6" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-medium text-slate-200 truncate max-w-full">
                {userTookOver ? pct.handBackShortLabel : pct.takeOverShortLabel}
              </span>
            </button>
          </div>

          {/* Primary Red End Call Button */}
          <button
            type="button"
            onClick={handleEndCall}
            className="w-full min-h-[50px] px-4 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98]"
          >
            <PhoneOff className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{ct.endCall}</span>
          </button>
        </footer>
      )}

      {/* Slide-Up Privacy-Safe Verification Sheet */}
      {verificationKind && verifySheetOpen && !callEnded && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-sheet-title"
        >
          <form
            onSubmit={handleSubmitVerification}
            className="w-full max-w-[430px] bg-white text-slate-900 rounded-t-3xl border-t border-slate-200 p-5 pb-6 space-y-4 shadow-2xl"
          >
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto" aria-hidden="true" />

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF9933]/15 text-[#B45309] flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2
                  id="verify-sheet-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  {ct.verifyTitle}
                </h2>
                <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{ct.verifyPrivacyBadge}</span>
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {getVerifyLabel()}
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={6}
                autoFocus
                value={verifyInput}
                onChange={(e) => {
                  setVerifyInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (verifyError) setVerifyError(false);
                }}
                placeholder="••••••"
                className="w-full min-h-[56px] px-4 py-2 rounded-xl border-2 border-slate-300 bg-white text-center text-2xl font-bold tracking-[0.35em] tabular-nums text-slate-900 focus:outline-none focus:border-[#3F51B5]"
                autoComplete="off"
              />
              <p className="text-xs text-slate-500">{ct.verifyInputHint}</p>
              {verifyError && (
                <p className="text-sm font-semibold text-red-700">
                  {ct.verifyInvalidDigits}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <button
                type="submit"
                disabled={isSubmittingVerify}
                className="w-full min-h-[52px] px-4 rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] transition-all active:scale-[0.99]"
              >
                {ct.submitAndMute}
              </button>
              {manuallyOpenedVerify ? (
                <button
                  type="button"
                  onClick={handleDismissManualVerify}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors"
                >
                  {t.settings.cancelButton}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEndCall}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-white border border-slate-200 hover:bg-red-50 text-red-700 font-semibold text-sm transition-colors"
                >
                  {ct.endCall}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
