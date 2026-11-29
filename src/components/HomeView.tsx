import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AUTH_THEME_TRANSLATIONS } from '../i18n/authThemeTranslations.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { AppSettings, DirectoryEntry } from '../types.ts';
import { useSpeech } from '../hooks/useSpeech.ts';

interface HomeViewProps {
  settings: AppSettings;
  initialText: string;
  needsOrganization: boolean;
  orgSuggestions?: DirectoryEntry[];
  onSubmitProblem: (text: string) => void;
  onSubmitOrganization: (orgAnswer: string) => void;
  onCancelOrganizationPrompt: () => void;
}

export function HomeView({
  settings,
  initialText,
  needsOrganization,
  orgSuggestions = [],
  onSubmitProblem,
  onSubmitOrganization,
  onCancelOrganizationPrompt,
}: HomeViewProps) {
  const [inputText, setInputText] = useState(initialText);
  const t = TRANSLATIONS[settings.language];
  const att = AUTH_THEME_TRANSLATIONS[settings.language];
  const {
    isListening,
    micSupported,
    micFailed,
    ttsNoVoiceNote,
    isSpeaking,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useSpeech(settings.language);

  useEffect(() => {
    if (needsOrganization) {
      setInputText('');
    }
  }, [needsOrganization]);

  const handleMicPress = () => {
    startListening(
      (transcript) => {
        setInputText(transcript);
      },
      { continuous: true }
    );
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    stopListening();
    stopSpeaking();
    if (needsOrganization) {
      onSubmitOrganization(trimmed);
      setInputText('');
    } else {
      onSubmitProblem(trimmed);
    }
  };

  const handleExampleClick = (example: string) => {
    stopListening();
    stopSpeaking();
    setInputText(example);
    onSubmitProblem(example);
  };

  const handleSuggestionClick = (entry: DirectoryEntry) => {
    stopListening();
    stopSpeaking();
    setInputText('');
    onSubmitOrganization(entry.name);
  };

  const handleReadAloudInput = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const textToSpeak = inputText.trim() || t.home.promptHeading;
    void speak(textToSpeak, settings.language, {
      rate: settings.defaultPlaybackSpeed,
    });
  };

  const activeFamilyName =
    settings.familyMode && settings.familyMemberName.trim()
      ? settings.familyMemberName.trim()
      : null;

  return (
    <div className="px-4 py-4 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-base font-medium text-slate-600 dark:text-slate-400">
            {t.home.greeting(settings.userName)}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            {t.appName}
          </h1>
        </div>
        {activeFamilyName && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF9933]/15 text-[#9A3412] dark:text-amber-300 text-sm font-semibold">
            <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.home.onBehalfOf(activeFamilyName)}</span>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <p className="text-center font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          {t.home.promptHeading}
        </p>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={handleMicPress}
            className={`w-24 h-24 rounded-full flex items-center justify-center text-white shadow-md transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3F51B5] ${
              isListening
                ? 'bg-[#FF9933] ring-8 ring-[#FF9933]/25'
                : 'bg-[#3F51B5] hover:bg-[#334296]'
            }`}
            aria-label={isListening ? t.home.micListening : t.home.micTapToSpeak}
          >
            {isListening ? (
              <MicOff className="w-10 h-10" aria-hidden="true" />
            ) : (
              <Mic className="w-10 h-10" aria-hidden="true" />
            )}
          </button>
          <span className="mt-3 text-base font-medium text-slate-700 dark:text-slate-300 text-center">
            {isListening ? t.home.micListening : t.home.micTapToSpeak}
          </span>
        </div>

        {(!micSupported || micFailed) && (
          <p className="text-sm text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2 text-center">
            {t.home.micUnavailable}
          </p>
        )}

        {needsOrganization && (
          <div className="rounded-xl bg-[#FF9933]/10 dark:bg-amber-950/35 border border-[#FF9933]/35 dark:border-amber-700/60 p-4 space-y-2.5">
            <p className="text-[18px] font-bold text-slate-900 dark:text-slate-100">
              {att.askOrgOrNumberTitle}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {att.askOrgOrNumberHint}
            </p>

            {orgSuggestions.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                  {att.suggestionsLabel}
                </p>
                <div className="flex flex-col gap-2">
                  {orgSuggestions.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleSuggestionClick(entry)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 hover:border-emerald-500 text-left flex items-center justify-between gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100 transition-colors"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {att.useSuggestionChip(entry.name, entry.number)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setInputText('');
                onCancelOrganizationPrompt();
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3F51B5] dark:text-indigo-300 hover:underline pt-1 min-h-[40px]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.home.cancelQuestion}</span>
            </button>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-2.5">
          <div className="flex items-stretch gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                needsOrganization
                  ? att.askOrgOrNumberPlaceholder
                  : t.home.inputPlaceholder
              }
              className="flex-1 min-w-0 min-h-[50px] px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-[18px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#3F51B5] focus:ring-2 focus:ring-[#3F51B5]/20"
            />
            <button
              type="button"
              onClick={handleReadAloudInput}
              className={`min-h-[50px] min-w-[50px] px-3 rounded-xl border font-semibold text-sm flex items-center justify-center gap-1.5 shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5] ${
                isSpeaking
                  ? 'bg-[#FF9933] border-[#FF9933] text-slate-950'
                  : 'bg-[#3F51B5]/10 dark:bg-indigo-500/20 border-[#3F51B5]/20 dark:border-indigo-400/30 text-[#3F51B5] dark:text-indigo-300 hover:bg-[#3F51B5]/15'
              }`}
              aria-label={isSpeaking ? t.plan.stopSpeaking : t.plan.readAloud}
              title={isSpeaking ? t.plan.stopSpeaking : t.plan.readAloud}
            >
              {isSpeaking ? (
                <>
                  <Square className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{t.plan.stopSpeaking}</span>
                </>
              ) : (
                <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
            </button>
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="min-h-[50px] px-4 rounded-xl bg-[#3F51B5] hover:bg-[#334296] disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white font-semibold text-base flex items-center justify-center gap-2 shrink-0 transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5]"
              aria-label={t.home.sendButton}
            >
              <Send className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">{t.home.sendButton}</span>
            </button>
          </div>

          {isSpeaking && (
            <p className="text-sm font-semibold text-[#B45309] dark:text-amber-300 flex items-center gap-1.5 px-1">
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.plan.speaking}</span>
            </p>
          )}

          {ttsNoVoiceNote && !isSpeaking && (
            <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 flex items-center gap-2">
              <VolumeX className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>{t.home.noVoiceForLang}</span>
            </p>
          )}
        </form>
      </div>

      <div className="space-y-2.5">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 px-1">
          {t.home.examplesLabel}
        </p>
        <div className="grid grid-cols-1 gap-2.5">
          {t.home.exampleChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleExampleClick(chip)}
              className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#3F51B5] dark:hover:border-indigo-400 hover:bg-[#3F51B5]/[0.03] dark:hover:bg-indigo-500/10 text-left text-[18px] text-slate-900 dark:text-slate-100 font-medium transition-all active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5]"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
