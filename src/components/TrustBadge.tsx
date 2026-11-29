import { CheckCircle2, AlertTriangle, Edit3 } from 'lucide-react';
import type { TrustStatus } from '../types.ts';

interface TrustBadgeProps {
  status: TrustStatus;
  labels: {
    verified: string;
    provided: string;
    search: string;
  };
}

export function TrustBadge({ status, labels }: TrustBadgeProps) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>{labels.verified}</span>
      </span>
    );
  }

  if (status === 'provided') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-xs font-semibold">
        <Edit3 className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
        <span>{labels.provided}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-orange-900 dark:text-orange-300 border border-orange-300 dark:border-orange-800 text-xs font-semibold">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
      <span>{labels.search}</span>
    </span>
  );
}
