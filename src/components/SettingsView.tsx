import { useState, type FormEvent } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Database,
  Gauge,
  GraduationCap,
  LogOut,
  Mail,
  Mic,
  Moon,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  User,
  Users,
  Volume2,
} from 'lucide-react';
import { useSpeech } from '../hooks/useSpeech.ts';
import { AUTH_THEME_TRANSLATIONS } from '../i18n/authThemeTranslations.ts';
import { CALL_TRANSLATIONS } from '../i18n/callTranslations.ts';
import { DEMO_SETTINGS_TRANSLATIONS } from '../i18n/demoSettingsTranslations.ts';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations.ts';
import type {
  AppSettings,
  LanguageCode,
  PlaybackSpeed,
  ThemeMode,
} from '../types.ts';

const SPEED_OPTIONS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];

interface SettingsViewProps {
  settings: AppSettings;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onUpdateFamilyMode: (enabled: boolean, memberName: string) => void;
  onToggleScholarshipReleased: (released: boolean) => void;
  onTogglePlayHelplineYourself: (enabled: boolean) => void;
  onChangePlaybackSpeed: (speed: PlaybackSpeed) => void;
  onToggleAutoReadAloud: (enabled: boolean) => void;
  onLoadSampleDemoCases: () => void;
  onResetDemoCases: () => void;
  onOpenDirectory: () => void;
  onSignOut: () => void;
  onDeleteAllData: () => void;
}

