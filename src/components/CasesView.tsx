import { useState } from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  FileText,
  FolderOpen,
  Phone,
  PhoneCall,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import { PHONE_CALL_TRANSLATIONS } from '../i18n/phoneCallTranslations.ts';
import { REPORT_CASE_TRANSLATIONS } from '../i18n/reportCaseTranslations.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { CaseItem, EscalationStep, LanguageCode, PlaybackSpeed } from '../types.ts';
import {
  formatLocalizedDate,
  isCaseFollowUpDue,
} from '../utils/escalation.ts';
import { PostCallReportView } from './PostCallReportView.tsx';
import { TrustBadge } from './TrustBadge.tsx';

interface CasesViewProps {
  cases: CaseItem[];
  language: LanguageCode;
  defaultPlaybackSpeed?: PlaybackSpeed;
  onDeleteCase: (id: string) => void;
  onToggleResolved: (id: string) => void;
  onEscalateCase: (id: string, nextLevel: EscalationStep) => void;
  onRunFollowUpCall: (item: CaseItem, level?: EscalationStep) => void;
  onGoHome: () => void;
}

export function CasesView({
  cases,
  language,
  defaultPlaybackSpeed = 1,
  onDeleteCase,
  onToggleResolved,
  onEscalateCase,
  onRunFollowUpCall,
  onGoHome,
}: CasesViewProps) {
  const t = TRANSLATIONS[language];
  const rct = REPORT_CASE_TRANSLATIONS[language];
  const ct = rct.cases;
  const rt = rct.report;
  const pct = PHONE_CALL_TRANSLATIONS[language];

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  const selectedCase = selectedCaseId
    ? cases.find((c) => c.id === selectedCaseId) ?? null
    : null;

  if (selectedCase) {
    return (
      <PostCallReportView
        mode="case_detail"
        language={language}
        scenarioId={selectedCase.scenarioId}
        organizationName={selectedCase.organizationName}
        phoneNumber={selectedCase.phoneNumber}
        trustStatus={selectedCase.trustStatus}
        ticket={selectedCase.ticket}
        scholarshipNotReleased={selectedCase.scholarshipNotReleased}
        outcomeSummary={selectedCase.summary}
        durationSeconds={selectedCase.durationSeconds}
        followUpDays={selectedCase.followUpDays}
        followUpDate={selectedCase.followUpDate}
        escalationLevel={selectedCase.escalationLevel}
        caseStatus={selectedCase.status}
        initialSpeed={defaultPlaybackSpeed}
        onAdvanceEscalation={(nextLvl) =>
          onEscalateCase(selectedCase.id, nextLvl)
        }
        onRunFollowUpCall={(lvl) => {
          setSelectedCaseId(null);
          onRunFollowUpCall(selectedCase, lvl);
        }}
        onToggleResolved={() => onToggleResolved(selectedCase.id)}
        onBackToCases={() => setSelectedCaseId(null)}
      />
    );
  }

  return (
    <div className="px-4 py-4 space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          {ct.title}
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400">{ct.subtitle}</p>
      </div>

      {cases.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center mx-auto">
            <FolderOpen className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
              {ct.emptyTitle}
            </h2>
            <p className="text-[18px] text-slate-600 dark:text-slate-400">
              {ct.emptySubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoHome}
            className="w-full min-h-[50px] rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] transition-colors"
          >
            {ct.goHomeButton}
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {cases.map((item) => {
            const isResolved = item.status === 'resolved';
            const followUpDue = isCaseFollowUpDue(item);
            const statusText = isResolved
              ? ct.statusResolved
              : followUpDue
                ? ct.statusFollowUpDue
                : ct.statusAwaiting;
            const statusStyle = isResolved
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : followUpDue
                ? 'bg-[#FF9933]/15 border-[#FF9933]/40 text-[#9A3412] dark:text-amber-300'
                : 'bg-[#3F51B5]/10 dark:bg-indigo-500/20 border-[#3F51B5]/25 dark:border-indigo-400/30 text-[#3F51B5] dark:text-indigo-300';

            const nextLevel: EscalationStep | null =
              item.escalationLevel === 1
                ? 2
                : item.escalationLevel === 2
                  ? 3
                  : null;

            const ticketDisplay = item.scholarshipNotReleased
              ? rt.notReleasedBadge
              : item.ticket || pct.noTicketIssued;

            return (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                {/* Top row: Status pill + Level badge + Trust badge */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-bold ${statusStyle}`}
                    >
                      {statusText}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold">
                      {ct.levelBadge(item.escalationLevel)}
                    </span>
                  </div>
                  <TrustBadge
                    status={item.trustStatus}
                    labels={t.plan.trustBadges}
                  />
                </div>

                {/* Org + Phone + Ticket */}
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    {item.organizationName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                      <Phone
                        className="w-3.5 h-3.5 text-[#3F51B5] dark:text-indigo-300 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item.phoneNumber}</span>
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {ct.ticketPrefix}: {ticketDisplay}
                    </span>
                  </div>
                </div>

                {/* Summary */}
                <p className="text-[17px] leading-snug text-slate-800 dark:text-slate-200">
                  {item.summary}
                </p>

                {/* Metadata: Follow-up date, Amount, On behalf of */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm pt-0.5">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#3F51B5] dark:text-indigo-300">
                    <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {ct.followUpPrefix}:{' '}
                      {formatLocalizedDate(item.followUpDate, language)}
                    </span>
                  </span>

                  {item.amount && (
                    <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {ct.amountLabel}: {item.amount}
                    </span>
                  )}

                  {item.onBehalfOf && (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A3412] dark:text-amber-300">
                      <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{ct.onBehalfOf(item.onBehalfOf)}</span>
                    </span>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCaseId(item.id)}
                    className="min-h-[46px] px-3 rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{ct.openReport}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleResolved(item.id)}
                    className={`min-h-[46px] px-3 rounded-xl border font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors ${
                      isResolved
                        ? 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        : 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70'
                    }`}
                  >
                    {isResolved ? (
                      <>
                        <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{ct.reopenCase}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{ct.markResolved}</span>
                      </>
                    )}
                  </button>

                  {!isResolved && (
                    <button
                      type="button"
                      onClick={() => onRunFollowUpCall(item)}
                      className="min-h-[46px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <PhoneCall className="w-4 h-4 shrink-0 text-[#3F51B5] dark:text-indigo-300" aria-hidden="true" />
                      <span>{ct.runFollowUp}</span>
                    </button>
                  )}

                  {!isResolved && nextLevel && (
                    <button
                      type="button"
                      onClick={() => onEscalateCase(item.id, nextLevel)}
                      className="min-h-[46px] px-3 rounded-xl bg-[#FF9933]/15 border border-[#FF9933]/45 hover:bg-[#FF9933]/25 text-[#9A3412] dark:text-amber-300 font-bold text-sm flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {ct.escalateButton} ({ct.levelBadge(nextLevel)})
                      </span>
                    </button>
                  )}
                </div>

                {/* Secondary Remove Row */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onDeleteCase(item.id)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 rounded-lg text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{ct.deleteCase}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
