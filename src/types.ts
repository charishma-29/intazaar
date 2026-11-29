export type LanguageCode =
  | 'en-IN'
  | 'hi-IN'
  | 'ta-IN'
  | 'te-IN'
  | 'bn-IN'
  | 'mr-IN'
  | 'gu-IN'
  | 'kn-IN'
  | 'ml-IN'
  | 'pa-IN';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishName: string;
}

export type OrganizationType = 'bank' | 'scholarship' | 'general';

export type TrustStatus = 'verified' | 'provided' | 'search';

export type ScenarioId = 'bank' | 'scholarship' | 'dth' | 'general';

export type EscalationStep = 1 | 2 | 3;

export type CaseStatus = 'awaiting_resolution' | 'follow_up_due' | 'resolved';

export interface DirectoryEntry {
  id: string;
  name: string;
  number: string;
  type: OrganizationType;
  trustLabel: 'Verified';
  sourceUrl: string;
  lastVerified: string;
  escalationLevel?: 2 | 3;
}

export interface ParsedPlan {
  scenarioId: ScenarioId;
  problemText: string;
  organizationName: string;
  phoneNumber: string;
  trustStatus: TrustStatus;
  amount: string | null;
  sourceUrl?: string;
  lastVerified?: string;
  escalationLevel?: 1 | 2 | 3;
  summary: string;
  isSummaryLoading?: boolean;
  linkedCaseId?: string;
}

export interface CaseItem {
  id: string;
  createdAt: string;
  scenarioId: ScenarioId;
  problemText: string;
  summary: string;
  organizationName: string;
  phoneNumber: string;
  trustStatus: TrustStatus;
  amount: string | null;
  onBehalfOf: string | null;
  ticket: string | null;
  status: CaseStatus;
  followUpDays: number;
  followUpDate: string;
  durationSeconds?: number;
  escalationLevel: EscalationStep;
  scholarshipNotReleased?: boolean;
}

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;
export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  onboardingComplete: boolean;
  userName: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  language: LanguageCode;
  themeMode: ThemeMode;
  familyMode: boolean;
  familyMemberName: string;
  scholarshipFundsReleased: boolean;
  playHelplineYourself: boolean;
  defaultPlaybackSpeed: PlaybackSpeed;
  autoReadAloud: boolean;
}

export type TabId = 'home' | 'cases' | 'settings';
