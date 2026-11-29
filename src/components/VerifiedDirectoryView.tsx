import { ArrowLeft, Phone } from 'lucide-react';
import { VERIFIED_DIRECTORY } from '../data/verifiedDirectory.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { LanguageCode, OrganizationType } from '../types.ts';
import { TrustBadge } from './TrustBadge.tsx';

interface VerifiedDirectoryViewProps {
  language: LanguageCode;
  onBack: () => void;
}

export function VerifiedDirectoryView({
  language,
  onBack,
}: VerifiedDirectoryViewProps) {
  const t = TRANSLATIONS[language];

  const getTypeLabel = (type: OrganizationType) => {
    if (type === 'bank') return t.directory.typeBank;
    if (type === 'scholarship') return t.directory.typeScholarship;
    return t.directory.typeGeneral;
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[48px] text-base font-semibold text-[#3F51B5] dark:text-indigo-300 hover:underline"
      >
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        <span>{t.directory.backButton}</span>
      </button>

      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          {t.directory.title}
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400">
          {t.directory.subtitle}
        </p>
      </div>

      <div className="space-y-3">
        {VERIFIED_DIRECTORY.map((entry) => (
          <div
            key={entry.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                  {entry.name}
                </h2>
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  <span>{getTypeLabel(entry.type)}</span>
                  {entry.escalationLevel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#3F51B5] dark:text-indigo-300">
                        {t.directory.escalationLevel(entry.escalationLevel)}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <TrustBadge status="verified" labels={t.plan.trustBadges} />
            </div>

            <p className="text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#3F51B5] dark:text-indigo-300 shrink-0" aria-hidden="true" />
              <span>{entry.number}</span>
            </p>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400 space-y-0.5">
              <p>
                {t.directory.sourceLabel}: {entry.sourceUrl}
              </p>
              <p className="tabular-nums">
                {t.directory.verifiedDateLabel}: {entry.lastVerified}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
