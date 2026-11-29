import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../types.ts';

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionEvent {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function useSpeech(languageCode: LanguageCode) {
  const [isListening, setIsListening] = useState(false);
  const [micSupported] = useState(() => Boolean(getSpeechRecognitionCtor()));
  const [micFailed, setMicFailed] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsNoVoiceNote, setTtsNoVoiceNote] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const wantListeningRef = useRef(false);
  const continuousRef = useRef(false);
  const accumulatedTranscriptRef = useRef('');
  const currentSessionTranscriptRef = useRef('');
  const onTranscriptRef = useRef<((text: string) => void) | null>(null);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const playSessionRef = useRef(0);
  const playbackRateRef = useRef(1);
  const activeSpeakDoneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setVoicesLoaded(true);
      return;
    }

    const updateVoices = () => {
      try {
        const available = window.speechSynthesis.getVoices();
        setVoices(available);
      } catch {
        // Ignore browser speechSynthesis voice list errors
      }
      setVoicesLoaded(true);
    };

    updateVoices();
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
    };
  }, []);

  useEffect(() => {
    setTtsNoVoiceNote(false);
  }, [languageCode]);

  const matchingVoice = useCallback(
    (lang: LanguageCode): SpeechSynthesisVoice | null => {
      if (voices.length === 0) return null;
      const lowerLang = lang.toLowerCase();
      const base = lowerLang.split('-')[0];
      return (
        voices.find((v) => v.lang.toLowerCase() === lowerLang) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(`${base}-`)) ||
        voices.find((v) => v.lang.toLowerCase() === base) ||
        null
      );
    },
    [voices]
  );

  const hasBrowserVoiceForLanguage = voicesLoaded
    ? Boolean(matchingVoice(languageCode))
    : true;

  const updatePlaybackRate = useCallback((rate: number) => {
    const clamped = Math.min(2, Math.max(0.5, rate));
    playbackRateRef.current = clamped;
    if (audioRef.current) {
      try {
        audioRef.current.playbackRate = clamped;
      } catch {
        // Ignore rate update errors
      }
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    playSessionRef.current += 1;
    if (ttsAbortRef.current) {
      try {
        ttsAbortRef.current.abort();
      } catch {
        // Ignore abort errors
      }
      ttsAbortRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore audio element stop errors
      }
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speechSynthesis cancel errors
      }
    }
    if (activeSpeakDoneRef.current) {
      const done = activeSpeakDoneRef.current;
      activeSpeakDoneRef.current = null;
      done();
    }
    setIsSpeaking(false);
  }, []);

  const speakWithBrowser = useCallback(
    (
      text: string,
      lang: LanguageCode,
      sessionId: number,
      rate: number
    ): Promise<void> => {
      return new Promise<void>((resolve) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          setIsSpeaking(false);
          setTtsNoVoiceNote(true);
          resolve();
          return;
        }

        const voice = matchingVoice(lang);
        if (!voice) {
          setIsSpeaking(false);
          setTtsNoVoiceNote(true);
          resolve();
          return;
        }

        let settled = false;
        let safetyTimer: ReturnType<typeof setTimeout> | undefined;
        const finish = () => {
          if (settled) return;
          settled = true;
          if (safetyTimer) clearTimeout(safetyTimer);
          if (playSessionRef.current === sessionId) {
            setIsSpeaking(false);
          }
          if (activeSpeakDoneRef.current === finish) {
            activeSpeakDoneRef.current = null;
          }
          resolve();
        };

        activeSpeakDoneRef.current = finish;
        const maxDurationMs = Math.min(
          25000,
          Math.max(5000, Math.round((text.length * 140) / Math.max(0.5, rate)))
        );
        safetyTimer = setTimeout(finish, maxDurationMs);

        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = lang;
          utterance.voice = voice;
          utterance.rate = Math.min(2, Math.max(0.5, rate));
          utterance.onstart = () => {
            if (playSessionRef.current === sessionId) {
              setIsSpeaking(true);
              setTtsNoVoiceNote(false);
            }
          };
          utterance.onend = finish;
          utterance.onerror = finish;
          window.speechSynthesis.speak(utterance);
        } catch {
          setTtsNoVoiceNote(true);
          finish();
        }
      });
    },
    [matchingVoice]
  );

  const speak = useCallback(
    async (
      text: string,
      lang: LanguageCode = languageCode,
      options?: { rate?: number }
    ): Promise<void> => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const rate = Math.min(
        2,
        Math.max(0.5, options?.rate ?? playbackRateRef.current)
      );
      playbackRateRef.current = rate;

      stopSpeaking();
      const sessionId = playSessionRef.current;
      setTtsNoVoiceNote(false);
      setIsSpeaking(true);

      const controller = new AbortController();
      ttsAbortRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmed, language: lang }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (playSessionRef.current !== sessionId) return;

        if (response.ok) {
          const data = (await response.json()) as {
            audioBase64?: string | null;
            mimeType?: string;
          };

          if (data.audioBase64 && data.mimeType) {
            await new Promise<void>((resolve) => {
              const audio = new Audio(
                `data:${data.mimeType};base64,${data.audioBase64}`
              );
              audio.defaultPlaybackRate = playbackRateRef.current;
              audio.playbackRate = playbackRateRef.current;
              audio.onloadedmetadata = () => {
                audio.playbackRate = playbackRateRef.current;
              };
              audio.onplay = () => {
                audio.playbackRate = playbackRateRef.current;
              };
              audioRef.current = audio;

              let settled = false;
              let safetyTimer: ReturnType<typeof setTimeout> | undefined;

              const finishAudio = (fallbackToBrowser: boolean) => {
                if (settled) return;
                settled = true;
                if (safetyTimer) clearTimeout(safetyTimer);
                audio.onended = null;
                audio.onerror = null;
                if (audioRef.current === audio) {
                  audioRef.current = null;
                }
                if (activeSpeakDoneRef.current === resolveDone) {
                  activeSpeakDoneRef.current = null;
                }

                if (fallbackToBrowser && playSessionRef.current === sessionId) {
                  void speakWithBrowser(
                    trimmed,
                    lang,
                    sessionId,
                    playbackRateRef.current
                  ).then(resolve);
                  return;
                }

                if (playSessionRef.current === sessionId) {
                  setIsSpeaking(false);
                }
                resolve();
              };

              const resolveDone = () => finishAudio(false);
              activeSpeakDoneRef.current = resolveDone;

              const maxWaitMs = Math.min(
                28000,
                Math.max(
                  6000,
                  Math.round(
                    (trimmed.length * 160) / Math.max(0.5, playbackRateRef.current)
                  )
                )
              );
              safetyTimer = setTimeout(() => finishAudio(false), maxWaitMs);

              audio.onended = () => finishAudio(false);
              audio.onerror = () => finishAudio(true);

              audio.play().catch(() => {
                finishAudio(true);
              });
            });
            return;
          }
        }

        if (playSessionRef.current === sessionId) {
          await speakWithBrowser(trimmed, lang, sessionId, playbackRateRef.current);
        }
      } catch {
        clearTimeout(timeoutId);
        if (playSessionRef.current === sessionId) {
          await speakWithBrowser(trimmed, lang, sessionId, playbackRateRef.current);
        }
      }
    },
    [languageCode, speakWithBrowser, stopSpeaking]
  );

  const stopListening = useCallback(() => {
    wantListeningRef.current = false;
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const launchRecognitionSession = useCallback(
    (Ctor: SpeechRecognitionConstructor) => {
      if (!wantListeningRef.current) return;
      const useContinuous = continuousRef.current;

      try {
        const recognition = new Ctor();
        recognition.lang = languageCode;
        recognition.interimResults = useContinuous;
        recognition.maxAlternatives = 1;
        recognition.continuous = useContinuous;
        currentSessionTranscriptRef.current = '';

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          if (useContinuous) {
            const parts: string[] = [];
            for (let i = 0; i < event.results.length; i += 1) {
              const part = event.results[i]?.[0]?.transcript?.trim();
              if (part) {
                parts.push(part);
              }
            }
            const sessionText = parts.join(' ').replace(/\s+/g, ' ').trim();
            currentSessionTranscriptRef.current = sessionText;
            const fullText = [accumulatedTranscriptRef.current, sessionText]
              .filter(Boolean)
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();
            if (fullText) {
              onTranscriptRef.current?.(fullText);
            }
            return;
          }

          const result = event.results[0];
          const transcript = result?.[0]?.transcript?.trim();
          if (transcript) {
            onTranscriptRef.current?.(transcript);
          }
          wantListeningRef.current = false;
          setIsListening(false);
          recognitionRef.current = null;
        };

        recognition.onerror = ((event?: { error?: string }) => {
          const errCode = event?.error || '';
          if (useContinuous && wantListeningRef.current && (errCode === 'no-speech' || errCode === 'aborted')) {
            return;
          }
          wantListeningRef.current = false;
          setMicFailed(true);
          setIsListening(false);
          recognitionRef.current = null;
        }) as () => void;

        recognition.onend = () => {
          recognitionRef.current = null;
          if (useContinuous && wantListeningRef.current) {
            if (currentSessionTranscriptRef.current) {
              accumulatedTranscriptRef.current = [
                accumulatedTranscriptRef.current,
                currentSessionTranscriptRef.current,
              ]
                .filter(Boolean)
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim();
              currentSessionTranscriptRef.current = '';
            }
            restartTimerRef.current = setTimeout(() => {
              if (wantListeningRef.current) {
                launchRecognitionSession(Ctor);
              }
            }, 140);
            return;
          }
          wantListeningRef.current = false;
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();
      } catch {
        wantListeningRef.current = false;
        setMicFailed(true);
        setIsListening(false);
      }
    },
    [languageCode]
  );

  const startListening = useCallback(
    (
      onTranscript: (text: string) => void,
      options?: { continuous?: boolean }
    ) => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setMicFailed(true);
        return;
      }

      if (isListening || wantListeningRef.current) {
        stopListening();
        return;
      }

      continuousRef.current = Boolean(options?.continuous);
      accumulatedTranscriptRef.current = '';
      currentSessionTranscriptRef.current = '';
      onTranscriptRef.current = onTranscript;
      wantListeningRef.current = true;
      setMicFailed(false);
      stopSpeaking();

      launchRecognitionSession(Ctor);
    },
    [isListening, launchRecognitionSession, stopListening, stopSpeaking]
  );

  useEffect(() => {
    return () => {
      wantListeningRef.current = false;
      if (restartTimerRef.current) {
        clearTimeout(restartTimerRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup errors
        }
      }
      stopSpeaking();
    };
  }, [stopSpeaking]);

  return {
    isListening,
    micSupported,
    micFailed,
    hasVoiceForLanguage: hasBrowserVoiceForLanguage,
    ttsNoVoiceNote,
    isSpeaking,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    updatePlaybackRate,
  };
}