export function SettingsView({
  settings,
  onChangeLanguage,
  onChangeThemeMode,
  onUpdateFamilyMode,
  onToggleScholarshipReleased,
  onTogglePlayHelplineYourself,
  onChangePlaybackSpeed,
  onToggleAutoReadAloud,
  onLoadSampleDemoCases,
  onResetDemoCases,
  onOpenDirectory,
  onSignOut,
  onDeleteAllData,
}: SettingsViewProps) {
  const t = TRANSLATIONS[settings.language];
  const ct = CALL_TRANSLATIONS[settings.language].settingsToggles;
  const dt = DEMO_SETTINGS_TRANSLATIONS[settings.language];
  const att = AUTH_THEME_TRANSLATIONS[settings.language];

  const { speak } = useSpeech(settings.language);

  const [familyDraft, setFamilyDraft] = useState(settings.familyMemberName);
  const [showResetDemoConfirm, setShowResetDemoConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [demoNotice, setDemoNotice] = useState<'loaded' | 'reset' | null>(null);

  const fullName =
    [settings.firstName, settings.lastName].filter(Boolean).join(' ').trim() ||
    settings.userName;

  const handleToggleFamily = () => {
    const nextEnabled = !settings.familyMode;
    onUpdateFamilyMode(nextEnabled, familyDraft.trim());
  };

  const handleSaveFamilyName = (e: FormEvent) => {
    e.preventDefault();
    onUpdateFamilyMode(settings.familyMode, familyDraft.trim());
  };

  const handleLanguagePick = (langCode: LanguageCode) => {
    onChangeLanguage(langCode);
    const greeting = AUTH_THEME_TRANSLATIONS[langCode].voiceGreeting;
    void speak(greeting, langCode, { rate: settings.defaultPlaybackSpeed });
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
        {t.settings.title}
      </h1>

      {/* Signed-in Account Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
              <User className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {att.accountSectionTitle}
              </p>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                {att.signedInAs(fullName || 'Guest')}
              </h2>
              {settings.mobileNumber && (
                <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums flex items-center gap-1.5 mt-1">
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{settings.mobileNumber}</span>
                </p>
              )}
              {settings.email && (
                <p className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 break-all">
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{settings.email}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full min-h-[46px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{att.signOutButton}</span>
        </button>
      </section>

      {/* Appearance: Light Mode / Dark Mode */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {att.appearanceTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {att.appearanceDesc}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5" role="group" aria-label={att.appearanceTitle}>
          <button
            type="button"
            onClick={() => onChangeThemeMode('light')}
            aria-pressed={settings.themeMode === 'light'}
            className={`min-h-[48px] px-3 rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
              settings.themeMode === 'light'
                ? 'bg-[#3F51B5] text-white border-[#3F51B5]'
                : 'bg-[#F7F8FC] dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{att.lightModeLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeThemeMode('dark')}
            aria-pressed={settings.themeMode === 'dark'}
            className={`min-h-[48px] px-3 rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
              settings.themeMode === 'dark'
                ? 'bg-[#3F51B5] text-white border-[#3F51B5]'
                : 'bg-[#F7F8FC] dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{att.darkModeLabel}</span>
          </button>
        </div>
      </section>

      {/* Language selector (all 10 Indian languages) */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.settings.languageTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.settings.languageSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {LANGUAGE_OPTIONS.map((option) => {
            const selected = option.code === settings.language;
            return (
              <button
                key={option.code}
                type="button"
                onClick={() => handleLanguagePick(option.code)}
                className={`min-h-[50px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                  selected
                    ? 'bg-[#3F51B5] text-white border-[#3F51B5] font-semibold'
                    : 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-[#3F51B5]/50'
                }`}
              >
                <span className="text-base">{option.nativeLabel}</span>
                {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Voice & playback speed controls */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
            <Gauge className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {dt.voiceAudioTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {dt.defaultSpeedLabel}
            </p>
          </div>
        </div>

        <div
          className="grid grid-cols-4 gap-2"
          role="group"
          aria-label={dt.defaultSpeedLabel}
        >
          {SPEED_OPTIONS.map((spd) => {
            const active = settings.defaultPlaybackSpeed === spd;
            return (
              <button
                key={spd}
                type="button"
                onClick={() => onChangePlaybackSpeed(spd)}
                aria-pressed={active}
                className={`min-h-[44px] rounded-xl text-sm font-bold tabular-nums transition-colors ${
                  active
                    ? 'bg-[#3F51B5] text-white shadow-xs'
                    : 'bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#3F51B5]/50'
                }`}
              >
                {spd}x
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF9933]/15 text-[#B45309] dark:text-amber-300 flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {dt.autoReadTitle}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {dt.autoReadDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.autoReadAloud}
            onClick={() => onToggleAutoReadAloud(!settings.autoReadAloud)}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5] ${
              settings.autoReadAloud ? 'bg-[#3F51B5]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform ${
                settings.autoReadAloud ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Family mode */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF9933]/15 text-[#B45309] dark:text-amber-300 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.settings.familyModeTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.settings.familyModeDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.familyMode}
            onClick={handleToggleFamily}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5] ${
              settings.familyMode ? 'bg-[#3F51B5]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform ${
                settings.familyMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {settings.familyMode && (
          <form onSubmit={handleSaveFamilyName} className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t.settings.familyMemberNameLabel}
            </label>
            <div className="flex items-stretch gap-2">
              <input
                type="text"
                value={familyDraft}
                onChange={(e) => {
                  setFamilyDraft(e.target.value);
                  onUpdateFamilyMode(true, e.target.value);
                }}
                placeholder={t.settings.familyMemberPlaceholder}
                className="flex-1 min-w-0 min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#3F51B5]"
              />
              <button
                type="submit"
                className="min-h-[48px] px-4 rounded-xl bg-[#3F51B5] text-white font-semibold text-base shrink-0"
              >
                {t.settings.saveButton}
              </button>
            </div>
            {settings.familyMemberName.trim() && (
              <p className="text-sm font-medium text-[#9A3412] dark:text-amber-300">
                {t.settings.familySavedNote(settings.familyMemberName.trim())}
              </p>
            )}
          </form>
        )}
      </section>

      {/* Scholarship funds released & Play the helpline yourself toggles */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {ct.scholarshipFundsReleasedTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {ct.scholarshipFundsReleasedDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.scholarshipFundsReleased}
            onClick={() =>
              onToggleScholarshipReleased(!settings.scholarshipFundsReleased)
            }
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5] ${
              settings.scholarshipFundsReleased ? 'bg-[#3F51B5]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform ${
                settings.scholarshipFundsReleased ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF9933]/15 text-[#B45309] dark:text-amber-300 flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {ct.playHelplineYourselfTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {ct.playHelplineYourselfDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.playHelplineYourself}
            onClick={() =>
              onTogglePlayHelplineYourself(!settings.playHelplineYourself)
            }
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5] ${
              settings.playHelplineYourself ? 'bg-[#3F51B5]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform ${
                settings.playHelplineYourself ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Demo data controls & privacy assurance */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3.5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {dt.demoDataTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{dt.demoDataDesc}</p>
          </div>
        </div>

        <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3 py-2 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{dt.privacyRuleBadge}</span>
        </p>

        <button
          type="button"
          onClick={() => {
            onLoadSampleDemoCases();
            setShowResetDemoConfirm(false);
            setDemoNotice('loaded');
          }}
          className="w-full min-h-[48px] px-4 rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
        >
          <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{dt.loadSampleCasesButton}</span>
        </button>

        {!showResetDemoConfirm ? (
          <button
            type="button"
            onClick={() => {
              setShowResetDemoConfirm(true);
              setDemoNotice(null);
            }}
            className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{dt.resetDemoDataButton}</span>
          </button>
        ) : (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 space-y-3">
            <p className="text-base font-bold text-slate-900 dark:text-slate-100">
              {dt.resetConfirmTitle}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {dt.resetConfirmMessage}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetDemoConfirm(false)}
                className="min-h-[48px] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-base"
              >
                {t.settings.cancelButton}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoCases();
                  setShowResetDemoConfirm(false);
                  setDemoNotice('reset');
                }}
                className="min-h-[48px] rounded-xl bg-[#FF9933] hover:bg-[#e68622] text-slate-950 font-bold text-base"
              >
                {dt.confirmResetButton}
              </button>
            </div>
          </div>
        )}

        {demoNotice && (
          <p className="text-sm font-semibold text-[#3F51B5] dark:text-indigo-300 bg-[#3F51B5]/10 dark:bg-indigo-500/20 rounded-xl px-3 py-2 text-center">
            {demoNotice === 'loaded'
              ? dt.sampleCasesLoadedNote
              : dt.demoCasesResetNote}
          </p>
        )}
      </section>

      {/* Verified directory */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <button
          type="button"
          onClick={onOpenDirectory}
          className="w-full min-h-[52px] flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.settings.verifiedDirectoryTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.settings.verifiedDirectoryDesc}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
        </button>
      </section>

      {/* Delete all data */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.settings.deleteAllTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.settings.deleteAllDesc}
          </p>
        </div>

        {!showDeleteConfirm ? (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full min-h-[50px] px-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/60 text-red-800 dark:text-red-300 font-semibold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{t.settings.deleteAllButton}</span>
          </button>
        ) : (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-4 space-y-3">
            <p className="text-base font-bold text-red-900 dark:text-red-200">
              {t.settings.deleteConfirmTitle}
            </p>
            <p className="text-sm text-red-800 dark:text-red-300">
              {t.settings.deleteConfirmMessage}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="min-h-[48px] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-base"
              >
                {t.settings.cancelButton}
              </button>
              <button
                type="button"
                onClick={onDeleteAllData}
                className="min-h-[48px] rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-base"
              >
                {t.settings.confirmDeleteButton}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
