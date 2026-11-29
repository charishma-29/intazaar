import { VERIFIED_DIRECTORY } from '../data/verifiedDirectory.ts';
import { CALL_TRANSLATIONS } from '../i18n/callTranslations.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import { CALL_FALLBACKS } from '../server/callFallbacks.ts';
import type { CaseItem, LanguageCode } from '../types.ts';
import { computeFollowUpIsoDate, resolveEscalationTarget } from './escalation.ts';

export function buildSampleDemoCases(
  language: LanguageCode,
  onBehalfOf: string | null
): CaseItem[] {
  const t = TRANSLATIONS[language];
  const ct = CALL_TRANSLATIONS[language];
  const fb = CALL_FALLBACKS[language];
  const now = Date.now();

  const bankDir = VERIFIED_DIRECTORY.find((e) => e.id === 'bnb-care');
  const scholarshipDir = VERIFIED_DIRECTORY.find((e) => e.id === 'state-scholarship');
  const gasDir = VERIFIED_DIRECTORY.find((e) => e.id === 'sunrise-gas');

  const dthTarget = resolveEscalationTarget({
    scenarioId: 'dth',
    level: 2,
    currentOrgName: 'DTH Service Helpline',
    currentPhoneNumber: '1800-000-5123',
    currentTrustStatus: 'search',
  });

  return [
    {
      id: `demo-bank-${now}`,
      createdAt: new Date(now - 3600 * 1000).toISOString(),
      scenarioId: 'bank',
      problemText: t.home.exampleChips[0],
      summary: fb.answerFacts('bank', 'BNB-48213'),
      organizationName: bankDir?.name ?? 'Bharat National Bank Customer Care',
      phoneNumber: bankDir?.number ?? '1800-000-1122',
      trustStatus: 'verified',
      amount: '₹5,000',
      onBehalfOf,
      ticket: 'BNB-48213',
      status: 'awaiting_resolution',
      followUpDays: 5,
      followUpDate: computeFollowUpIsoDate(5),
      durationSeconds: 74,
      escalationLevel: 1,
      scholarshipNotReleased: false,
    },
    {
      id: `demo-scholarship-${now + 1}`,
      createdAt: new Date(now - 7200 * 1000).toISOString(),
      scenarioId: 'scholarship',
      problemText: t.home.exampleChips[1],
      summary: ct.scholarshipCheck.notReleasedMessage,
      organizationName: scholarshipDir?.name ?? 'State Scholarship Grievance Helpline',
      phoneNumber: scholarshipDir?.number ?? '1800-000-3344',
      trustStatus: 'verified',
      amount: null,
      onBehalfOf,
      ticket: null,
      status: 'follow_up_due',
      followUpDays: 7,
      followUpDate: computeFollowUpIsoDate(7),
      escalationLevel: 1,
      scholarshipNotReleased: true,
    },
    {
      id: `demo-dth-${now + 2}`,
      createdAt: new Date(now - 10800 * 1000).toISOString(),
      scenarioId: 'dth',
      problemText: t.home.exampleChips[2],
      summary: fb.answerFacts('dth', 'SVC-30456'),
      organizationName: dthTarget.organizationName,
      phoneNumber: dthTarget.phoneNumber,
      trustStatus: dthTarget.trustStatus,
      amount: null,
      onBehalfOf: null,
      ticket: 'SVC-30456',
      status: 'follow_up_due',
      followUpDays: 1,
      followUpDate: new Date().toISOString().slice(0, 10),
      durationSeconds: 52,
      escalationLevel: 2,
      scholarshipNotReleased: false,
    },
    {
      id: `demo-general-${now + 3}`,
      createdAt: new Date(now - 14400 * 1000).toISOString(),
      scenarioId: 'general',
      problemText: t.home.exampleChips[3],
      summary: fb.answerFacts('general', 'GEN-55001'),
      organizationName: gasDir?.name ?? 'Sunrise Gas Agency (demo)',
      phoneNumber: gasDir?.number ?? '1800-000-9001',
      trustStatus: 'verified',
      amount: null,
      onBehalfOf: null,
      ticket: 'GEN-55001',
      status: 'resolved',
      followUpDays: 2,
      followUpDate: computeFollowUpIsoDate(2),
      durationSeconds: 48,
      escalationLevel: 1,
      scholarshipNotReleased: false,
    },
  ];
}
