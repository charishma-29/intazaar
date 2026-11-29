import { useCallback, useEffect, useRef, useState } from 'react';
import { Briefcase, Home, Settings } from 'lucide-react';
import { CallPermissionCard } from './components/CallPermissionCard.tsx';
import { CasesView } from './components/CasesView.tsx';
import { HomeView } from './components/HomeView.tsx';
import { LiveCallScreen } from './components/LiveCallScreen.tsx';
import {
  OnboardingFlow,
  type LoginOnboardingResult,
} from './components/OnboardingFlow.tsx';
import { PlanCardView } from './components/PlanCardView.tsx';
import { ScholarshipInvestigatingCard } from './components/ScholarshipInvestigatingCard.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { VerifiedDirectoryView } from './components/VerifiedDirectoryView.tsx';
import { AUTH_THEME_TRANSLATIONS } from './i18n/authThemeTranslations.ts';
import { CALL_TRANSLATIONS } from './i18n/callTranslations.ts';
import { TRANSLATIONS } from './i18n/translations.ts';
import type {
  AppSettings,
  CaseItem,
  DirectoryEntry,
  EscalationStep,
  LanguageCode,
  ParsedPlan,
  TabId,
  ThemeMode,
} from './types.ts';
import {
  buildFollowUpPlanFromCase,
  computeFollowUpIsoDate,
  getFollowUpDaysForScenario,
  isCaseFollowUpDue,
  resolveEscalationTarget,
} from './utils/escalation.ts';
import { buildSampleDemoCases } from './utils/demoCases.ts';
import { buildLocalPlanSummary } from './utils/localSummary.ts';
import { parseProblemToPlan } from './utils/problemParser.ts';
import {
  clearAllAppData,
  clearSavedCasesOnly,
  DEFAULT_SETTINGS,
  loadCases,
  loadSettings,
  saveCases,
  saveSettings,
} from './utils/storage.ts';

