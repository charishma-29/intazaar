import { useState } from 'react';
import {
  Check,
  Edit2,
  Phone,
  Square,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LanguageCode, ParsedPlan } from '../types.ts';
import { CALL_TRANSLATIONS } from '../i18n/callTranslations.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import { TrustBadge } from './TrustBadge.tsx';
import { useSpeech } from '../hooks/useSpeech.ts';

interface PlanCardViewProps {
  plan: ParsedPlan;
  language: LanguageCode;
  familyMemberName: string | null;
  playHelplineYourself: boolean;
  onTogglePlayHelplineYourself: (enabled: boolean) => void;
  onUpdatePhoneNumber: (newNumber: string) => void;
  onConfirmStart: (numberConfirmed: boolean, trustChecked: boolean) => void;
  onChangeProblem: () => void;
}

export function PlanCardView({
  plan,
  language,
  familyMemberName,
  playHelplineYourself,
  onTogglePlayHelplineYourself,
  onUpdatePhoneNumber,
  onConfirmStart,
  onChangeProblem,
}: PlanCardViewProps) {
  const t = TRANSLATIONS[language];
  const ct = CALL_TRANSLATIONS[language].settingsToggles;
  const needsNumberCheck =
    plan.trustStatus === 'provided' || plan.trustStatus === 'search';
  const needsTrustTick = plan.trustStatus === 'search';

  const [numberConfirmed, setNumberConfirmed] = useState(!needsNumberCheck);
  const [isEditingNumber, setIsEditingNumber] = useState(false);
  const [draftNumber, setDraftNumber] = useState(plan.phoneNumber);
  const [numberError, setNumberError] = useState(false);
  const [trustChecked, setTrustChecked] = useState(!needsTrustTick);

  const { ttsNoVoiceNote, isSpeaking, speak, stopSpeaking } =
    useSpeech(language);

  const safeStopSpeaking = () => {
    try {
      stopSpeaking();
    } catch {
      // Never block navigation if audio stop fails
    }
  };

  const handleSaveNumber = () => {
    const digits = draftNumber.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 12) {
      setNumberError(true);
      return;
    }
    const formatted =
      digits.length === 11 && digits.startsWith('1800')
        ? `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`
        : digits.length === 10
          ? `${digits.slice(0, 5)}-${digits.slice(5)}`
          : digits;

    setNumberError(false);
    onUpdatePhoneNumber(formatted);
    setDraftNumber(formatted);
    setIsEditingNumber(false);
    setNumberConfirmed(true);
  };

  const handleListenToggle = () => {
    if (isSpeaking) {
      safeStopSpeaking();
      return;
    }
    const spokenText = `${plan.organizationName}, ${plan.phoneNumber}. ${plan.summary}`;
    void speak(spokenText, language);
  };

  const handleYesStart = () => {
    safeStopSpeaking();
    onConfirmStart(numberConfirmed, trustChecked);
  };

  const handleChange = () => {
    safeStopSpeaking();
    onChangeProblem();
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {t.plan.title}
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {plan.organizationName}
            </h1>
            {plan.escalationLevel && (
              <p className="text-sm font-medium text-[#3F51B5] dark:text-indigo-300 mt-0.5">
                {t.plan.escalationLevel(plan.escalationLevel)}
              </p>
            )}
          </div>
          <TrustBadge status={plan.trustStatus} labels={t.plan.trustBadges} />
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t.plan.numberLabel}
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums flex items-center gap-2 mt-0.5">
              <Phone className="w-5 h-5 text-[#3F51B5] dark:text-indigo-300 shrink-0" aria-hidden="true" />
              <span>{plan.phoneNumber}</span>
            </p>
          </div>
        </div>

        {needsNumberCheck && (
          <div className="rounded-xl bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <p className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.plan.confirmNumberTitle}
            </p>

            {isEditingNumber ? (
              <div className="space-y-3">
                <input
                  type="tel"
                  inputMode="numeric"
                  value={draftNumber}
                  onChange={(e) => {
                    setDraftNumber(e.target.value);
                    if (numberError) setNumberError(false);
                  }}
                  className="w-full min-h-[52px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-2xl font-bold tracking-wider tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#3F51B5]"
                />
                {numberError && (
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">
                    {t.plan.invalidNumberNote}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveNumber}
                    className="min-h-[48px] rounded-xl bg-[#3F51B5] text-white font-semibold text-base"
                  >
                    {t.plan.saveNumber}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftNumber(plan.phoneNumber);
                      setNumberError(false);
                      setIsEditingNumber(false);
                    }}
                    className="min-h-[48px] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-base"
                  >
                    {t.plan.cancelEdit}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-3xl font-bold tracking-wider tabular-nums text-slate-900 dark:text-slate-100 py-1 break-all">
                  {plan.phoneNumber}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setNumberConfirmed(true)}
                    className={`min-h-[48px] px-3 rounded-xl font-semibold text-base flex items-center justify-center gap-1.5 transition-colors ${
                      numberConfirmed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#3F51B5] hover:bg-[#334296] text-white'
                    }`}
                  >
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {numberConfirmed ? t.plan.numberConfirmed : t.plan.yesCorrect}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftNumber(plan.phoneNumber);
                      setIsEditingNumber(true);
                    }}
                    className="min-h-[48px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-base flex items-center justify-center gap-1.5"
                  >
                    <Edit2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.plan.changeNumber}</span>
                  </button>
                </div>
              </>
            )}

            {needsTrustTick && (
              <label className="min-h-[48px] pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={trustChecked}
                  onChange={(e) => setTrustChecked(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-[#3F51B5] focus:ring-[#3F51B5]"
                />
                <span className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.plan.trustSearchCheckbox}
                </span>
              </label>
            )}
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {t.plan.summaryLabel}
            </p>
            <button
              type="button"
              onClick={handleListenToggle}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl text-sm font-semibold transition-colors ${
                isSpeaking
                  ? 'bg-[#FF9933] text-slate-950'
                  : 'bg-[#3F51B5]/10 dark:bg-indigo-500/20 text-[#3F51B5] dark:text-indigo-300 hover:bg-[#3F51B5]/15'
              }`}
            >
              {isSpeaking ? (
                <>
                  <Square className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.plan.stopSpeaking}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.plan.readAloud}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[18px] leading-relaxed text-slate-900 dark:text-slate-100">
            {plan.summary}
          </p>

          {isSpeaking && (
            <p className="text-sm font-semibold text-[#B45309] dark:text-amber-300 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.plan.speaking}</span>
            </p>
          )}

          {ttsNoVoiceNote && !isSpeaking && (
            <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <VolumeX className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>{t.home.noVoiceForLang}</span>
            </p>
          )}
        </div>

        {(plan.amount || familyMemberName || plan.sourceUrl) && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {t.plan.detailsLabel}
            </p>

            {plan.amount && (
              <div className="flex items-center justify-between text-[18px]">
                <span className="text-slate-600 dark:text-slate-400">{t.plan.amountLabel}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {plan.amount}
                </span>
              </div>
            )}

            {familyMemberName && (
              <div className="flex items-center justify-between gap-2 text-[18px]">
                <span className="text-slate-600 dark:text-slate-400">
                  {t.plan.onBehalfOfLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A3412] dark:text-amber-300">
                  <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.home.onBehalfOf(familyMemberName)}</span>
                </span>
              </div>
            )}

            {plan.sourceUrl && (
              <div className="text-sm text-slate-500 dark:text-slate-400 space-y-0.5 pt-1">
                <p>
                  {t.plan.sourceLabel}: {plan.sourceUrl}
                </p>
                {plan.lastVerified && (
                  <p className="tabular-nums">
                    {t.plan.lastVerifiedLabel}: {plan.lastVerified}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Optional demo toggle: Play the helpline yourself */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {ct.playHelplineYourselfTitle}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={playHelplineYourself}
            onClick={() => onTogglePlayHelplineYourself(!playHelplineYourself)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F51B5] ${
              playHelplineYourself ? 'bg-[#3F51B5]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                playHelplineYourself ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="pt-2 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleChange}
            className="min-h-[52px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-[18px] transition-colors active:scale-[0.98]"
          >
            {t.plan.change}
          </button>
          <button
            type="button"
            onClick={handleYesStart}
            className="min-h-[52px] px-4 rounded-xl bg-[#3F51B5] hover:bg-[#334296] text-white font-semibold text-[18px] transition-colors active:scale-[0.98]"
          >
            {t.plan.yesStart}
          </button>
        </div>
      </div>
    </div>
  );
}
