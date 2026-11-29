import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Volume2,
} from 'lucide-react';
import { useSpeech } from '../hooks/useSpeech.ts';
import { AUTH_THEME_TRANSLATIONS } from '../i18n/authThemeTranslations.ts';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations.ts';
import type { LanguageCode } from '../types.ts';
import { validateEmailId, validateIndianMobile } from '../utils/validation.ts';

export interface LoginOnboardingResult {
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
}

interface OnboardingFlowProps {
  language: LanguageCode;
  initialFirstName?: string;
  initialLastName?: string;
  initialMobileNumber?: string;
  initialEmail?: string;
  onSelectLanguage: (lang: LanguageCode) => void;
  onComplete: (profile: LoginOnboardingResult) => void;
}

export function OnboardingFlow({
  language,
  initialFirstName = '',
  initialLastName = '',
  initialMobileNumber = '',
  initialEmail = '',
  onSelectLanguage,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [mobileInput, setMobileInput] = useState(initialMobileNumber);
  const [emailInput, setEmailInput] = useState(initialEmail);

  const [errors, setErrors] = useState<{
    firstName?: boolean;
    lastName?: boolean;
    mobile?: boolean;
    email?: boolean;
  }>({});

  const t = TRANSLATIONS[language];
  const att = AUTH_THEME_TRANSLATIONS[language];
  const { speak, stopSpeaking, isSpeaking } = useSpeech(language);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const mobileCheck = validateIndianMobile(mobileInput);
    const emailCheck = validateEmailId(emailInput);

    const nextErrors: typeof errors = {};
    if (!cleanFirst) nextErrors.firstName = true;
    if (!cleanLast) nextErrors.lastName = true;
    if (!mobileCheck.valid) nextErrors.mobile = true;
    if (!emailCheck.valid) nextErrors.email = true;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setFirstName(cleanFirst);
    setLastName(cleanLast);
    setMobileInput(mobileCheck.digits10);
    setEmailInput(emailCheck.normalized);
    setStep(2);
  };

  const handleLanguagePick = (langCode: LanguageCode) => {
    onSelectLanguage(langCode);
    const greeting = AUTH_THEME_TRANSLATIONS[langCode].voiceGreeting;
    void speak(greeting, langCode, { rate: 1 });
  };

  const handleContinueFromLanguage = () => {
    stopSpeaking();
    setStep(3);
  };

  const handleFinish = () => {
    stopSpeaking();
    const mobileCheck = validateIndianMobile(mobileInput);
    const emailCheck = validateEmailId(emailInput);
    onComplete({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      mobileNumber: mobileCheck.valid ? mobileCheck.normalized : mobileInput.trim(),
      email: emailCheck.valid ? emailCheck.normalized : emailInput.trim(),
    });
  };

  return (
    <div className="flex-1 flex flex-col px-4 py-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3F51B5] dark:text-indigo-400 tracking-tight">
            {t.appName}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.tagline}</p>
        </div>
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {t.onboarding.stepOf(step, 3)}
        </span>
      </div>

      {step === 1 && (
        <form
          onSubmit={handleLoginSubmit}
          noValidate
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex-1 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
                <User className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                  {att.loginTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  {att.loginSubtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {att.firstNameLabel}
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (errors.firstName) {
                      setErrors((prev) => ({ ...prev, firstName: false }));
                    }
                  }}
                  placeholder={att.firstNamePlaceholder}
                  autoComplete="given-name"
                  className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-950 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                    errors.firstName
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-slate-300 dark:border-slate-700 focus:border-[#3F51B5] focus:ring-[#3F51B5]/20'
                  }`}
                />
                {errors.firstName && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                    {att.errFirstName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {att.lastNameLabel}
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    if (errors.lastName) {
                      setErrors((prev) => ({ ...prev, lastName: false }));
                    }
                  }}
                  placeholder={att.lastNamePlaceholder}
                  autoComplete="family-name"
                  className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-950 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                    errors.lastName
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-slate-300 dark:border-slate-700 focus:border-[#3F51B5] focus:ring-[#3F51B5]/20'
                  }`}
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                    {att.errLastName}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {att.mobileLabel}
              </label>
              <div
                className={`flex items-center rounded-xl border bg-white dark:bg-slate-950 overflow-hidden focus-within:ring-2 ${
                  errors.mobile
                    ? 'border-red-500 focus-within:border-red-500 focus-within:ring-red-500/20'
                    : 'border-slate-300 dark:border-slate-700 focus-within:border-[#3F51B5] focus-within:ring-[#3F51B5]/20'
                }`}
              >
                <span className="px-3 min-h-[48px] bg-slate-100 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-base inline-flex items-center gap-1 tabular-nums shrink-0">
                  <Phone className="w-4 h-4 text-[#3F51B5] dark:text-indigo-300" aria-hidden="true" />
                  <span>+91</span>
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={mobileInput}
                  onChange={(e) => {
                    setMobileInput(e.target.value);
                    if (errors.mobile) {
                      setErrors((prev) => ({ ...prev, mobile: false }));
                    }
                  }}
                  placeholder={att.mobilePlaceholder}
                  autoComplete="tel-national"
                  className="flex-1 min-w-0 min-h-[48px] px-3.5 py-2.5 bg-transparent text-base tabular-nums text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                />
              </div>
              {errors.mobile && (
                <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  {att.errMobileInvalid}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {att.emailLabel}
              </label>
              <div
                className={`flex items-center rounded-xl border bg-white dark:bg-slate-950 overflow-hidden focus-within:ring-2 ${
                  errors.email
                    ? 'border-red-500 focus-within:border-red-500 focus-within:ring-red-500/20'
                    : 'border-slate-300 dark:border-slate-700 focus-within:border-[#3F51B5] focus-within:ring-[#3F51B5]/20'
                }`}
              >
                <span className="pl-3.5 text-slate-400 dark:text-slate-500 shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </span>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: false }));
                    }
                  }}
                  placeholder={att.emailPlaceholder}
                  autoComplete="email"
                  className="flex-1 min-w-0 min-h-[48px] px-3 py-2.5 bg-transparent text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  {att.errEmailInvalid}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[52px] rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5]"
          >
            {att.continueLoginButton}
          </button>
        </form>
      )}

      {step === 2 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex-1 flex flex-col justify-between gap-5">
          <div>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setStep(1);
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-base font-medium text-[#3F51B5] dark:text-indigo-300 hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.onboarding.backButton}</span>
            </button>

            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                {t.onboarding.chooseLanguageTitle}
              </h2>
              {isSpeaking && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF9933]/15 text-[#B45309] dark:text-amber-300 text-xs font-semibold">
                  <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.plan.speaking}</span>
                </span>
              )}
            </div>
            <p className="text-base text-slate-600 dark:text-slate-400 mb-4">
              {t.onboarding.chooseLanguageSubtitle}
            </p>

            <div className="grid grid-cols-2 gap-3">
              {LANGUAGE_OPTIONS.map((option) => {
                const selected = option.code === language;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => handleLanguagePick(option.code)}
                    className={`min-h-[56px] px-3 py-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5] ${
                      selected
                        ? 'bg-[#3F51B5] text-white border-[#3F51B5] font-semibold'
                        : 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-[#3F51B5]/50'
                    }`}
                  >
                    <span className="text-[18px] leading-snug">{option.nativeLabel}</span>
                    {selected && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleContinueFromLanguage}
            className="w-full min-h-[52px] rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5]"
          >
            {t.onboarding.continueButton}
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex-1 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-base font-medium text-[#3F51B5] dark:text-indigo-300 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.onboarding.backButton}</span>
            </button>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                  {t.onboarding.consentTitle}
                </h2>
                <p className="text-base text-slate-600 dark:text-slate-400 mt-0.5">
                  {t.onboarding.consentSubtitle}
                </p>
              </div>
            </div>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
              {t.onboarding.consentPoints.map((point, index) => (
                <li key={index} className="py-3.5 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#FF9933]/15 text-[#B45309] dark:text-amber-300 font-bold text-sm flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="text-[18px] leading-snug text-slate-800 dark:text-slate-200">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={handleFinish}
            className="w-full min-h-[52px] rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5]"
          >
            {t.onboarding.iAgreeButton}
          </button>
        </div>
      )}
    </div>
  );
}
