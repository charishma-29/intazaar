import {
  ArrowUpRight,
  Check,
  PhoneCall,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { REPORT_CASE_TRANSLATIONS } from '../i18n/reportCaseTranslations.ts';
import type {
  EscalationStep,
  LanguageCode,
  ScenarioId,
  TrustStatus,
} from '../types.ts';
import { resolveEscalationTarget } from '../utils/escalation.ts';

interface EscalationLadderProps {
  language: LanguageCode;
  scenarioId: ScenarioId;
  currentLevel: EscalationStep;
  organizationName: string;
  phoneNumber: string;
  trustStatus: TrustStatus;
  ticketLabelText: string;
  summary: string;
  isResolved?: boolean;
  onAdvanceLevel: (nextLevel: EscalationStep) => void;
  onRunFollowUpCall?: (level: EscalationStep) => void;
}

export function EscalationLadder({
  language,
  scenarioId,
  currentLevel,
  organizationName,
  phoneNumber,
  trustStatus,
  ticketLabelText,
  summary,
  isResolved = false,
  onAdvanceLevel,
  onRunFollowUpCall,
}: EscalationLadderProps) {
  const et = REPORT_CASE_TRANSLATIONS[language].escalation;

  const target = resolveEscalationTarget({
    scenarioId,
    level: currentLevel,
    currentOrgName: organizationName,
    currentPhoneNumber: phoneNumber,
    currentTrustStatus: trustStatus,
  });

  const steps: Array<{
    level: EscalationStep;
    title: string;
    desc: string;
  }> = [
    { level: 1, title: et.step1Title, desc: et.step1Desc },
    { level: 2, title: et.step2Title, desc: et.step2Desc },
    {
      level: 3,
      title: et.step3TitleByScenario[scenarioId],
      desc: et.step3Desc,
    },
  ];

  const nextLevel: EscalationStep | null =
    currentLevel === 1 ? 2 : currentLevel === 2 ? 3 : null;

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
          <TrendingUp className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {et.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {et.subtitle}
          </p>
        </div>
      </div>

      <ol className="space-y-2.5">
        {steps.map((step) => {
          const isCurrent = step.level === currentLevel;
          const isDone = step.level < currentLevel;
          return (
            <li
              key={step.level}
              className={`rounded-xl border p-3.5 transition-colors ${
                isCurrent
                  ? 'border-[#3F51B5] dark:border-indigo-400 bg-[#3F51B5]/[0.04] dark:bg-indigo-500/10'
                  : isDone
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-[#F7F8FC]/60 dark:bg-slate-950'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`w-7 h-7 rounded-lg text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                      isCurrent
                        ? 'bg-[#3F51B5] text-white'
                        : isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      step.level
                    )}
                  </span>
                  <div>
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {step.title}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                      {step.desc}
                    </p>
                  </div>
                </div>
                {isCurrent && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FF9933]/20 text-[#9A3412] dark:text-amber-300 text-xs font-bold shrink-0">
                    {et.currentStepBadge}
                  </span>
                )}
                {isDone && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold shrink-0">
                    {et.completedBadge}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Guidance & Draft Complaint Points for current level */}
      <div className="rounded-xl bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
        <p className="text-sm font-bold text-[#3F51B5] dark:text-indigo-300">
          {et.guidanceHeading(currentLevel)}
        </p>

        <div className="text-sm text-slate-700 dark:text-slate-300 space-y-0.5">
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            {et.targetDeskLabel}: {target.organizationName}
          </p>
          <p className="tabular-nums font-bold text-slate-800 dark:text-slate-200">
            {target.phoneNumber}
          </p>
        </div>

        <ul className="space-y-1.5 text-sm text-slate-800 dark:text-slate-200 pt-1 border-t border-slate-200 dark:border-slate-800 list-disc pl-4">
          <li>{et.draftPointTicket(ticketLabelText)}</li>
          <li>{et.draftPointIssue(summary)}</li>
          <li>{et.draftPointAction(currentLevel)}</li>
        </ul>

        <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 pt-1">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{et.privacyNote}</span>
        </p>
      </div>

      {!isResolved && (
        <div className="space-y-2.5 pt-1">
          {nextLevel ? (
            <button
              type="button"
              onClick={() => onAdvanceLevel(nextLevel)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#FF9933] hover:bg-[#e68622] text-slate-950 font-bold text-base flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowUpRight className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{et.advanceButton(nextLevel)}</span>
            </button>
          ) : (
            <p className="text-sm font-semibold text-[#3F51B5] dark:text-indigo-300 bg-[#3F51B5]/10 dark:bg-indigo-500/20 rounded-xl px-3.5 py-2.5 text-center">
              {et.maxLevelNote}
            </p>
          )}

          {onRunFollowUpCall && (
            <button
              type="button"
              onClick={() => onRunFollowUpCall(currentLevel)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-[#3F51B5] dark:border-indigo-400 hover:bg-[#3F51B5]/5 dark:hover:bg-indigo-500/10 text-[#3F51B5] dark:text-indigo-300 font-semibold text-base flex items-center justify-center gap-2 transition-colors"
            >
              <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{et.runLevelCall(currentLevel)}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