function sanitizeClientSummary(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('{') ||
    trimmed.startsWith('[') ||
    /RESOURCE_EXHAUSTED|UNAVAILABLE|high demand|quota|429|503|PERMISSION_DENIED|API_KEY_INVALID/i.test(
      trimmed
    )
  ) {
    return null;
  }
  return trimmed;
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [cases, setCases] = useState<CaseItem[]>(() => loadCases());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [showDirectory, setShowDirectory] = useState(false);

  // Home / Plan / Call Permission / Scholarship / Live Call flow state
  const [draftProblem, setDraftProblem] = useState('');
  const [pendingProblem, setPendingProblem] = useState<string | null>(null);
  const [needsOrganization, setNeedsOrganization] = useState(false);
  const [orgSuggestions, setOrgSuggestions] = useState<DirectoryEntry[]>([]);
  const [activePlan, setActivePlan] = useState<ParsedPlan | null>(null);
  const [showCallPermission, setShowCallPermission] = useState(false);
  const [showScholarshipCheck, setShowScholarshipCheck] = useState(false);
  const [activeCallId, setActiveCallId] = useState<string | null>(null);
  const [isCallReportOpen, setIsCallReportOpen] = useState(false);
  const [planChecks, setPlanChecks] = useState({
    numberConfirmed: false,
    trustChecked: false,
  });
  const [callStartFailed, setCallStartFailed] = useState(false);
  const startingCallRef = useRef(false);
  const savedCallCaseMapRef = useRef<Map<string, string>>(new Map());

  const t = TRANSLATIONS[settings.language];
  const att = AUTH_THEME_TRANSLATIONS[settings.language];
  const activeFamilyName =
    settings.familyMode && settings.familyMemberName.trim()
      ? settings.familyMemberName.trim()
      : null;

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', settings.themeMode === 'dark');
    }
  }, [settings.themeMode]);

  useEffect(() => {
    saveCases(cases);
  }, [cases]);

  const fetchEnhancedPlanSummary = async (
    plan: ParsedPlan,
    languageCode: LanguageCode,
    familyName: string | null
  ) => {
    const localSummary = buildLocalPlanSummary({
      problemText: plan.problemText,
      organizationName: plan.organizationName,
      amount: plan.amount,
      languageCode,
      familyMemberName: familyName,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5200);

    try {
      const response = await fetch('/api/plan-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemText: plan.problemText,
          organizationName: plan.organizationName,
          amount: plan.amount,
          languageCode,
          familyMemberName: familyName,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        setActivePlan((prev) =>
          prev && prev.problemText === plan.problemText
            ? { ...prev, summary: localSummary, isSummaryLoading: false }
            : prev
        );
        return;
      }

      const data = (await response.json()) as { summary?: unknown };
      const cleanSummary = sanitizeClientSummary(data.summary) ?? localSummary;
      setActivePlan((prev) =>
        prev && prev.problemText === plan.problemText
          ? { ...prev, summary: cleanSummary, isSummaryLoading: false }
          : prev
      );
    } catch {
      clearTimeout(timeoutId);
      setActivePlan((prev) =>
        prev && prev.problemText === plan.problemText
          ? { ...prev, summary: localSummary, isSummaryLoading: false }
          : prev
      );
    }
  };

  const handleLanguageChange = (newLang: LanguageCode) => {
    setSettings((prev) => ({ ...prev, language: newLang }));
    if (activePlan) {
      const updatedSummary = buildLocalPlanSummary({
        problemText: activePlan.problemText,
        organizationName: activePlan.organizationName,
        amount: activePlan.amount,
        languageCode: newLang,
        familyMemberName: activeFamilyName,
      });
      setActivePlan((prev) =>
        prev ? { ...prev, summary: updatedSummary, isSummaryLoading: false } : null
      );
    }
  };

  const handleThemeModeChange = (mode: ThemeMode) => {
    setSettings((prev) => ({ ...prev, themeMode: mode }));
  };

  const handleOnboardingComplete = (profile: LoginOnboardingResult) => {
    setSettings((prev) => ({
      ...prev,
      firstName: profile.firstName,
      lastName: profile.lastName,
      userName: profile.firstName,
      mobileNumber: profile.mobileNumber,
      email: profile.email,
      onboardingComplete: true,
    }));
    setActiveTab('home');
  };

  const handleProblemSubmit = (problemText: string) => {
    const result = parseProblemToPlan(
      problemText,
      settings.language,
      activeFamilyName
    );
    if (result.needsOrganization || !result.plan) {
      setPendingProblem(problemText);
      setNeedsOrganization(true);
      setOrgSuggestions(result.suggestions ?? []);
      setDraftProblem('');
      return;
    }

    setNeedsOrganization(false);
    setOrgSuggestions([]);
    setPendingProblem(null);
    setDraftProblem(problemText);
    setShowCallPermission(false);
    setShowScholarshipCheck(false);
    setActiveCallId(null);
    const initialPlan: ParsedPlan = { ...result.plan, isSummaryLoading: true };
    setActivePlan(initialPlan);
    void fetchEnhancedPlanSummary(initialPlan, settings.language, activeFamilyName);
  };

  const handleOrganizationAnswer = (orgAnswer: string) => {
    const baseProblem = pendingProblem || orgAnswer;
    const result = parseProblemToPlan(
      baseProblem,
      settings.language,
      activeFamilyName,
      orgAnswer
    );
    if (result.plan) {
      setNeedsOrganization(false);
      setOrgSuggestions([]);
      setPendingProblem(null);
      setDraftProblem(baseProblem);
      setShowCallPermission(false);
      setShowScholarshipCheck(false);
      setActiveCallId(null);
      const initialPlan: ParsedPlan = { ...result.plan, isSummaryLoading: true };
      setActivePlan(initialPlan);
      void fetchEnhancedPlanSummary(initialPlan, settings.language, activeFamilyName);
    }
  };

  const resetActiveCallFlow = useCallback(() => {
    setShowCallPermission(false);
    setShowScholarshipCheck(false);
    setActiveCallId(null);
    setIsCallReportOpen(false);
    setActivePlan(null);
    setDraftProblem('');
    setPendingProblem(null);
    setNeedsOrganization(false);
    setOrgSuggestions([]);
    setCallStartFailed(false);
    startingCallRef.current = false;
  }, []);

  const startLiveCall = useCallback(
    async (plan: ParsedPlan) => {
      if (startingCallRef.current) return;
      startingCallRef.current = true;
      setCallStartFailed(false);

      const attemptStart = async (): Promise<string | null> => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        try {
          const res = await fetch('/api/call/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              scenarioId: plan.scenarioId,
              userName: activeFamilyName || settings.userName,
              language: settings.language,
              problemText: plan.problemText,
              amount: plan.amount,
              organization: plan.organizationName,
              trustStatus: plan.trustStatus,
            }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (res.ok) {
            const data = (await res.json()) as { callId?: string };
            if (data.callId) return data.callId;
          }
        } catch {
          clearTimeout(timeoutId);
        }
        return null;
      };

      let callId = await attemptStart();
      if (!callId) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        callId = await attemptStart();
      }

      if (callId) {
        setShowCallPermission(false);
        setShowScholarshipCheck(false);
        setCallStartFailed(false);
        setActiveCallId(callId);
      } else {
        setCallStartFailed(true);
      }

      startingCallRef.current = false;
    },
    [activeFamilyName, settings.language, settings.userName]
  );

  const beginCallOrScholarshipCheckForPlan = useCallback(
    (plan: ParsedPlan) => {
      setShowCallPermission(false);
      if (plan.scenarioId === 'scholarship') {
        setShowScholarshipCheck(true);
        return;
      }
      setShowScholarshipCheck(false);
      void startLiveCall(plan);
    },
    [startLiveCall]
  );

  const handlePlanYesStart = (numberConfirmed: boolean, trustChecked: boolean) => {
    if (!activePlan) return;
    setPlanChecks({ numberConfirmed, trustChecked });
    const needsCheckOnPermission =
      activePlan.trustStatus !== 'verified' && (!numberConfirmed || !trustChecked);
    if (needsCheckOnPermission) {
      setShowCallPermission(true);
      return;
    }
    beginCallOrScholarshipCheckForPlan(activePlan);
  };

  const handleScholarshipNotReleased = useCallback(() => {
    if (!activePlan) return;
    const notReleasedSummary =
      CALL_TRANSLATIONS[settings.language].scholarshipCheck.notReleasedMessage;
    const followUpDays = 7;
    const followUpDate = computeFollowUpIsoDate(followUpDays);
    const level: EscalationStep = activePlan.escalationLevel ?? 1;
    const target = resolveEscalationTarget({
      scenarioId: 'scholarship',
      level,
      currentOrgName: activePlan.organizationName,
      currentPhoneNumber: activePlan.phoneNumber,
      currentTrustStatus: activePlan.trustStatus,
    });

    setCases((prev) => {
      if (activePlan.linkedCaseId) {
        const exists = prev.some((c) => c.id === activePlan.linkedCaseId);
        if (exists) {
          return prev.map((c) =>
            c.id === activePlan.linkedCaseId
              ? {
                  ...c,
                  summary: notReleasedSummary,
                  organizationName: target.organizationName,
                  phoneNumber: target.phoneNumber,
                  trustStatus: target.trustStatus,
                  status: 'follow_up_due',
                  followUpDays,
                  followUpDate,
                  escalationLevel: level,
                  scholarshipNotReleased: true,
                  ticket: null,
                }
              : c
          );
        }
      }

      const newCase: CaseItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        scenarioId: 'scholarship',
        problemText: activePlan.problemText,
        summary: notReleasedSummary,
        organizationName: target.organizationName,
        phoneNumber: target.phoneNumber,
        trustStatus: target.trustStatus,
        amount: activePlan.amount,
        onBehalfOf: activeFamilyName,
        status: 'follow_up_due',
        followUpDays,
        followUpDate,
        escalationLevel: level,
        scholarshipNotReleased: true,
        ticket: null,
      };
      return [newCase, ...prev];
    });

    resetActiveCallFlow();
    setActiveTab('home');
  }, [activeFamilyName, activePlan, resetActiveCallFlow, settings.language]);

  const upsertSavedCaseForActiveCall = useCallback(
    ({
      ticket,
      outcomeSummary,
      durationSeconds,
      escalationLevel,
    }: {
      ticket: string | null;
      outcomeSummary: string;
      durationSeconds: number;
      escalationLevel: EscalationStep;
    }): CaseItem | null => {
      if (!activePlan) return null;

      const followUpDays = getFollowUpDaysForScenario(activePlan.scenarioId, false);
      const followUpDate = computeFollowUpIsoDate(followUpDays);
      const target = resolveEscalationTarget({
        scenarioId: activePlan.scenarioId,
        level: escalationLevel,
        currentOrgName: activePlan.organizationName,
        currentPhoneNumber: activePlan.phoneNumber,
        currentTrustStatus: activePlan.trustStatus,
      });

      const knownId =
        activePlan.linkedCaseId ||
        (activeCallId ? savedCallCaseMapRef.current.get(activeCallId) : undefined);

      const newId =
        knownId || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (activeCallId && !knownId) {
        savedCallCaseMapRef.current.set(activeCallId, newId);
      }

      const builtCase: CaseItem = {
        id: newId,
        createdAt: new Date().toISOString(),
        scenarioId: activePlan.scenarioId,
        problemText: activePlan.problemText,
        summary: outcomeSummary || activePlan.summary,
        organizationName: target.organizationName,
        phoneNumber: target.phoneNumber,
        trustStatus: target.trustStatus,
        amount: activePlan.amount,
        onBehalfOf: activeFamilyName,
        status: 'awaiting_resolution',
        followUpDays,
        followUpDate,
        durationSeconds,
        escalationLevel,
        scholarshipNotReleased: false,
        ticket,
      };

      setCases((prev) => {
        const idx = prev.findIndex((c) => c.id === newId);
        if (idx >= 0) {
          const existing = prev[idx];
          const updated: CaseItem = {
            ...existing,
            summary: builtCase.summary,
            organizationName: builtCase.organizationName,
            phoneNumber: builtCase.phoneNumber,
            trustStatus: builtCase.trustStatus,
            ticket: builtCase.ticket,
            status: 'awaiting_resolution',
            followUpDays: builtCase.followUpDays,
            followUpDate: builtCase.followUpDate,
            durationSeconds: builtCase.durationSeconds,
            escalationLevel: builtCase.escalationLevel,
            scholarshipNotReleased: false,
          };
          return prev.map((c) => (c.id === newId ? updated : c));
        }
        return [builtCase, ...prev];
      });

      return builtCase;
    },
    [activeCallId, activeFamilyName, activePlan]
  );

  const handleFinishLiveCall = useCallback(
    ({
      ticket,
      outcomeSummary,
      durationSeconds,
      escalationLevel,
      destination,
      followUpEscalationLevel,
    }: {
      ticket: string | null;
      outcomeSummary: string;
      durationSeconds: number;
      escalationLevel: EscalationStep;
      destination: 'cases' | 'home';
      followUpEscalationLevel?: EscalationStep;
    }) => {
      const savedCase = upsertSavedCaseForActiveCall({
        ticket,
        outcomeSummary,
        durationSeconds,
        escalationLevel,
      });

      if (!savedCase) {
        resetActiveCallFlow();
        setActiveTab(destination);
        return;
      }

      if (followUpEscalationLevel) {
        const nextPlan = buildFollowUpPlanFromCase(
          savedCase,
          followUpEscalationLevel
        );
        setActiveCallId(null);
        setIsCallReportOpen(false);
        setShowCallPermission(false);
        setActivePlan(nextPlan);
        setActiveTab('home');
        beginCallOrScholarshipCheckForPlan(nextPlan);
        return;
      }

      resetActiveCallFlow();
      setActiveTab(destination);
    },
    [
      beginCallOrScholarshipCheckForPlan,
      resetActiveCallFlow,
      upsertSavedCaseForActiveCall,
    ]
  );

  const handleToggleCaseResolved = useCallback((id: string) => {
    setCases((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (item.status === 'resolved') {
          const reopenedItem: CaseItem = {
            ...item,
            status: 'awaiting_resolution',
          };
          return {
            ...reopenedItem,
            status: isCaseFollowUpDue(reopenedItem)
              ? 'follow_up_due'
              : 'awaiting_resolution',
          };
        }
        return {
          ...item,
          status: 'resolved',
        };
      })
    );
  }, []);

  const handleEscalateCase = useCallback(
    (id: string, nextLevel: EscalationStep) => {
      setCases((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const target = resolveEscalationTarget({
            scenarioId: item.scenarioId,
            level: nextLevel,
            currentOrgName: item.organizationName,
            currentPhoneNumber: item.phoneNumber,
            currentTrustStatus: item.trustStatus,
          });
          return {
            ...item,
            escalationLevel: nextLevel,
            organizationName: target.organizationName,
            phoneNumber: target.phoneNumber,
            trustStatus: target.trustStatus,
          };
        })
      );
    },
    []
  );

  const handleRunFollowUpFromCase = useCallback(
    (item: CaseItem, level?: EscalationStep) => {
      const targetLevel: EscalationStep = level ?? item.escalationLevel;
      if (targetLevel !== item.escalationLevel) {
        handleEscalateCase(item.id, targetLevel);
      }
      const followUpPlan = buildFollowUpPlanFromCase(item, targetLevel);
      setActiveCallId(null);
      setIsCallReportOpen(false);
      setShowCallPermission(false);
      setActivePlan(followUpPlan);
      setActiveTab('home');
      beginCallOrScholarshipCheckForPlan(followUpPlan);
    },
    [beginCallOrScholarshipCheckForPlan, handleEscalateCase]
  );

  const handleLoadSampleDemoCases = useCallback(() => {
    const samples = buildSampleDemoCases(settings.language, activeFamilyName);
    setCases((prev) => [...samples, ...prev]);
  }, [activeFamilyName, settings.language]);

  const handleResetDemoCases = useCallback(() => {
    clearSavedCasesOnly();
    setCases([]);
  }, []);

  const handleSignOut = () => {
    resetActiveCallFlow();
    setShowDirectory(false);
    setSettings((prev) => ({
      ...prev,
      onboardingComplete: false,
      firstName: '',
      lastName: '',
      userName: '',
      mobileNumber: '',
      email: '',
    }));
    setActiveTab('home');
  };

  const handleDeleteAllData = () => {
    clearAllAppData();
    setSettings(DEFAULT_SETTINGS);
    setCases([]);
    resetActiveCallFlow();
    setShowDirectory(false);
    setActiveTab('home');
  };

  const handleFooterTabSelect = (tab: TabId) => {
    if (isCallReportOpen) {
      resetActiveCallFlow();
    }
    setActiveTab(tab);
    if (tab !== 'settings') {
      setShowDirectory(false);
    }
  };

  const isInLiveCall = Boolean(activePlan && activeCallId);
  const isFullScreenCallStage = isInLiveCall && !isCallReportOpen;

  return (
    <div
      className={`min-h-screen flex justify-center ${
        isFullScreenCallStage
          ? 'bg-[#040B1A]'
          : 'bg-[#E9EDF6] dark:bg-[#020617]'
      }`}
    >
      <div
        className={`w-full max-w-[430px] min-h-screen flex flex-col relative shadow-xl ${
          isFullScreenCallStage
            ? 'bg-[#071126] border-x border-slate-800/70'
            : 'bg-[#F7F8FC] dark:bg-slate-950 border-x border-slate-200/80 dark:border-slate-800'
        }`}
      >
        {!isFullScreenCallStage && (
          <div className="sticky top-0 z-30 bg-[#3F51B5] text-white px-4 py-1.5 text-center text-xs font-medium tracking-wide">
            {t.demoBanner}
          </div>
        )}

        {!settings.onboardingComplete ? (
          <OnboardingFlow
            language={settings.language}
            initialFirstName={settings.firstName}
            initialLastName={settings.lastName}
            initialMobileNumber={settings.mobileNumber}
            initialEmail={settings.email}
            onSelectLanguage={handleLanguageChange}
            onComplete={handleOnboardingComplete}
          />
        ) : (
          <>
            <main
              className={`flex-1 flex flex-col ${
                isFullScreenCallStage ? '' : 'pb-24'
              }`}
            >
              {activeTab === 'home' &&
                (activePlan ? (
                  activeCallId ? (
                    <LiveCallScreen
                      callId={activeCallId}
                      plan={activePlan}
                      userName={activeFamilyName || settings.userName}
                      language={settings.language}
                      playHelplineYourself={settings.playHelplineYourself}
                      defaultPlaybackSpeed={settings.defaultPlaybackSpeed}
                      autoReadAloud={settings.autoReadAloud}
                      onReportOpenChange={setIsCallReportOpen}
                      onSaveReportCase={(reportData) => {
                        upsertSavedCaseForActiveCall(reportData);
                      }}
                      onFinishAndReturn={handleFinishLiveCall}
                    />
                  ) : showScholarshipCheck ? (
                    <ScholarshipInvestigatingCard
                      plan={activePlan}
                      language={settings.language}
                      scholarshipFundsReleased={settings.scholarshipFundsReleased}
                      callStartFailed={callStartFailed}
                      onProceedToCall={() => {
                        void startLiveCall(activePlan);
                      }}
                      onFundsNotReleased={handleScholarshipNotReleased}
                    />
                  ) : showCallPermission ? (
                    <div className="space-y-2">
                      {callStartFailed && (
                        <div className="mx-4 mt-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-3.5 py-2.5 text-sm font-semibold text-red-700 dark:text-red-300">
                          {att.callStartError}
                        </div>
                      )}
                      <CallPermissionCard
                        plan={activePlan}
                        language={settings.language}
                        familyMemberName={activeFamilyName}
                        initiallyNumberConfirmed={planChecks.numberConfirmed}
                        initiallyTrustChecked={planChecks.trustChecked}
                        onAllowCall={() =>
                          beginCallOrScholarshipCheckForPlan(activePlan)
                        }
                        onBackToPlan={() => {
                          setCallStartFailed(false);
                          setShowCallPermission(false);
                        }}
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {callStartFailed && (
                        <div className="mx-4 mt-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-3.5 py-2.5 text-sm font-semibold text-red-700 dark:text-red-300">
                          {att.callStartError}
                        </div>
                      )}
                      <PlanCardView
                        plan={activePlan}
                        language={settings.language}
                        familyMemberName={activeFamilyName}
                        playHelplineYourself={settings.playHelplineYourself}
                        onTogglePlayHelplineYourself={(enabled) =>
                          setSettings((prev) => ({
                            ...prev,
                            playHelplineYourself: enabled,
                          }))
                        }
                        onUpdatePhoneNumber={(newNumber) =>
                          setActivePlan((prev) =>
                            prev ? { ...prev, phoneNumber: newNumber } : null
                          )
                        }
                        onConfirmStart={handlePlanYesStart}
                        onChangeProblem={() => {
                          setCallStartFailed(false);
                          setShowCallPermission(false);
                          setShowScholarshipCheck(false);
                          setActivePlan(null);
                        }}
                      />
                    </div>
                  )
                ) : (
                  <HomeView
                    settings={settings}
                    initialText={draftProblem}
                    needsOrganization={needsOrganization}
                    orgSuggestions={orgSuggestions}
                    onSubmitProblem={handleProblemSubmit}
                    onSubmitOrganization={handleOrganizationAnswer}
                    onCancelOrganizationPrompt={() => {
                      setNeedsOrganization(false);
                      setOrgSuggestions([]);
                      setPendingProblem(null);
                      setDraftProblem('');
                    }}
                  />
                ))}

              {activeTab === 'cases' && (
                <CasesView
                  cases={cases}
                  language={settings.language}
                  defaultPlaybackSpeed={settings.defaultPlaybackSpeed}
                  onDeleteCase={(id) =>
                    setCases((prev) => prev.filter((item) => item.id !== id))
                  }
                  onToggleResolved={handleToggleCaseResolved}
                  onEscalateCase={handleEscalateCase}
                  onRunFollowUpCall={handleRunFollowUpFromCase}
                  onGoHome={() => setActiveTab('home')}
                />
              )}

              {activeTab === 'settings' &&
                (showDirectory ? (
                  <VerifiedDirectoryView
                    language={settings.language}
                    onBack={() => setShowDirectory(false)}
                  />
                ) : (
                  <SettingsView
                    settings={settings}
                    onChangeLanguage={handleLanguageChange}
                    onChangeThemeMode={handleThemeModeChange}
                    onUpdateFamilyMode={(enabled, memberName) =>
                      setSettings((prev) => ({
                        ...prev,
                        familyMode: enabled,
                        familyMemberName: memberName,
                      }))
                    }
                    onToggleScholarshipReleased={(released) =>
                      setSettings((prev) => ({
                        ...prev,
                        scholarshipFundsReleased: released,
                      }))
                    }
                    onTogglePlayHelplineYourself={(enabled) =>
                      setSettings((prev) => ({
                        ...prev,
                        playHelplineYourself: enabled,
                      }))
                    }
                    onChangePlaybackSpeed={(speed) =>
                      setSettings((prev) => ({
                        ...prev,
                        defaultPlaybackSpeed: speed,
                      }))
                    }
                    onToggleAutoReadAloud={(enabled) =>
                      setSettings((prev) => ({
                        ...prev,
                        autoReadAloud: enabled,
                      }))
                    }
                    onLoadSampleDemoCases={handleLoadSampleDemoCases}
                    onResetDemoCases={handleResetDemoCases}
                    onOpenDirectory={() => setShowDirectory(true)}
                    onSignOut={handleSignOut}
                    onDeleteAllData={handleDeleteAllData}
                  />
                ))}
            </main>

            {!isFullScreenCallStage && (
              <nav
                aria-label="Primary navigation"
                className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 h-16"
              >
                <button
                  type="button"
                  onClick={() => handleFooterTabSelect('home')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                    activeTab === 'home'
                      ? 'text-[#3F51B5] dark:text-indigo-400 font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Home className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
                  <span className="text-xs whitespace-nowrap">{t.tabs.home}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleFooterTabSelect('cases')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                    activeTab === 'cases'
                      ? 'text-[#3F51B5] dark:text-indigo-400 font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Briefcase className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
                  <span className="text-xs whitespace-nowrap">{t.tabs.cases}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleFooterTabSelect('settings')}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                    activeTab === 'settings'
                      ? 'text-[#3F51B5] dark:text-indigo-400 font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Settings className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
                  <span className="text-xs whitespace-nowrap">{t.tabs.settings}</span>
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
