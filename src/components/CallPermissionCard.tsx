import { useState } from 'react';
import { ArrowLeft, Check, Phone, ShieldCheck, Users } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { LanguageCode, ParsedPlan } from '../types.ts';
import { TrustBadge } from './TrustBadge.tsx';

interface CallPermissionCardProps {
  plan: ParsedPlan;
  language: LanguageCode;
  familyMemberName: string | null;
  initiallyNumberConfirmed: boolean;
  initiallyTrustChecked: boolean;
  onAllowCall: () => void;
  onBackToPlan: () => void;
}

export function CallPermissionCard({
  plan,
  language,
  familyMemberName,
  initiallyNumberConfirmed,
  initiallyTrustChecked,
  onAllowCall,
  onBackToPlan,
}: CallPermissionCardProps) {
  const t = TRANSLATIONS[language];
  const needsNumberCheck =
    plan.trustStatus === 'provided' || plan.trustStatus === 'search';
  const needsTrustTick = plan.trustStatus === 'search';

  const [numberConfirmed, setNumberConfirmed] = useState(
    !needsNumberCheck || initiallyNumberConfirmed
  );
  const [trustChecked, setTrustChecked] = useState(
    !needsTrustTick || initiallyTrustChecked
  );
  const [showCheckReminder, setShowCheckReminder] = useState(false);

  const handleAllow = () => {
    if (!numberConfirmed || !trustChecked) {
      setShowCheckReminder(true);
      return;
    }
    setShowCheckReminder(false);
    onAllowCall();
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <button
          type="button"
          onClick={onBackToPlan}
          className="inline-flex items-center gap-1.5 min-h-[44px] text-base font-semibold text-[#3F51B5] dark:text-indigo-300 hover:underline"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.callPermission.backButton}</span>
        </button>

        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
              {t.callPermission.title}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400 mt-0.5">
              {t.callPermission.subtitle}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {plan.organizationName}
            </p>
            <TrustBadge status={plan.trustStatus} labels={t.plan.trustBadges} />
          </div>
          <p className="text-2xl font-bold tracking-wider tabular-nums text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Phone className="w-5 h-5 text-[#3F51B5] dark:text-indigo-300 shrink-0" aria-hidden="true" />
            <span>{plan.phoneNumber}</span>
          </p>
          {familyMemberName && (
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] dark:text-amber-300">
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.home.onBehalfOf(familyMemberName)}</span>
            </p>
          )}
        </div>

        {(needsNumberCheck || needsTrustTick) && (
          <div className="rounded-xl bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            {needsNumberCheck && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.plan.confirmNumberTitle}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNumberConfirmed(true);
                    setShowCheckReminder(false);
                  }}
                  className={`min-h-[44px] px-3.5 rounded-xl font-semibold text-sm inline-flex items-center gap-1.5 shrink-0 ${
                    numberConfirmed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#3F51B5] text-white'
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {numberConfirmed ? t.plan.numberConfirmed : t.plan.yesCorrect}
                  </span>
                </button>
              </div>
            )}

            {needsTrustTick && (
              <label className="min-h-[44px] pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={trustChecked}
                  onChange={(e) => {
                    setTrustChecked(e.target.checked);
                    if (e.target.checked) setShowCheckReminder(false);
                  }}
                  className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-[#3F51B5] focus:ring-[#3F51B5]"
                />
                <span className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.plan.trustSearchCheckbox}
                </span>
              </label>
            )}

            {showCheckReminder && (
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                {t.callPermission.confirmCheckReminder}
              </p>
            )}
          </div>
        )}

        <ul className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
          <li className="py-3 text-[18px] leading-snug text-slate-800 dark:text-slate-200">
            {t.callPermission.aiNotice}
          </li>
          <li className="py-3 text-[18px] leading-snug text-slate-800 dark:text-slate-200">
            {t.callPermission.verifyNotice}
          </li>
        </ul>

        <div className="grid grid-cols-1 gap-3 pt-1">
          <button
            type="button"
            onClick={handleAllow}
            className="w-full min-h-[52px] px-4 rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] transition-colors"
          >
            {t.callPermission.allowButton}
          </button>
          <button
            type="button"
            onClick={onBackToPlan}
            className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-base transition-colors"
          >
            {t.callPermission.backButton}
          </button>
        </div>
      </div>
    </div>
  );
}
