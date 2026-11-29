import { VERIFIED_DIRECTORY } from '../data/verifiedDirectory.ts';
import type {
  CaseItem,
  EscalationStep,
  LanguageCode,
  ParsedPlan,
  ScenarioId,
  TrustStatus,
} from '../types.ts';

export function getFollowUpDaysForScenario(
  scenarioId: ScenarioId,
  scholarshipNotReleased = false
): number {
  if (scenarioId === 'bank') return 5;
  if (scenarioId === 'scholarship') return scholarshipNotReleased ? 7 : 4;
  if (scenarioId === 'dth') return 1;
  return 2;
}

export function computeFollowUpIsoDate(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + Math.max(1, days));
  return dt.toISOString().slice(0, 10);
}

export function formatLocalizedDate(isoDate: string, language: LanguageCode): string {
  try {
    const dt = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(dt.getTime())) return isoDate;
    return dt.toLocaleDateString(language, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function formatDurationMmSs(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function resolveEscalationTarget(params: {
  scenarioId: ScenarioId;
  level: EscalationStep;
  currentOrgName: string;
  currentPhoneNumber: string;
  currentTrustStatus: TrustStatus;
}): {
  organizationName: string;
  phoneNumber: string;
  trustStatus: TrustStatus;
  sourceUrl?: string;
  lastVerified?: string;
} {
  const {
    scenarioId,
    level,
    currentOrgName,
    currentPhoneNumber,
    currentTrustStatus,
  } = params;

  if (scenarioId === 'bank') {
    if (level === 1) {
      const entry = VERIFIED_DIRECTORY.find((e) => e.id === 'bnb-care');
      if (entry) {
        return {
          organizationName: entry.name,
          phoneNumber: entry.number,
          trustStatus: 'verified',
          sourceUrl: entry.sourceUrl,
          lastVerified: entry.lastVerified,
        };
      }
    }
    if (level === 2) {
      const entry = VERIFIED_DIRECTORY.find((e) => e.id === 'bnb-nodal');
      if (entry) {
        return {
          organizationName: entry.name,
          phoneNumber: entry.number,
          trustStatus: 'verified',
          sourceUrl: entry.sourceUrl,
          lastVerified: entry.lastVerified,
        };
      }
    }
    if (level === 3) {
      const entry = VERIFIED_DIRECTORY.find((e) => e.id === 'banking-ombudsman');
      if (entry) {
        return {
          organizationName: entry.name,
          phoneNumber: entry.number,
          trustStatus: 'verified',
          sourceUrl: entry.sourceUrl,
          lastVerified: entry.lastVerified,
        };
      }
    }
  }

  if (scenarioId === 'scholarship') {
    if (level === 1) {
      const entry = VERIFIED_DIRECTORY.find((e) => e.id === 'state-scholarship');
      if (entry) {
        return {
          organizationName: entry.name,
          phoneNumber: entry.number,
          trustStatus: 'verified',
          sourceUrl: entry.sourceUrl,
          lastVerified: entry.lastVerified,
        };
      }
    }
    if (level === 2) {
      const entry = VERIFIED_DIRECTORY.find((e) => e.id === 'higher-education-cell');
      if (entry) {
        return {
          organizationName: entry.name,
          phoneNumber: entry.number,
          trustStatus: 'verified',
          sourceUrl: entry.sourceUrl,
          lastVerified: entry.lastVerified,
        };
      }
    }
    if (level === 3) {
      const entry = VERIFIED_DIRECTORY.find((e) => e.id === 'national-grievance');
      if (entry) {
        return {
          organizationName: entry.name,
          phoneNumber: entry.number,
          trustStatus: 'verified',
          sourceUrl: entry.sourceUrl,
          lastVerified: entry.lastVerified,
        };
      }
    }
  }

  if (level === 2) {
    const cleanBase = currentOrgName.replace(/\s*(Nodal Officer|Grievance Desk)$/i, '');
    return {
      organizationName: `${cleanBase} — Nodal Desk`,
      phoneNumber: currentPhoneNumber,
      trustStatus: currentTrustStatus,
    };
  }

  if (level === 3) {
    return {
      organizationName:
        scenarioId === 'dth'
          ? 'Consumer & Telecom Ombudsman Helpline (demo)'
          : 'National Consumer Grievance Helpline (demo)',
      phoneNumber: scenarioId === 'dth' ? '1800-000-5993' : '1800-000-4993',
      trustStatus: 'verified',
      sourceUrl: 'consumergrievance.example/helpline',
      lastVerified: '2026-11-01',
    };
  }

  return {
    organizationName: currentOrgName,
    phoneNumber: currentPhoneNumber,
    trustStatus: currentTrustStatus,
  };
}

export function buildFollowUpPlanFromCase(
  item: CaseItem,
  targetLevel: EscalationStep = item.escalationLevel
): ParsedPlan {
  const target = resolveEscalationTarget({
    scenarioId: item.scenarioId,
    level: targetLevel,
    currentOrgName: item.organizationName,
    currentPhoneNumber: item.phoneNumber,
    currentTrustStatus: item.trustStatus,
  });

  return {
    scenarioId: item.scenarioId,
    problemText: item.problemText,
    organizationName: target.organizationName,
    phoneNumber: target.phoneNumber,
    trustStatus: target.trustStatus,
    amount: item.amount,
    sourceUrl: target.sourceUrl,
    lastVerified: target.lastVerified,
    escalationLevel: targetLevel,
    summary: item.summary,
    linkedCaseId: item.id,
  };
}

export function isCaseFollowUpDue(item: CaseItem): boolean {
  if (item.status === 'resolved') return false;
  if (item.status === 'follow_up_due' || item.scholarshipNotReleased) return true;
  const todayIso = new Date().toISOString().slice(0, 10);
  return item.followUpDate <= todayIso;
}
