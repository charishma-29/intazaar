import type {
  AppSettings,
  CaseItem,
  CaseStatus,
  EscalationStep,
  LanguageCode,
  PlaybackSpeed,
  ScenarioId,
} from '../types.ts';

const SETTINGS_KEY = 'intazaar_settings_v1';
const CASES_KEY = 'intazaar_cases_v1';

const VALID_LANG_CODES: LanguageCode[] = [
  'en-IN',
  'hi-IN',
  'ta-IN',
  'te-IN',
  'bn-IN',
  'mr-IN',
  'gu-IN',
  'kn-IN',
  'ml-IN',
  'pa-IN',
];

const VALID_SPEEDS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];

export const DEFAULT_SETTINGS: AppSettings = {
  onboardingComplete: false,
  userName: '',
  firstName: '',
  lastName: '',
  mobileNumber: '',
  email: '',
  language: 'en-IN',
  themeMode: 'light',
  familyMode: false,
  familyMemberName: '',
  scholarshipFundsReleased: true,
  playHelplineYourself: false,
  defaultPlaybackSpeed: 1,
  autoReadAloud: true,
};

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const language = VALID_LANG_CODES.includes(parsed.language as LanguageCode)
      ? (parsed.language as LanguageCode)
      : 'en-IN';
    const defaultPlaybackSpeed = VALID_SPEEDS.includes(
      parsed.defaultPlaybackSpeed as PlaybackSpeed
    )
      ? (parsed.defaultPlaybackSpeed as PlaybackSpeed)
      : 1;
    const firstName =
      typeof parsed.firstName === 'string' && parsed.firstName.trim()
        ? parsed.firstName
        : typeof parsed.userName === 'string'
          ? parsed.userName
          : '';
    return {
      onboardingComplete: Boolean(parsed.onboardingComplete),
      userName:
        typeof parsed.userName === 'string' && parsed.userName.trim()
          ? parsed.userName
          : firstName,
      firstName,
      lastName: typeof parsed.lastName === 'string' ? parsed.lastName : '',
      mobileNumber:
        typeof parsed.mobileNumber === 'string' ? parsed.mobileNumber : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      language,
      themeMode: parsed.themeMode === 'dark' ? 'dark' : 'light',
      familyMode: Boolean(parsed.familyMode),
      familyMemberName:
        typeof parsed.familyMemberName === 'string' ? parsed.familyMemberName : '',
      scholarshipFundsReleased:
        typeof parsed.scholarshipFundsReleased === 'boolean'
          ? parsed.scholarshipFundsReleased
          : true,
      playHelplineYourself: Boolean(parsed.playHelplineYourself),
      defaultPlaybackSpeed,
      autoReadAloud:
        typeof parsed.autoReadAloud === 'boolean' ? parsed.autoReadAloud : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeScenarioId(raw: unknown): ScenarioId {
  if (raw === 'bank' || raw === 'scholarship' || raw === 'dth' || raw === 'general') {
    return raw;
  }
  return 'general';
}

function normalizeStatus(raw: unknown): CaseStatus {
  if (raw === 'resolved' || raw === 'follow_up_due' || raw === 'awaiting_resolution') {
    return raw;
  }
  return 'awaiting_resolution';
}

function normalizeEscalation(raw: unknown): EscalationStep {
  if (raw === 2 || raw === 3) return raw;
  return 1;
}

function defaultFollowUpIso(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + Math.max(1, days));
  return dt.toISOString().slice(0, 10);
}

export function loadCases(): CaseItem[] {
  try {
    const raw = window.localStorage.getItem(CASES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((entry: Partial<CaseItem>): CaseItem => {
      const scenarioId = normalizeScenarioId(entry.scenarioId);
      const followUpDays =
        typeof entry.followUpDays === 'number' && entry.followUpDays > 0
          ? entry.followUpDays
          : scenarioId === 'bank'
            ? 5
            : scenarioId === 'scholarship'
              ? 4
              : scenarioId === 'dth'
                ? 1
                : 2;
      return {
        id: typeof entry.id === 'string' ? entry.id : `${Date.now()}`,
        createdAt:
          typeof entry.createdAt === 'string'
            ? entry.createdAt
            : new Date().toISOString(),
        scenarioId,
        problemText: typeof entry.problemText === 'string' ? entry.problemText : '',
        summary: typeof entry.summary === 'string' ? entry.summary : '',
        organizationName:
          typeof entry.organizationName === 'string'
            ? entry.organizationName
            : 'Helpline',
        phoneNumber:
          typeof entry.phoneNumber === 'string' ? entry.phoneNumber : '',
        trustStatus:
          entry.trustStatus === 'verified' ||
          entry.trustStatus === 'provided' ||
          entry.trustStatus === 'search'
            ? entry.trustStatus
            : 'verified',
        amount: typeof entry.amount === 'string' ? entry.amount : null,
        onBehalfOf: typeof entry.onBehalfOf === 'string' ? entry.onBehalfOf : null,
        ticket: typeof entry.ticket === 'string' ? entry.ticket : null,
        status: normalizeStatus(entry.status),
        followUpDays,
        followUpDate:
          typeof entry.followUpDate === 'string' && entry.followUpDate.trim()
            ? entry.followUpDate
            : defaultFollowUpIso(followUpDays),
        durationSeconds:
          typeof entry.durationSeconds === 'number' ? entry.durationSeconds : undefined,
        escalationLevel: normalizeEscalation(entry.escalationLevel),
        scholarshipNotReleased: Boolean(entry.scholarshipNotReleased),
      };
    });
  } catch {
    return [];
  }
}

export function saveCases(cases: CaseItem[]): void {
  try {
    window.localStorage.setItem(CASES_KEY, JSON.stringify(cases));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedCasesOnly(): void {
  try {
    window.localStorage.removeItem(CASES_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function clearAllAppData(): void {
  try {
    window.localStorage.removeItem(SETTINGS_KEY);
    window.localStorage.removeItem(CASES_KEY);
  } catch {
    // Ignore storage errors
  }
}
