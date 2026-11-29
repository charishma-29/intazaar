import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderCheck,
  Gauge,
  Phone,
  PlusCircle,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSpeech } from '../hooks/useSpeech.ts';
import { AUTH_THEME_TRANSLATIONS } from '../i18n/authThemeTranslations.ts';
import { PHONE_CALL_TRANSLATIONS } from '../i18n/phoneCallTranslations.ts';
import { REPORT_CASE_TRANSLATIONS } from '../i18n/reportCaseTranslations.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  CaseStatus,
  EscalationStep,
  LanguageCode,
  ScenarioId,
  TrustStatus,
} from '../types.ts';
import {
  formatDurationMmSs,
  formatLocalizedDate,
} from '../utils/escalation.ts';
import { EscalationLadder } from './EscalationLadder.tsx';
import { TrustBadge } from './TrustBadge.tsx';

export type ReportPlaybackSpeed = 0.5 | 1 | 1.5 | 2;
const SPEED_OPTIONS: ReportPlaybackSpeed[] = [0.5, 1, 1.5, 2];

interface PostCallReportViewProps {
  mode: 'post_call' | 'case_detail';
  language: LanguageCode;
  scenarioId: ScenarioId;
  organizationName: string;
  phoneNumber: string;
  trustStatus: TrustStatus;
  ticket: string | null;
  scholarshipNotReleased?: boolean;
  outcomeSummary: string;
  durationSeconds?: number;
  followUpDays: number;
  followUpDate: string;
  escalationLevel: EscalationStep;
  caseStatus?: CaseStatus;
  initialSpeed?: ReportPlaybackSpeed;
  autoSpeakDefault?: boolean;
  onAdvanceEscalation: (nextLevel: EscalationStep) => void;
  onRunFollowUpCall?: (level: EscalationStep) => void;
  onToggleResolved?: () => void;
  onSaveAndViewCases?: () => void;
  onStartNewCall?: () => void;
  onBackToHome?: () => void;
  onBackToCases?: () => void;
}

