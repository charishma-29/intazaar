import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileSearch, Loader2 } from 'lucide-react';
import { AUTH_THEME_TRANSLATIONS } from '../i18n/authThemeTranslations.ts';
import { CALL_TRANSLATIONS } from '../i18n/callTranslations.ts';
import type { LanguageCode, ParsedPlan } from '../types.ts';

interface ScholarshipInvestigatingCardProps {
  plan: ParsedPlan;
  language: LanguageCode;
  scholarshipFundsReleased: boolean;
  callStartFailed?: boolean;
  onProceedToCall: () => void;
  onFundsNotReleased: () => void;
}

export function ScholarshipInvestigatingCard({
  plan,
  language,
  scholarshipFundsReleased,
  callStartFailed = false,
  onProceedToCall,
  onFundsNotReleased,
}: ScholarshipInvestigatingCardProps) {
  const ct = CALL_TRANSLATIONS[language].scholarshipCheck;
  const att = AUTH_THEME_TRANSLATIONS[language];
  const [phase, setPhase] = useState<'checking' | 'not_released'>('checking');
  const triggeredRef = useRef(false);
  const proceedRef = useRef(onProceedToCall);
  proceedRef.current = onProceedToCall;

  useEffect(() => {
    const timer = setTimeout(() => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      if (scholarshipFundsReleased) {
        proceedRef.current();
      } else {
        setPhase('not_released');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [scholarshipFundsReleased]);

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        {phase === 'checking' ? (
          <div className="text-center space-y-4 py-4">
            <div className="w-14 h-14 rounded-2xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center mx-auto">
              <Loader2
                className={`w-7 h-7 ${callStartFailed ? '' : 'animate-spin'}`}
                aria-hidden="true"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-[#3F51B5] dark:text-indigo-300">
                {ct.portalLabel}
              </p>
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                {ct.investigatingTitle}
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-400">
                {callStartFailed ? att.callStartError : ct.checkingStatus}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 text-left text-sm text-slate-700 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {plan.organizationName}
              </p>
              <p className="tabular-nums">{plan.phoneNumber}</p>
            </div>
            {callStartFailed && (
              <button
                type="button"
                onClick={onProceedToCall}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-base transition-colors"
              >
                {att.tryAgainButton}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5 py-2">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#FF9933]/15 text-[#B45309] dark:text-amber-300 flex items-center justify-center shrink-0">
                <FileSearch className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {ct.portalLabel}
                </p>
                <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {plan.organizationName}
                </h1>
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 flex items-start gap-3">
              <CheckCircle2
                className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-[18px] leading-relaxed font-medium text-slate-900 dark:text-slate-100">
                {ct.notReleasedMessage}
              </p>
            </div>

            <button
              type="button"
              onClick={onFundsNotReleased}
              className="w-full min-h-[52px] px-4 rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] transition-colors"
            >
              {ct.backToHome}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