export function PostCallReportView({
  mode,
  language,
  scenarioId,
  organizationName,
  phoneNumber,
  trustStatus,
  ticket,
  scholarshipNotReleased = false,
  outcomeSummary,
  durationSeconds = 0,
  followUpDays,
  followUpDate,
  escalationLevel,
  caseStatus = 'awaiting_resolution',
  initialSpeed = 1,
  autoSpeakDefault = false,
  onAdvanceEscalation,
  onRunFollowUpCall,
  onToggleResolved,
  onSaveAndViewCases,
  onStartNewCall,
  onBackToHome,
  onBackToCases,
}: PostCallReportViewProps) {
  const t = TRANSLATIONS[language];
  const rct = REPORT_CASE_TRANSLATIONS[language];
  const rt = rct.report;
  const ct = rct.cases;
  const att = AUTH_THEME_TRANSLATIONS[language];
  const pct = PHONE_CALL_TRANSLATIONS[language];

  const [speed, setSpeed] = useState<ReportPlaybackSpeed>(initialSpeed);
  const [autoSpeak, setAutoSpeak] = useState(autoSpeakDefault);
  const autoSpokenRef = useRef(false);

  const {
    speak,
    stopSpeaking,
    updatePlaybackRate,
    isSpeaking,
    ttsNoVoiceNote,
  } = useSpeech(language);

  const formattedFollowUp = formatLocalizedDate(followUpDate, language);
  const topicLabel = rt.scenarioNames[scenarioId];
  const ticketDisplay = scholarshipNotReleased
    ? rt.notReleasedBadge
    : ticket || pct.noTicketIssued;

  const spokenText = rt.buildSpokenReport({
    org: organizationName,
    topic: topicLabel,
    ticketText: ticketDisplay,
    outcome: outcomeSummary,
    days: followUpDays,
    dateStr: formattedFollowUp,
    level: escalationLevel,
  });

  useEffect(() => {
    if (autoSpeak && !autoSpokenRef.current) {
      autoSpokenRef.current = true;
      void speak(spokenText, language, { rate: speed });
    }
  }, [autoSpeak, language, speak, speed, spokenText]);

  useEffect(() => {
    return () => {
      try {
        stopSpeaking();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, [stopSpeaking]);

  const handleSpeedSelect = (nextSpeed: ReportPlaybackSpeed) => {
    setSpeed(nextSpeed);
    updatePlaybackRate(nextSpeed);
  };

  const handleListenToggle = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    void speak(spokenText, language, { rate: speed });
  };

  const handleExitWithStop = (cb?: () => void) => {
    try {
      stopSpeaking();
    } catch {
      // Ignore stop errors
    }
    cb?.();
  };

  const topHomeAction = onBackToHome ?? onStartNewCall;

  return (
    <div className="px-4 py-4 space-y-4">
      {mode === 'post_call' && topHomeAction && (
        <button
          type="button"
          onClick={() => handleExitWithStop(topHomeAction)}
          className="inline-flex items-center gap-1.5 min-h-[44px] text-base font-semibold text-[#3F51B5] dark:text-indigo-300 hover:underline"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{att.backToHomeTop}</span>
        </button>
      )}

      {mode === 'case_detail' && onBackToCases && (
        <button
          type="button"
          onClick={() => handleExitWithStop(onBackToCases)}
          className="inline-flex items-center gap-1.5 min-h-[44px] text-base font-semibold text-[#3F51B5] dark:text-indigo-300 hover:underline"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{rt.backToCases}</span>
        </button>
      )}

      {/* Main Post-Call Report Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[#3F51B5] dark:text-indigo-300">
              {rt.title}
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {organizationName}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400 tabular-nums mt-0.5 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-[#3F51B5] dark:text-indigo-300 shrink-0" aria-hidden="true" />
              <span>{phoneNumber}</span>
            </p>
          </div>
          <TrustBadge status={trustStatus} labels={t.plan.trustBadges} />
        </div>

        {/* Topic, Duration & Level Badges */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#F7F8FC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200">
            {rt.topicLabel}: {topicLabel}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-xs font-bold text-[#3F51B5] dark:text-indigo-300">
            {ct.levelBadge(escalationLevel)}
          </span>
          {durationSeconds > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {rt.durationLabel}: {formatDurationMmSs(durationSeconds)}
              </span>
            </span>
          )}
        </div>

        {/* Ticket & Next Follow-Up */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <div className="flex items-start justify-between gap-3 text-[17px]">
            <span className="text-slate-600 dark:text-slate-400 shrink-0">
              {rt.ticketLabel}
            </span>
            <span className="font-bold text-slate-900 dark:text-slate-100 text-right tabular-nums">
              {ticketDisplay}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3 text-[17px]">
            <span className="text-slate-600 dark:text-slate-400 inline-flex items-center gap-1.5 shrink-0">
              <CalendarClock className="w-4 h-4 text-[#3F51B5] dark:text-indigo-300" aria-hidden="true" />
              <span>{rt.followUpDateLabel}</span>
            </span>
            <span className="font-semibold text-[#3F51B5] dark:text-indigo-300 text-right">
              {rt.followUpWindow(followUpDays, formattedFollowUp)}
            </span>
          </div>
        </div>

        {/* Outcome Summary */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {rt.outcomeLabel}
          </p>
          <p className="text-[18px] leading-relaxed text-slate-900 dark:text-slate-100">
            {outcomeSummary}
          </p>
        </div>

        {/* Listen to Spoken Report Controls + Speed */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <button
            type="button"
            onClick={handleListenToggle}
            className={`w-full min-h-[52px] px-4 rounded-xl font-semibold text-[17px] flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
              isSpeaking
                ? 'bg-[#FF9933] text-slate-950'
                : 'bg-[#3F51B5] hover:bg-[#334296] text-white'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{rt.stopSpeaking}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{rt.listenReport}</span>
              </>
            )}
          </button>

          {isSpeaking && (
            <p className="text-sm font-semibold text-[#B45309] dark:text-amber-300 flex items-center justify-center gap-1.5">
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{rt.speakingReport}</span>
            </p>
          )}

          {ttsNoVoiceNote && !isSpeaking && (
            <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 flex items-center gap-2">
              <VolumeX className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>{t.home.noVoiceForLang}</span>
            </p>
          )}

          {/* Speed selector */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <Gauge className="w-4 h-4 text-[#3F51B5] dark:text-indigo-300 shrink-0" aria-hidden="true" />
              <span>{rt.speedLabel}</span>
            </span>
            <div className="flex items-center gap-1.5">
              {SPEED_OPTIONS.map((spd) => {
                const active = speed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleSpeedSelect(spd)}
                    aria-pressed={active}
                    className={`min-h-[34px] min-w-[44px] px-2 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                      active
                        ? 'bg-[#3F51B5] text-white'
                        : 'bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {spd}x
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Auto-speak toggle */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">
              {rt.autoSpeakLabel}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={autoSpeak}
              onClick={() => {
                const next = !autoSpeak;
                setAutoSpeak(next);
                if (next && !isSpeaking) {
                  void speak(spokenText, language, { rate: speed });
                } else if (!next && isSpeaking) {
                  stopSpeaking();
                }
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                autoSpeak ? 'bg-[#3F51B5]' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                  autoSpeak ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* 3-Step Escalation Ladder */}
      <EscalationLadder
        language={language}
        scenarioId={scenarioId}
        currentLevel={escalationLevel}
        organizationName={organizationName}
        phoneNumber={phoneNumber}
        trustStatus={trustStatus}
        ticketLabelText={ticketDisplay}
        summary={outcomeSummary}
        isResolved={caseStatus === 'resolved'}
        onAdvanceLevel={onAdvanceEscalation}
        onRunFollowUpCall={
          onRunFollowUpCall
            ? (lvl) => handleExitWithStop(() => onRunFollowUpCall(lvl))
            : undefined
        }
      />

      {/* Footer Actions */}
      {mode === 'post_call' ? (
        <div className="grid grid-cols-1 gap-2.5">
          {onSaveAndViewCases && (
            <button
              type="button"
              onClick={() => handleExitWithStop(onSaveAndViewCases)}
              className="w-full min-h-[52px] px-4 rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] flex items-center justify-center gap-2 transition-colors"
            >
              <FolderCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{rt.saveAndViewCases}</span>
            </button>
          )}
          {onStartNewCall && (
            <button
              type="button"
              onClick={() => handleExitWithStop(onStartNewCall)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-base flex items-center justify-center gap-2 transition-colors"
            >
              <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{rt.startNewCall}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5">
          {onToggleResolved && (
            <button
              type="button"
              onClick={onToggleResolved}
              className={`w-full min-h-[50px] px-4 rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-colors ${
                caseStatus === 'resolved'
                  ? 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {caseStatus === 'resolved' ? (
                <>
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{ct.reopenCase}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{ct.markResolved}</span>
                </>
              )}
            </button>
          )}
          {onBackToCases && (
            <button
              type="button"
              onClick={() => handleExitWithStop(onBackToCases)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-base transition-colors"
            >
              {rt.backToCases}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
