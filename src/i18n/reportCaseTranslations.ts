import type { EscalationStep, LanguageCode, ScenarioId } from '../types.ts';

export interface ReportCaseStrings {
  report: {
    title: string;
    topicLabel: string;
    scenarioNames: Record<ScenarioId, string>;
    durationLabel: string;
    ticketLabel: string;
    notReleasedBadge: string;
    followUpDateLabel: string;
    followUpWindow: (days: number, formattedDate: string) => string;
    outcomeLabel: string;
    listenReport: string;
    stopSpeaking: string;
    speakingReport: string;
    autoSpeakLabel: string;
    speedLabel: string;
    saveAndViewCases: string;
    startNewCall: string;
    backToCases: string;
    buildSpokenReport: (params: {
      org: string;
      topic: string;
      ticketText: string;
      outcome: string;
      days: number;
      dateStr: string;
      level: EscalationStep;
    }) => string;
  };
  cases: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptySubtitle: string;
    goHomeButton: string;
    statusAwaiting: string;
    statusFollowUpDue: string;
    statusResolved: string;
    levelBadge: (level: EscalationStep) => string;
    ticketPrefix: string;
    followUpPrefix: string;
    openReport: string;
    markResolved: string;
    reopenCase: string;
    runFollowUp: string;
    escalateButton: string;
    deleteCase: string;
    onBehalfOf: (name: string) => string;
    amountLabel: string;
  };
  escalation: {
    title: string;
    subtitle: string;
    currentStepBadge: string;
    completedBadge: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3TitleByScenario: Record<ScenarioId, string>;
    step3Desc: string;
    guidanceHeading: (level: EscalationStep) => string;
    draftPointTicket: (ticket: string) => string;
    draftPointIssue: (summary: string) => string;
    draftPointAction: (level: EscalationStep) => string;
    targetDeskLabel: string;
    advanceButton: (nextLevel: EscalationStep) => string;
    runLevelCall: (level: EscalationStep) => string;
    maxLevelNote: string;
    privacyNote: string;
  };
}

export const REPORT_CASE_TRANSLATIONS: Record<LanguageCode, ReportCaseStrings> = {
  'en-IN': {
    report: {
      title: 'Post-Call Report',
      topicLabel: 'Topic',
      scenarioNames: {
        bank: 'Bank & Payment Issue',
        scholarship: 'Scholarship Status',
        dth: 'DTH & TV Signal',
        general: 'Customer Support',
      },
      durationLabel: 'Call duration',
      ticketLabel: 'Ticket / Reference ID',
      notReleasedBadge: 'Not released yet (check in 7 days)',
      followUpDateLabel: 'Next follow-up',
      followUpWindow: (days, dateStr) =>
        `In ${days} day${days === 1 ? '' : 's'} (${dateStr})`,
      outcomeLabel: 'Outcome summary',
      listenReport: 'Listen to spoken report',
      stopSpeaking: 'Stop',
      speakingReport: 'Speaking report...',
      autoSpeakLabel: 'Auto-speak report when opened',
      speedLabel: 'Speed',
      saveAndViewCases: 'Save & view in Cases',
      startNewCall: 'Start a new call',
      backToCases: 'Back to Cases',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `Post-call report for ${org}, ${topic}. Reference: ${ticketText}. Outcome: ${outcome}. Escalation level ${level}. Next follow-up is scheduled in ${days} day${days === 1 ? '' : 's'}, on ${dateStr}.`,
    },
    cases: {
      title: 'Saved Cases',
      subtitle: 'Your calls, follow-ups, and escalation history stay on this device.',
      emptyTitle: 'No saved cases yet',
      emptySubtitle: 'Start a helpline call on Home to see your reports and follow-ups here.',
      goHomeButton: 'Go to Home',
      statusAwaiting: 'Awaiting resolution',
      statusFollowUpDue: 'Open — Follow-up due',
      statusResolved: 'Closed / Resolved',
      levelBadge: (level) => `Level ${level}`,
      ticketPrefix: 'Ref',
      followUpPrefix: 'Follow-up',
      openReport: 'Open report',
      markResolved: 'Mark resolved',
      reopenCase: 'Reopen',
      runFollowUp: 'Run follow-up call',
      escalateButton: 'Escalate',
      deleteCase: 'Remove',
      onBehalfOf: (name) => `On behalf of ${name}`,
      amountLabel: 'Amount',
    },
    escalation: {
      title: '3-Step Escalation Ladder',
      subtitle: 'Move up a step if your issue is not solved by the follow-up date.',
      currentStepBadge: 'Current',
      completedBadge: 'Done',
      step1Title: 'Step 1 — Helpline / Customer Care (Level 1)',
      step1Desc: 'First helpline call and ticket logging.',
      step2Title: 'Step 2 — Nodal Officer / Grievance Desk (Level 2)',
      step2Desc: 'Escalate to the Nodal or Grievance Desk if unresolved.',
      step3TitleByScenario: {
        bank: 'Step 3 — Banking Ombudsman (Level 3)',
        scholarship: 'Step 3 — State / National Grievance Portal (Level 3)',
        dth: 'Step 3 — Consumer & Telecom Regulatory Authority (Level 3)',
        general: 'Step 3 — Ombudsman / Consumer Authority (Level 3)',
      },
      step3Desc: 'Formal regulatory escalation with your ticket reference.',
      guidanceHeading: (level) => `Level ${level} Action Guide & Draft Points`,
      draftPointTicket: (ticket) => `Quote reference ID: ${ticket}`,
      draftPointIssue: (summary) => `State issue clearly: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'Request written resolution timeline and confirm ticket ID.'
          : level === 2
            ? 'Note that Level 1 window passed without refund or credit; ask Nodal Officer for urgent review.'
            : 'Submit formal grievance citing unresolved Level 1 & Level 2 ticket and elapsed timeline.',
      targetDeskLabel: 'Escalation desk',
      advanceButton: (nextLevel) => `Escalate to Level ${nextLevel}`,
      runLevelCall: (level) => `Run Level ${level} follow-up call`,
      maxLevelNote: 'You are at Level 3 — formal Ombudsman / Regulatory escalation.',
      privacyNote: 'Private OTP, account, and registration numbers are never included.',
    },
  },

  'hi-IN': {
    report: {
      title: 'कॉल के बाद की रिपोर्ट',
      topicLabel: 'विषय',
      scenarioNames: {
        bank: 'बैंक और भुगतान समस्या',
        scholarship: 'छात्रवृत्ति स्थिति',
        dth: 'डीटीएच और टीवी सिग्नल',
        general: 'ग्राहक सहायता',
      },
      durationLabel: 'कॉल अवधि',
      ticketLabel: 'टिकट / संदर्भ संख्या',
      notReleasedBadge: 'राशि जारी नहीं हुई (7 दिन में जांच)',
      followUpDateLabel: 'अगला फ़ॉलो-अप',
      followUpWindow: (days, dateStr) => `${days} दिन में (${dateStr})`,
      outcomeLabel: 'नतीजे का सारांश',
      listenReport: 'बोलकर रिपोर्ट सुनें',
      stopSpeaking: 'रोकें',
      speakingReport: 'रिपोर्ट पढ़ी जा रही है...',
      autoSpeakLabel: 'खुलते ही रिपोर्ट अपने-आप सुनें',
      speedLabel: 'गति',
      saveAndViewCases: 'सेव करें और केस देखें',
      startNewCall: 'नई कॉल शुरू करें',
      backToCases: 'केस सूची पर लौटें',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic} की कॉल रिपोर्ट। संदर्भ संख्या: ${ticketText}। नतीजा: ${outcome}। एस्केलेशन स्तर ${level}। अगला फ़ॉलो-अप ${days} दिन में, ${dateStr} को तय है।`,
    },
    cases: {
      title: 'सहेजे गए केस',
      subtitle: 'आपकी कॉल, फ़ॉलो-अप और एस्केलेशन इतिहास इसी डिवाइस पर सुरक्षित रहता है।',
      emptyTitle: 'अभी कोई केस नहीं है',
      emptySubtitle: 'रिपोर्ट और फ़ॉलो-अप देखने के लिए होम से कॉल शुरू करें।',
      goHomeButton: 'होम पर जाएं',
      statusAwaiting: 'समाधान की प्रतीक्षा',
      statusFollowUpDue: 'खुला — फ़ॉलो-अप देय',
      statusResolved: 'बंद / हल हो गया',
      levelBadge: (level) => `स्तर ${level}`,
      ticketPrefix: 'संदर्भ',
      followUpPrefix: 'फ़ॉलो-अप',
      openReport: 'रिपोर्ट खोलें',
      markResolved: 'हल चिह्नित करें',
      reopenCase: 'फिर खोलें',
      runFollowUp: 'फ़ॉलो-अप कॉल करें',
      escalateButton: 'आगे बढ़ाएं',
      deleteCase: 'हटाएं',
      onBehalfOf: (name) => `${name} की ओर से`,
      amountLabel: 'राशि',
    },
    escalation: {
      title: '3-चरणीय एस्केलेशन सीढ़ी',
      subtitle: 'यदि तय तारीख तक समाधान न मिले तो अगले स्तर पर जाएं।',
      currentStepBadge: 'वर्तमान',
      completedBadge: 'पूर्ण',
      step1Title: 'चरण 1 — हेल्पलाइन / कस्टमर केयर (स्तर 1)',
      step1Desc: 'प्रारंभिक हेल्पलाइन कॉल और टिकट दर्ज करना।',
      step2Title: 'चरण 2 — नोडल अधिकारी / शिकायत डेस्क (स्तर 2)',
      step2Desc: 'तय समय में समाधान न होने पर नोडल डेस्क तक शिकायत भेजें।',
      step3TitleByScenario: {
        bank: 'चरण 3 — बैंकिंग लोकपाल (स्तर 3)',
        scholarship: 'चरण 3 — राज्य / राष्ट्रीय शिकायत पोर्टल (स्तर 3)',
        dth: 'चरण 3 — उपभोक्ता एवं दूरसंचार नियामक प्राधिकरण (स्तर 3)',
        general: 'चरण 3 — लोकपाल / उपभोक्ता प्राधिकरण (स्तर 3)',
      },
      step3Desc: 'टिकट नंबर के साथ औपचारिक नियामक शिकायत।',
      guidanceHeading: (level) => `स्तर ${level} कार्य मार्गदर्शिका और मुख्य बिंदु`,
      draftPointTicket: (ticket) => `संदर्भ संख्या बताएं: ${ticket}`,
      draftPointIssue: (summary) => `समस्या स्पष्ट रखें: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'लिखित समय-सीमा और टिकट नंबर की पुष्टि मांगें।'
          : level === 2
            ? 'बताएं कि स्तर 1 की समय-सीमा बीत चुकी है; नोडल अधिकारी से तुरंत जांच का अनुरोध करें।'
            : 'स्तर 1 और स्तर 2 के टिकट संदर्भ के साथ औपचारिक शिकायत दर्ज करें।',
      targetDeskLabel: 'एस्केलेशन डेस्क',
      advanceButton: (nextLevel) => `स्तर ${nextLevel} पर एस्केलेट करें`,
      runLevelCall: (level) => `स्तर ${level} फ़ॉलो-अप कॉल करें`,
      maxLevelNote: 'आप उच्चतम स्तर 3 — औपचारिक लोकपाल / नियामक एस्केलेशन पर हैं।',
      privacyNote: 'निजी OTP, खाता या पंजीकरण नंबर कभी शामिल नहीं किए जाते।',
    },
  },

  'te-IN': {
    report: {
      title: 'కాల్ తర్వాత నివేదిక',
      topicLabel: 'అంశం',
      scenarioNames: {
        bank: 'బ్యాంక్ & చెల్లింపు సమస్య',
        scholarship: 'స్కాలర్‌షిప్ స్థితి',
        dth: 'డీటీహెచ్ & టీవీ సిగ్నల్',
        general: 'కస్టమర్ సపోర్ట్',
      },
      durationLabel: 'కాల్ వ్యవధి',
      ticketLabel: 'టికెట్ / రిఫరెన్స్ నంబర్',
      notReleasedBadge: 'ఇంకా విడుదల కాలేదు (7 రోజుల్లో తనిఖీ)',
      followUpDateLabel: 'తదుపరి ఫాలో-అప్',
      followUpWindow: (days, dateStr) => `${days} రోజుల్లో (${dateStr})`,
      outcomeLabel: 'ఫలిత సారాంశం',
      listenReport: 'నివేదికను వినండి',
      stopSpeaking: 'ఆపండి',
      speakingReport: 'నివేదిక చదువుతోంది...',
      autoSpeakLabel: 'తెరిచినప్పుడు నివేదికను స్వయంచాలకంగా వినండి',
      speedLabel: 'వేగం',
      saveAndViewCases: 'సేవ్ చేసి కేసులలో చూడండి',
      startNewCall: 'కొత్త కాల్ ప్రారంభించండి',
      backToCases: 'కేసులకు వెనక్కి',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic} కాల్ నివేదిక. రిఫరెన్స్: ${ticketText}. ఫలితం: ${outcome}. ఎస్కలేషన్ స్థాయి ${level}. తదుపరి ఫాలో-అప్ ${days} రోజుల్లో, ${dateStr} తేదీన ఉంటుంది.`,
    },
    cases: {
      title: 'సేవ్ చేసిన కేసులు',
      subtitle: 'మీ కాల్స్, ఫాలో-అప్‌లు మరియు ఎస్కలేషన్ వివరాలు ఈ డివైజ్‌లో ఉంటాయి.',
      emptyTitle: 'ఇంకా సేవ్ చేసిన కేసులు లేవు',
      emptySubtitle: 'నివేదికలు మరియు ఫాలో-అప్‌లు చూడటానికి హోమ్ నుండి కాల్ ప్రారంభించండి.',
      goHomeButton: 'హోమ్‌కు వెళ్ళండి',
      statusAwaiting: 'పరిష్కారం కోసం వేచి ఉంది',
      statusFollowUpDue: 'తెరిచి ఉంది — ఫాలో-అప్ సమయం',
      statusResolved: 'మూసివేయబడింది / పరిష్కరించబడింది',
      levelBadge: (level) => `స్థాయి ${level}`,
      ticketPrefix: 'రిఫరెన్స్',
      followUpPrefix: 'ఫాలో-అప్',
      openReport: 'నివేదిక తెరవండి',
      markResolved: 'పరిష్కారమైంది',
      reopenCase: 'మళ్ళీ తెరవండి',
      runFollowUp: 'ఫాలో-అప్ కాల్ చేయండి',
      escalateButton: 'పై స్థాయికి పంపండి',
      deleteCase: 'తొలగించండి',
      onBehalfOf: (name) => `${name} తరపున`,
      amountLabel: 'మొత్తం',
    },
    escalation: {
      title: '3-దశల ఎస్కలేషన్ నిచ్చెన',
      subtitle: 'ఫాలో-అప్ తేదీ లోపు పరిష్కారం కాకపోతే తదుపరి స్థాయికి వెళ్ళండి.',
      currentStepBadge: 'ప్రస్తుతం',
      completedBadge: 'పూర్తయింది',
      step1Title: 'దశ 1 — హెల్ప్‌లైన్ / కస్టమర్ కేర్ (స్థాయి 1)',
      step1Desc: 'మొదటి హెల్ప్‌లైన్ కాల్ మరియు టికెట్ నమోదు.',
      step2Title: 'దశ 2 — నోడల్ ఆఫీసర్ / ఫిర్యాదు విభాగం (స్థాయి 2)',
      step2Desc: 'సమయానికి పరిష్కారం కాకపోతే నోడల్ విభాగానికి పంపండి.',
      step3TitleByScenario: {
        bank: 'దశ 3 — బ్యాంకింగ్ అంబుడ్స్‌మన్ (స్థాయి 3)',
        scholarship: 'దశ 3 — రాష్ట్ర / జాతీయ ఫిర్యాదు పోర్టల్ (స్థాయి 3)',
        dth: 'దశ 3 — వినియోగదారు & టెలికాం నియంత్రణ సంస్థ (స్థాయి 3)',
        general: 'దశ 3 — అంబుడ్స్‌మన్ / వినియోగదారు సంస్థ (స్థాయి 3)',
      },
      step3Desc: 'మీ టికెట్ నంబర్‌తో అధికారిక ఉన్నత స్థాయి ఫిర్యాదు.',
      guidanceHeading: (level) => `స్థాయి ${level} చర్య మార్గదర్శి & ముసాయిదా అంశాలు`,
      draftPointTicket: (ticket) => `రిఫరెన్స్ నంబర్ పేర్కొనండి: ${ticket}`,
      draftPointIssue: (summary) => `సమస్యను స్పష్టంగా చెప్పండి: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'పరిష్కార సమయం మరియు టికెట్ నంబర్‌ను నిర్ధారించుకోండి.'
          : level === 2
            ? 'స్థాయి 1 గడువు ముగిసిందని తెలిపి, నోడల్ ఆఫీసర్ తక్షణ సమీక్ష కోరండి.'
            : 'స్థాయి 1 మరియు స్థాయి 2 టికెట్ ఆధారంతో అధికారిక ఫిర్యాదు నమోదు చేయండి.',
      targetDeskLabel: 'ఎస్కలేషన్ విభాగం',
      advanceButton: (nextLevel) => `స్థాయి ${nextLevel} కు ఎస్కలేట్ చేయండి`,
      runLevelCall: (level) => `స్థాయి ${level} ఫాలో-అప్ కాల్ చేయండి`,
      maxLevelNote: 'మీరు గరిష్ట స్థాయి 3 — అధికారిక అంబుడ్స్‌మన్ / నియంత్రణ స్థాయిలో ఉన్నారు.',
      privacyNote: 'ప్రైవేట్ OTP, ఖాతా లేదా రిజిస్ట్రేషన్ నంబర్లు ఎప్పుడూ చేర్చబడవు.',
    },
  },

  'ta-IN': {
    report: {
      title: 'அழைப்புக்குப் பிந்தைய அறிக்கை',
      topicLabel: 'தலைப்பு',
      scenarioNames: {
        bank: 'வங்கி & பரிவர்த்தனை சிக்கல்',
        scholarship: 'உதவித்தொகை நிலை',
        dth: 'டிடிஎச் & டிவி சிக்னல்',
        general: 'வாடிக்கையாளர் சேவை',
      },
      durationLabel: 'அழைப்பு நேரம்',
      ticketLabel: 'டிக்கெட் / குறிப்பு எண்',
      notReleasedBadge: 'நிதி விடுவிக்கப்படவில்லை (7 நாட்களில் சோதனை)',
      followUpDateLabel: 'அடுத்த பின்தொடர்தல்',
      followUpWindow: (days, dateStr) => `${days} நாட்களில் (${dateStr})`,
      outcomeLabel: 'முடிவு சுருக்கம்',
      listenReport: 'அறிக்கையைக் கேளுங்கள்',
      stopSpeaking: 'நிறுத்து',
      speakingReport: 'அறிக்கை படிக்கப்படுகிறது...',
      autoSpeakLabel: 'திறக்கும்போது தானாகவே படி',
      speedLabel: 'வேகம்',
      saveAndViewCases: 'சேமித்து வழக்குகளில் பார்',
      startNewCall: 'புதிய அழைப்பைத் தொடங்கு',
      backToCases: 'வழக்குகளுக்குத் திரும்பு',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic} அழைப்பு அறிக்கை. குறிப்பு எண்: ${ticketText}. முடிவு: ${outcome}. மேல்முறையீட்டு நிலை ${level}. அடுத்த பின்தொடர்தல் ${days} நாட்களில், ${dateStr} அன்று.`,
    },
    cases: {
      title: 'சேமிக்கப்பட்ட வழக்குகள்',
      subtitle: 'உங்கள் அழைப்புகள், பின்தொடர்தல்கள் மற்றும் மேல்முறையீடுகள் இச்சாதனத்தில் இருக்கும்.',
      emptyTitle: 'சேமிக்கப்பட்ட வழக்குகள் இல்லை',
      emptySubtitle: 'அறிக்கைகளைப் பார்க்க முகப்பிலிருந்து அழைப்பைத் தொடங்குங்கள்.',
      goHomeButton: 'முகப்புக்குச் செல்',
      statusAwaiting: 'தீர்வுக்காகக் காத்திருக்கிறது',
      statusFollowUpDue: 'திறந்துள்ளது — பின்தொடர்தல் தேவை',
      statusResolved: 'முடிந்தது / தீர்க்கப்பட்டது',
      levelBadge: (level) => `நிலை ${level}`,
      ticketPrefix: 'குறிப்பு',
      followUpPrefix: 'பின்தொடர்தல்',
      openReport: 'அறிக்கை திற',
      markResolved: 'தீர்ந்தது எனக் குறி',
      reopenCase: 'மீண்டும் திற',
      runFollowUp: 'பின்தொடர்தல் அழைப்பு',
      escalateButton: 'மேல்நிலைப்படுத்து',
      deleteCase: 'நீக்கு',
      onBehalfOf: (name) => `${name} சார்பாக`,
      amountLabel: 'தொகை',
    },
    escalation: {
      title: '3-படி மேல்முறையீட்டு ஏணி',
      subtitle: 'பின்தொடர்தல் தேதிக்குள் தீர்வு கிடைக்காவிட்டால் அடுத்த நிலைக்குச் செல்லவும்.',
      currentStepBadge: 'தற்போது',
      completedBadge: 'முடிந்தது',
      step1Title: 'படி 1 — உதவி மையம் / வாடிக்கையாளர் சேவை (நிலை 1)',
      step1Desc: 'முதல் அழைப்பு மற்றும் டிக்கெட் பதிவு.',
      step2Title: 'படி 2 — நோடல் அதிகாரி / குறைதீர் பிரிவு (நிலை 2)',
      step2Desc: 'தீர்வு கிடைக்காவிட்டால் நோடல் பிரிவுக்கு அனுப்பவும்.',
      step3TitleByScenario: {
        bank: 'படி 3 — வங்கி ஆம்புட்ஸ்மேன் (நிலை 3)',
        scholarship: 'படி 3 — மாநில / தேசிய குறைதீர் தளம் (நிலை 3)',
        dth: 'படி 3 — நுகர்வோர் & தொலைத்தொடர்பு ஆணையம் (நிலை 3)',
        general: 'படி 3 — ஆம்புட்ஸ்மேன் / நுகர்வோர் ஆணையம் (நிலை 3)',
      },
      step3Desc: 'டிக்கெட் எண்ணுடன் முறையான ஒழுங்குமுறை புகார்.',
      guidanceHeading: (level) => `நிலை ${level} செயல் வழிகாட்டி & குறிப்புகள்`,
      draftPointTicket: (ticket) => `குறிப்பு எண்ணைக் குறிப்பிடவும்: ${ticket}`,
      draftPointIssue: (summary) => `பிரச்சனையைத் தெளிவாகக் கூறவும்: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'தீர்வு கால அளவையும் டிக்கெட் எண்ணையும் உறுதிப்படுத்தவும்.'
          : level === 2
            ? 'நிலை 1 கால அவகாசம் முடிந்ததைத் தெரிவித்து நோடல் அதிகாரியின் விரைவு ஆய்வைக் கோரவும்.'
            : 'நிலை 1 மற்றும் நிலை 2 டிக்கெட் அடிப்படையில் முறையான புகார் அளிக்கவும்.',
      targetDeskLabel: 'மேல்முறையீட்டுப் பிரிவு',
      advanceButton: (nextLevel) => `நிலை ${nextLevel}-க்கு உயர்த்து`,
      runLevelCall: (level) => `நிலை ${level} பின்தொடர்தல் அழைப்பு`,
      maxLevelNote: 'நீங்கள் உச்ச நிலை 3 — முறையான ஆம்புட்ஸ்மேன் நிலையில் உள்ளீர்கள்.',
      privacyNote: 'தனிப்பட்ட OTP, கணக்கு அல்லது பதிவு எண்கள் சேர்க்கப்படாது.',
    },
  },

  'bn-IN': {
    report: {
      title: 'কল-পরবর্তী রিপোর্ট',
      topicLabel: 'বিষয়',
      scenarioNames: {
        bank: 'ব্যাংক ও পেমেন্ট সমস্যা',
        scholarship: 'বৃত্তির অবস্থা',
        dth: 'ডিটিএইচ ও টিভি সিগন্যাল',
        general: 'গ্রাহক সহায়তা',
      },
      durationLabel: 'কলের সময়কাল',
      ticketLabel: 'টিকিট / রেফারেন্স নম্বর',
      notReleasedBadge: 'টাকা ছাড়া হয়নি (৭ দিনে পুনরায় পরীক্ষা)',
      followUpDateLabel: 'পরবর্তী ফলো-আপ',
      followUpWindow: (days, dateStr) => `${days} দিন পর (${dateStr})`,
      outcomeLabel: 'ফলাফলের সারসংক্ষেপ',
      listenReport: 'রিপোর্ট শুনুন',
      stopSpeaking: 'থামান',
      speakingReport: 'রিপোর্ট পড়া হচ্ছে...',
      autoSpeakLabel: 'খোলার সাথে সাথে স্বয়ংক্রিয়ভাবে পড়ুন',
      speedLabel: 'গতি',
      saveAndViewCases: 'সেভ করে কেস দেখুন',
      startNewCall: 'নতুন কল শুরু করুন',
      backToCases: 'কেস তালিকায় ফিরুন',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic}-এর কল রিপোর্ট। রেফারেন্স: ${ticketText}। ফলাফল: ${outcome}। এস্কেলেশন স্তর ${level}। পরবর্তী ফলো-আপ ${days} দিন পর, ${dateStr} তারিখে।`,
    },
    cases: {
      title: 'সংরক্ষিত কেস',
      subtitle: 'আপনার কল, ফলো-আপ এবং এস্কেলেশন ইতিহাস এই ডিভাইসে থাকে।',
      emptyTitle: 'এখনো কোনো কেস নেই',
      emptySubtitle: 'রিপোর্ট ও ফলো-আপ দেখতে হোম থেকে কল শুরু করুন।',
      goHomeButton: 'হোমে যান',
      statusAwaiting: 'সমাধানের অপেক্ষায়',
      statusFollowUpDue: 'খোলা — ফলো-আপ বাকি',
      statusResolved: 'বন্ধ / সমাধান হয়েছে',
      levelBadge: (level) => `স্তর ${level}`,
      ticketPrefix: 'রেফারেন্স',
      followUpPrefix: 'ফলো-আপ',
      openReport: 'রিপোর্ট খুলুন',
      markResolved: 'সমাধান হয়েছে',
      reopenCase: 'আবার খুলুন',
      runFollowUp: 'ফলো-আপ কল করুন',
      escalateButton: 'এস্কেলেট করুন',
      deleteCase: 'মুছুন',
      onBehalfOf: (name) => `${name}-এর পক্ষে`,
      amountLabel: 'পরিমাণ',
    },
    escalation: {
      title: '৩-ধাপের এস্কেলেশন সিঁড়ি',
      subtitle: 'নির্ধারিত তারিখের মধ্যে সমাধান না হলে পরবর্তী স্তরে যান।',
      currentStepBadge: 'বর্তমান',
      completedBadge: 'সম্পন্ন',
      step1Title: 'ধাপ ১ — হেল্পলাইন / কাস্টমার কেয়ার (স্তর ১)',
      step1Desc: 'প্রাথমিক হেল্পলাইন কল ও টিকিট নথিভুক্তি।',
      step2Title: 'ধাপ ২ — নোডাল অফিসার / অভিযোগ ডেস্ক (স্তর ২)',
      step2Desc: 'সমাধান না হলে সংস্থার নোডাল ডেস্কে পাঠান।',
      step3TitleByScenario: {
        bank: 'ধাপ ৩ — ব্যাংকিং ওম্বাডসম্যান (স্তর ৩)',
        scholarship: 'ধাপ ৩ — রাজ্য / জাতীয় অভিযোগ পোর্টাল (স্তর ৩)',
        dth: 'ধাপ ৩ — ভোক্তা ও টেলিকম নিয়ন্ত্রক কর্তৃপক্ষ (স্তর ৩)',
        general: 'ধাপ ৩ — ওম্বাডসম্যান / ভোক্তা কর্তৃপক্ষ (স্তর ৩)',
      },
      step3Desc: 'টিকিট নম্বরসহ আনুষ্ঠানিক নিয়ন্ত্রক অভিযোগ।',
      guidanceHeading: (level) => `স্তর ${level} নির্দেশিকা ও খসড়া পয়েন্ট`,
      draftPointTicket: (ticket) => `রেফারেন্স নম্বর উল্লেখ করুন: ${ticket}`,
      draftPointIssue: (summary) => `সমস্যাটি স্পষ্টভাবে বলুন: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'সমাধানের সময়সীমা ও টিকিট নম্বর নিশ্চিত করুন।'
          : level === 2
            ? 'স্তর ১-এর সময়সীমা পার হয়েছে জানিয়ে নোডাল অফিসারের জরুরি পর্যালোচনা চান।'
            : 'স্তর ১ ও স্তর ২-এর টিকিট রেফারেন্সসহ আনুষ্ঠানিক অভিযোগ জমা দিন।',
      targetDeskLabel: 'এস্কেলেশন ডেস্ক',
      advanceButton: (nextLevel) => `স্তর ${nextLevel}-এ উন্নীত করুন`,
      runLevelCall: (level) => `স্তর ${level} ফলো-আপ কল করুন`,
      maxLevelNote: 'আপনি সর্বোচ্চ স্তর ৩ — আনুষ্ঠানিক ওম্বাডসম্যান পর্যায়ে আছেন।',
      privacyNote: 'ব্যক্তিগত OTP, অ্যাকাউন্ট বা রেজিস্ট্রেশন নম্বর কখনোই যোগ করা হয় না।',
    },
  },

  'mr-IN': {
    report: {
      title: 'कॉलनंतरचा अहवाल',
      topicLabel: 'विषय',
      scenarioNames: {
        bank: 'बँक आणि पेमेंट समस्या',
        scholarship: 'शिष्यवृत्ती स्थिती',
        dth: 'डीटीएच आणि टीव्ही सिग्नल',
        general: 'ग्राहक सेवा',
      },
      durationLabel: 'कॉल कालावधी',
      ticketLabel: 'तिकीट / संदर्भ क्रमांक',
      notReleasedBadge: 'निधी वितरित नाही (७ दिवसांत तपासणी)',
      followUpDateLabel: 'पुढील फॉलो-अप',
      followUpWindow: (days, dateStr) => `${days} दिवसांत (${dateStr})`,
      outcomeLabel: 'निष्कर्षाचा सारांश',
      listenReport: 'अहवाल ऐका',
      stopSpeaking: 'थांबवा',
      speakingReport: 'अहवाल वाचत आहे...',
      autoSpeakLabel: 'उघडल्यावर अहवाल आपोआप ऐकवा',
      speedLabel: 'वेग',
      saveAndViewCases: 'सेव्ह करा आणि केस पहा',
      startNewCall: 'नवीन कॉल सुरू करा',
      backToCases: 'केसेसकडे परत जा',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic} चा कॉल अहवाल. संदर्भ: ${ticketText}. निष्कर्ष: ${outcome}. एस्केलेशन स्तर ${level}. पुढील फॉलो-अप ${days} दिवसांत, ${dateStr} रोजी आहे.`,
    },
    cases: {
      title: 'जतन केलेल्या केसेस',
      subtitle: 'तुमचे कॉल, फॉलो-अप आणि एस्केलेशन इतिहास या डिव्हाइसवर राहतो.',
      emptyTitle: 'अद्याप कोणतीही केस नाही',
      emptySubtitle: 'अहवाल व फॉलो-अप पाहण्यासाठी होमवरून कॉल सुरू करा.',
      goHomeButton: 'होमवर जा',
      statusAwaiting: 'निराकरणाची प्रतीक्षा',
      statusFollowUpDue: 'खुली — फॉलो-अप बाकी',
      statusResolved: 'बंद / सुटलेली',
      levelBadge: (level) => `स्तर ${level}`,
      ticketPrefix: 'संदर्भ',
      followUpPrefix: 'फॉलो-अप',
      openReport: 'अहवाल पहा',
      markResolved: 'सुटले म्हणून नोंदवा',
      reopenCase: 'पुन्हा उघडा',
      runFollowUp: 'फॉलो-अप कॉल करा',
      escalateButton: 'पुढे पाठवा',
      deleteCase: 'काढा',
      onBehalfOf: (name) => `${name} यांच्या वतीने`,
      amountLabel: 'रक्कम',
    },
    escalation: {
      title: '३-टप्प्यांची एस्केलेशन शिडी',
      subtitle: 'फॉलो-अप तारखेपर्यंत उपाय न मिळाल्यास पुढील स्तरावर जा.',
      currentStepBadge: 'सध्याचे',
      completedBadge: 'पूर्ण',
      step1Title: 'टप्पा १ — हेल्पलाइन / कस्टमर केअर (स्तर १)',
      step1Desc: 'पहिले हेल्पलाइन कॉल आणि तिकीट नोंदणी.',
      step2Title: 'टप्पा २ — नोडल अधिकारी / तक्रार विभाग (स्तर २)',
      step2Desc: 'निराकरण न झाल्यास संस्थेच्या नोडल विभागाकडे पाठवा.',
      step3TitleByScenario: {
        bank: 'टप्पा ३ — बँकिंग लोकपाल (स्तर ३)',
        scholarship: 'टप्पा ३ — राज्य / राष्ट्रीय तक्रार पोर्टल (स्तर ३)',
        dth: 'टप्पा ३ — ग्राहक व दूरसंचार नियामक प्राधिकरण (स्तर ३)',
        general: 'टप्पा ३ — लोकपाल / ग्राहक प्राधिकरण (स्तर ३)',
      },
      step3Desc: 'तिकीट क्रमांकासह औपचारिक नियामक तक्रार.',
      guidanceHeading: (level) => `स्तर ${level} कृती मार्गदर्शक व मसुदा मुद्दे`,
      draftPointTicket: (ticket) => `संदर्भ क्रमांक नमूद करा: ${ticket}`,
      draftPointIssue: (summary) => `समस्या स्पष्ट मांडा: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'उपायाची मुदत आणि तिकीट क्रमांक निश्चित करा.'
          : level === 2
            ? 'स्तर १ ची मुदत संपल्याचे सांगून नोडल अधिकाऱ्यांकडून तात्काळ तपासणीची मागणी करा.'
            : 'स्तर १ व स्तर २ तिकीट संदर्भासह औपचारिक तक्रार दाखल करा.',
      targetDeskLabel: 'एस्केलेशन विभाग',
      advanceButton: (nextLevel) => `स्तर ${nextLevel} वर एस्केलेट करा`,
      runLevelCall: (level) => `स्तर ${level} फॉलो-अप कॉल करा`,
      maxLevelNote: 'तुम्ही सर्वोच्च स्तर ३ — औपचारिक लोकपाल टप्प्यावर आहात.',
      privacyNote: 'खाजगी OTP, खाते किंवा नोंदणी क्रमांक कधीही समाविष्ट केले जात नाहीत.',
    },
  },

  'gu-IN': {
    report: {
      title: 'કૉલ પછીનો રિપોર્ટ',
      topicLabel: 'વિષય',
      scenarioNames: {
        bank: 'બેંક અને ચુકવણી સમસ્યા',
        scholarship: 'શિષ્યવૃત્તિ સ્થિતિ',
        dth: 'ડીટીએચ અને ટીવી સિગ્નલ',
        general: 'ગ્રાહક સહાય',
      },
      durationLabel: 'કૉલ સમયગાળો',
      ticketLabel: 'ટિકિટ / સંદર્ભ નંબર',
      notReleasedBadge: 'રકમ છૂટી થઈ નથી (7 દિવસમાં તપાસ)',
      followUpDateLabel: 'આગામી ફોલો-અપ',
      followUpWindow: (days, dateStr) => `${days} દિવસમાં (${dateStr})`,
      outcomeLabel: 'પરિણામનો સારાંશ',
      listenReport: 'રિપોર્ટ સાંભળો',
      stopSpeaking: 'રોકો',
      speakingReport: 'રિપોર્ટ વંચાઈ રહ્યો છે...',
      autoSpeakLabel: 'ખોલતા જ રિપોર્ટ આપમેળે સાંભળો',
      speedLabel: 'ગતિ',
      saveAndViewCases: 'સેવ કરો અને કેસ જુઓ',
      startNewCall: 'નવો કૉલ શરૂ કરો',
      backToCases: 'કેસ પર પાછા જાઓ',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic} નો કૉલ રિપોર્ટ. સંદર્ભ: ${ticketText}. પરિણામ: ${outcome}. એસ્કેલેશન સ્તર ${level}. આગામી ફોલો-અપ ${days} દિવસમાં, ${dateStr} ના રોજ છે.`,
    },
    cases: {
      title: 'સાચવેલા કેસ',
      subtitle: 'તમારા કૉલ, ફોલો-અપ અને એસ્કેલેશન ઇતિહાસ આ ઉપકરણમાં જ રહે છે.',
      emptyTitle: 'હજી કોઈ કેસ નથી',
      emptySubtitle: 'રિપોર્ટ અને ફોલો-અપ જોવા માટે હોમ પરથી કૉલ શરૂ કરો.',
      goHomeButton: 'હોમ પર જાઓ',
      statusAwaiting: 'ઉકેલની રાહ જોવાઈ રહી છે',
      statusFollowUpDue: 'ખુલ્લો — ફોલો-અપ બાકી',
      statusResolved: 'બંધ / ઉકેલાઈ ગયો',
      levelBadge: (level) => `સ્તર ${level}`,
      ticketPrefix: 'સંદર્ભ',
      followUpPrefix: 'ફોલો-અપ',
      openReport: 'રિપોર્ટ ખોલો',
      markResolved: 'ઉકેલાયો',
      reopenCase: 'ફરી ખોલો',
      runFollowUp: 'ફોલો-અપ કૉલ કરો',
      escalateButton: 'આગળ વધારો',
      deleteCase: 'દૂર કરો',
      onBehalfOf: (name) => `${name} વતી`,
      amountLabel: 'રકમ',
    },
    escalation: {
      title: '3-પગલાંની એસ્કેલેશન સીડી',
      subtitle: 'ફોલો-અપ તારીખ સુધી ઉકેલ ન આવે તો આગળના સ્તર પર જાઓ.',
      currentStepBadge: 'હાલનું',
      completedBadge: 'પૂર્ણ',
      step1Title: 'પગલું 1 — હેલ્પલાઇન / કસ્ટમર કેર (સ્તર 1)',
      step1Desc: 'પ્રારંભિક હેલ્પલાઇન કૉલ અને ટિકિટ નોંધણી.',
      step2Title: 'પગલું 2 — નોડલ અધિકારી / ફરિયાદ ડેસ્ક (સ્તર 2)',
      step2Desc: 'ઉકેલ ન આવે તો સંસ્થાના નોડલ ડેસ્ક પર મોકલો.',
      step3TitleByScenario: {
        bank: 'પગલું 3 — બેંકિંગ લોકપાલ (સ્તર 3)',
        scholarship: 'પગલું 3 — રાજ્ય / રાષ્ટ્રીય ફરિયાદ પોર્ટલ (સ્તર 3)',
        dth: 'પગલું 3 — ગ્રાહક અને ટેલિકોમ નિયામક સત્તામંડળ (સ્તર 3)',
        general: 'પગલું 3 — લોકપાલ / ગ્રાહક સત્તામંડળ (સ્તર 3)',
      },
      step3Desc: 'ટિકિટ નંબર સાથે ઔપચારિક નિયામક ફરિયાદ.',
      guidanceHeading: (level) => `સ્તર ${level} કાર્ય માર્ગદર્શિકા અને મુદ્દા`,
      draftPointTicket: (ticket) => `સંદર્ભ નંબર જણાવો: ${ticket}`,
      draftPointIssue: (summary) => `સમસ્યા સ્પષ્ટ જણાવો: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'ઉકેલની સમયમર્યાદા અને ટિકિટ નંબરની પુષ્ટિ કરો.'
          : level === 2
            ? 'સ્તર 1 ની સમયમર્યાદા વીતી ગઈ હોવાનું જણાવી નોડલ અધિકારીની ત્વરિત સમીક્ષા માંગો.'
            : 'સ્તર 1 અને સ્તર 2 ના ટિકિટ સંદર્ભ સાથે ઔપચારિક ફરિયાદ નોંધાવો.',
      targetDeskLabel: 'એસ્કેલેશન ડેસ્ક',
      advanceButton: (nextLevel) => `સ્તર ${nextLevel} પર એસ્કેલેટ કરો`,
      runLevelCall: (level) => `સ્તર ${level} ફોલો-અપ કૉલ કરો`,
      maxLevelNote: 'તમે ઉચ્ચતમ સ્તર 3 — ઔપચારિક લોકપાલ તબક્કા પર છો.',
      privacyNote: 'ખાનગી OTP, ખાતા કે નોંધણી નંબર ક્યારેય ઉમેરાતા નથી.',
    },
  },

  'kn-IN': {
    report: {
      title: 'ಕರೆ ನಂತರದ ವರದಿ',
      topicLabel: 'ವಿಷಯ',
      scenarioNames: {
        bank: 'ಬ್ಯಾಂಕ್ ಮತ್ತು ಪಾವತಿ ಸಮಸ್ಯೆ',
        scholarship: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಸ್ಥಿತಿ',
        dth: 'ಡಿಟಿಎಚ್ ಮತ್ತು ಟಿವಿ ಸಿಗ್ನಲ್',
        general: 'ಗ್ರಾಹಕ ಬೆಂಬಲ',
      },
      durationLabel: 'ಕರೆ ಅವಧಿ',
      ticketLabel: 'ಟಿಕೆಟ್ / ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ',
      notReleasedBadge: 'ಹಣ ಬಿಡುಗಡೆಯಾಗಿಲ್ಲ (7 ದಿನಗಳಲ್ಲಿ ಪರಿಶೀಲನೆ)',
      followUpDateLabel: 'ಮುಂದಿನ ಫಾಲೋ-ಅಪ್',
      followUpWindow: (days, dateStr) => `${days} ದಿನಗಳಲ್ಲಿ (${dateStr})`,
      outcomeLabel: 'ಫಲಿತಾಂಶದ ಸಾರಾಂಶ',
      listenReport: 'ವರದಿಯನ್ನು ಕೇಳಿ',
      stopSpeaking: 'ನಿಲ್ಲಿಸಿ',
      speakingReport: 'ವರದಿ ಓದಲಾಗುತ್ತಿದೆ...',
      autoSpeakLabel: 'ತೆರೆದ ತಕ್ಷಣ ವರದಿಯನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕೇಳಿ',
      speedLabel: 'ವೇಗ',
      saveAndViewCases: 'ಉಳಿಸಿ ಮತ್ತು ಕೇಸುಗಳನ್ನು ನೋಡಿ',
      startNewCall: 'ಹೊಸ ಕರೆ ಪ್ರಾರಂಭಿಸಿ',
      backToCases: 'ಕೇಸುಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic} ಕರೆ ವರದಿ. ಉಲ್ಲೇಖ: ${ticketText}. ಫಲಿತಾಂಶ: ${outcome}. ಎಸ್ಕಲೇಶನ್ ಹಂತ ${level}. ಮುಂದಿನ ಫಾಲೋ-ಅಪ್ ${days} ದಿನಗಳಲ್ಲಿ, ${dateStr} ರಂದು ಇರುತ್ತದೆ.`,
    },
    cases: {
      title: 'ಉಳಿಸಿದ ಕೇಸುಗಳು',
      subtitle: 'ನಿಮ್ಮ ಕರೆಗಳು, ಫಾಲೋ-ಅಪ್‌ಗಳು ಮತ್ತು ಎಸ್ಕಲೇಶನ್ ವಿವರಗಳು ಈ ಸಾಧನದಲ್ಲಿರುತ್ತವೆ.',
      emptyTitle: 'ಇನ್ನೂ ಯಾವುದೇ ಕೇಸುಗಳಿಲ್ಲ',
      emptySubtitle: 'ವರದಿಗಳು ಮತ್ತು ಫಾಲೋ-ಅಪ್‌ಗಳನ್ನು ನೋಡಲು ಹೋಮ್‌ನಿಂದ ಕರೆ ಪ್ರಾರಂಭಿಸಿ.',
      goHomeButton: 'ಹೋಮ್‌ಗೆ ಹೋಗಿ',
      statusAwaiting: 'ಪರಿಹಾರಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ',
      statusFollowUpDue: 'ತೆರೆದಿದೆ — ಫಾಲೋ-ಅಪ್ ಬಾಕಿ ಇದೆ',
      statusResolved: 'ಮುಚ್ಚಲಾಗಿದೆ / ಪರಿಹಾರವಾಗಿದೆ',
      levelBadge: (level) => `ಹಂತ ${level}`,
      ticketPrefix: 'ಉಲ್ಲೇಖ',
      followUpPrefix: 'ಫಾಲೋ-ಅಪ್',
      openReport: 'ವರದಿ ತೆರೆಯಿರಿ',
      markResolved: 'ಪರಿಹಾರವಾಗಿದೆ',
      reopenCase: 'ಮತ್ತೆ ತೆರೆಯಿರಿ',
      runFollowUp: 'ಫಾಲೋ-ಅಪ್ ಕರೆ ಮಾಡಿ',
      escalateButton: 'ಮೇಲ್ದರ್ಜೆಗೆ ಏರಿಸಿ',
      deleteCase: 'ತೆಗೆದುಹಾಕಿ',
      onBehalfOf: (name) => `${name} ಪರವಾಗಿ`,
      amountLabel: 'ಮೊತ್ತ',
    },
    escalation: {
      title: '3-ಹಂತದ ಎಸ್ಕಲೇಶನ್ ಏಣಿ',
      subtitle: 'ಫಾಲೋ-ಅಪ್ ದಿನಾಂಕದೊಳಗೆ ಪರಿಹಾರ ಸಿಗದಿದ್ದರೆ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗಿ.',
      currentStepBadge: 'ಪ್ರಸ್ತುತ',
      completedBadge: 'ಪೂರ್ಣ',
      step1Title: 'ಹಂತ 1 — ಸಹಾಯವಾಣಿ / ಕಸ್ಟಮರ್ ಕೇರ್ (ಹಂತ 1)',
      step1Desc: 'ಮೊದಲ ಸಹಾಯವಾಣಿ ಕರೆ ಮತ್ತು ಟಿಕೆಟ್ ದಾಖಲಾತಿ.',
      step2Title: 'ಹಂತ 2 — ನೋಡಲ್ ಅಧಿಕಾರಿ / ದೂರು ವಿಭಾಗ (ಹಂತ 2)',
      step2Desc: 'ಪರಿಹಾರವಾಗದಿದ್ದರೆ ನೋಡಲ್ ಅಧಿಕಾರಿಗೆ ಕಳುಹಿಸಿ.',
      step3TitleByScenario: {
        bank: 'ಹಂತ 3 — ಬ್ಯಾಂಕಿಂಗ್ ಒಂಬುಡ್ಸ್‌ಮನ್ (ಹಂತ 3)',
        scholarship: 'ಹಂತ 3 — ರಾಜ್ಯ / ರಾಷ್ಟ್ರೀಯ ದೂರು ಪೋರ್ಟಲ್ (ಹಂತ 3)',
        dth: 'ಹಂತ 3 — ಗ್ರಾಹಕ ಮತ್ತು ಟೆಲಿಕಾಂ ನಿಯಂತ್ರಣ ಪ್ರಾಧಿಕಾರ (ಹಂತ 3)',
        general: 'ಹಂತ 3 — ಒಂಬುಡ್ಸ್‌ಮನ್ / ಗ್ರಾಹಕ ಪ್ರಾಧಿಕಾರ (ಹಂತ 3)',
      },
      step3Desc: 'ಟಿಕೆಟ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಅಧಿಕೃತ ನಿಯಂತ್ರಣ ದೂರು.',
      guidanceHeading: (level) => `ಹಂತ ${level} ಕ್ರಮ ಮಾರ್ಗದರ್ಶಿ ಮತ್ತು ಕರಡು ಅಂಶಗಳು`,
      draftPointTicket: (ticket) => `ಉಲ್ಲೇಖ ಸಂಖ್ಯೆಯನ್ನು ತಿಳಿಸಿ: ${ticket}`,
      draftPointIssue: (summary) => `ಸಮಸ್ಯೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'ಪರಿಹಾರದ ಕಾಲಮಿತಿ ಮತ್ತು ಟಿಕೆಟ್ ಸಂಖ್ಯೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.'
          : level === 2
            ? 'ಹಂತ 1 ಗಡುವು ಮೀರಿದೆ ಎಂದು ತಿಳಿಸಿ ನೋಡಲ್ ಅಧಿಕಾರಿಯ ತುರ್ತು ಪರಿಶೀಲನೆ ಕೋರಿ.'
            : 'ಹಂತ 1 ಮತ್ತು ಹಂತ 2 ಟಿಕೆಟ್ ಉಲ್ಲೇಖದೊಂದಿಗೆ ಅಧಿಕೃತ ದೂರು ಸಲ್ಲಿಸಿ.',
      targetDeskLabel: 'ಎಸ್ಕಲೇಶನ್ ವಿಭಾಗ',
      advanceButton: (nextLevel) => `ಹಂತ ${nextLevel} ಕ್ಕೆ ಎಸ್ಕಲೇಟ್ ಮಾಡಿ`,
      runLevelCall: (level) => `ಹಂತ ${level} ಫಾಲೋ-ಅಪ್ ಕರೆ ಮಾಡಿ`,
      maxLevelNote: 'ನೀವು ಗರಿಷ್ಠ ಹಂತ 3 — ಅಧಿಕೃತ ಒಂಬುಡ್ಸ್‌ಮನ್ ಹಂತದಲ್ಲಿದ್ದೀರಿ.',
      privacyNote: 'ಖಾಸಗಿ OTP, ಖಾತೆ ಅಥವಾ ನೋಂದಣಿ ಸಂಖ್ಯೆಗಳನ್ನು ಎಂದಿಗೂ ಸೇರಿಸಲಾಗುವುದಿಲ್ಲ.',
    },
  },

  'ml-IN': {
    report: {
      title: 'കോളിന് ശേഷമുള്ള റിപ്പോർട്ട്',
      topicLabel: 'വിഷയം',
      scenarioNames: {
        bank: 'ബാങ്ക് & പേയ്‌മെന്റ് പ്രശ്നം',
        scholarship: 'സ്കോളർഷിപ്പ് നില',
        dth: 'ഡിടിഎച്ച് & ടിവി സിഗ്നൽ',
        general: 'കസ്റ്റമർ സപ്പോർട്ട്',
      },
      durationLabel: 'കോൾ ദൈർഘ്യം',
      ticketLabel: 'ടിക്കറ്റ് / റഫറൻസ് നമ്പർ',
      notReleasedBadge: 'തുക അനുവദിച്ചിട്ടില്ല (7 ദിവസത്തിൽ പരിശോധന)',
      followUpDateLabel: 'അടുത്ത ഫോളോ-അപ്പ്',
      followUpWindow: (days, dateStr) => `${days} ദിവസത്തിനുള്ളിൽ (${dateStr})`,
      outcomeLabel: 'ഫലത്തിന്റെ സംഗ്രഹം',
      listenReport: 'റിപ്പോർട്ട് കേൾക്കുക',
      stopSpeaking: 'നിർത്തുക',
      speakingReport: 'റിപ്പോർട്ട് വായിക്കുന്നു...',
      autoSpeakLabel: 'തുറക്കുമ്പോൾ റിപ്പോർട്ട് സ്വയം വായിക്കുക',
      speedLabel: 'വേഗത',
      saveAndViewCases: 'സേവ് ചെയ്ത് കേസുകൾ കാണുക',
      startNewCall: 'പുതിയ കോൾ തുടങ്ങുക',
      backToCases: 'കേസുകളിലേക്ക് മടങ്ങുക',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic} കോൾ റിപ്പോർട്ട്. റഫറൻസ്: ${ticketText}. ഫലം: ${outcome}. എസ്കലേഷൻ തലം ${level}. അടുത്ത ഫോളോ-അപ്പ് ${days} ദിവസത്തിനുള്ളിൽ, ${dateStr} തീയതിയിൽ.`,
    },
    cases: {
      title: 'സേവ് ചെയ്ത കേസുകൾ',
      subtitle: 'നിങ്ങളുടെ കോളുകളും ഫോളോ-അപ്പുകളും ഈ ഉപകരണത്തിൽ സൂക്ഷിക്കുന്നു.',
      emptyTitle: 'ഇതുവരെ കേസുകളൊന്നുമില്ല',
      emptySubtitle: 'റിപ്പോർട്ടുകളും ഫോളോ-അപ്പുകളും കാണാൻ ഹോമിൽ നിന്ന് കോൾ തുടങ്ങുക.',
      goHomeButton: 'ഹോമിലേക്ക് പോകുക',
      statusAwaiting: 'പരിഹാരത്തിനായി കാത്തിരിക്കുന്നു',
      statusFollowUpDue: 'തുറന്നിരിക്കുന്നു — ഫോളോ-അപ്പ് സമയം',
      statusResolved: 'അടച്ചു / പരിഹരിച്ചു',
      levelBadge: (level) => `തലം ${level}`,
      ticketPrefix: 'റഫറൻസ്',
      followUpPrefix: 'ഫോളോ-അപ്പ്',
      openReport: 'റിപ്പോർട്ട് തുറക്കുക',
      markResolved: 'പരിഹരിച്ചു',
      reopenCase: 'വീണ്ടും തുറക്കുക',
      runFollowUp: 'ഫോളോ-അപ്പ് കോൾ',
      escalateButton: 'ഉയർത്തുക',
      deleteCase: 'നീക്കം ചെയ്യുക',
      onBehalfOf: (name) => `${name}-ന് വേണ്ടി`,
      amountLabel: 'തുക',
    },
    escalation: {
      title: '3-ഘട്ട എസ്കലേഷൻ പടികൾ',
      subtitle: 'ഫോളോ-അപ്പ് തീയതിക്കുള്ളിൽ പരിഹാരമായില്ലെങ്കിൽ അടുത്ത ഘട്ടത്തിലേക്ക് പോകുക.',
      currentStepBadge: 'നിലവിൽ',
      completedBadge: 'പൂർത്തിയായി',
      step1Title: 'ഘട്ടം 1 — ഹെൽപ്പ്ലൈൻ / കസ്റ്റമർ കെയർ (തലം 1)',
      step1Desc: 'ആദ്യ ഹെൽപ്പ്ലൈൻ കോളും ടിക്കറ്റ് രജിസ്ട്രേഷനും.',
      step2Title: 'ഘട്ടം 2 — നോഡൽ ഓഫീസർ / പരാതി വിഭാഗം (തലം 2)',
      step2Desc: 'പരിഹാരമായില്ലെങ്കിൽ നോഡൽ ഓഫീസർക്ക് കൈമാറുക.',
      step3TitleByScenario: {
        bank: 'ഘട്ടം 3 — ബാങ്കിംഗ് ഓംബുഡ്‌സ്മാൻ (തലം 3)',
        scholarship: 'ഘട്ടം 3 — സംസ്ഥാന / ദേശീയ പരാതി പോർട്ടൽ (തലം 3)',
        dth: 'ഘട്ടം 3 — ഉപഭോക്തൃ & ടെലികോം അതോറിറ്റി (തലം 3)',
        general: 'ഘട്ടം 3 — ഓംബുഡ്‌സ്മാൻ / ഉപഭോക്തൃ അതോറിറ്റി (തലം 3)',
      },
      step3Desc: 'ടിക്കറ്റ് നമ്പറുമായി ഔദ്യോഗിക പരാതി സമർപ്പിക്കൽ.',
      guidanceHeading: (level) => `തലം ${level} പ്രവർത്തന മാർഗ്ഗനിർദ്ദേശവും പോയിന്റുകളും`,
      draftPointTicket: (ticket) => `റഫറൻസ് നമ്പർ നൽകുക: ${ticket}`,
      draftPointIssue: (summary) => `പ്രശ്നം വ്യക്തമാക്കുക: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'പരിഹാര സമയപരിധിയും ടിക്കറ്റ് നമ്പറും ഉറപ്പാക്കുക.'
          : level === 2
            ? 'തലം 1 സമയപരിധി കഴിഞ്ഞതായി അറിയിച്ച് നോഡൽ ഓഫീസറുടെ അടിയന്തര പരിശോധന ആവശ്യപ്പെടുക.'
            : 'തലം 1, തലം 2 ടിക്കറ്റ് റഫറൻസോടെ ഔദ്യോഗിക പരാതി നൽകുക.',
      targetDeskLabel: 'എസ്കലേഷൻ വിഭാഗം',
      advanceButton: (nextLevel) => `തലം ${nextLevel}-ലേക്ക് ഉയർത്തുക`,
      runLevelCall: (level) => `തലം ${level} ഫോളോ-അപ്പ് കോൾ ചെയ്യുക`,
      maxLevelNote: 'നിങ്ങൾ ഏറ്റവും ഉയർന്ന തലം 3 — ഔദ്യോഗിക ഓംബുഡ്‌സ്മാൻ ഘട്ടത്തിലാണ്.',
      privacyNote: 'സ്വകാര്യ OTP, അക്കൗണ്ട് അല്ലെങ്കിൽ രജിസ്ട്രേഷൻ നമ്പറുകൾ ഒരിക്കലും ഉൾപ്പെടുത്തില്ല.',
    },
  },

  'pa-IN': {
    report: {
      title: 'ਕਾਲ ਤੋਂ ਬਾਅਦ ਦੀ ਰਿਪੋਰਟ',
      topicLabel: 'ਵਿਸ਼ਾ',
      scenarioNames: {
        bank: 'ਬੈਂਕ ਅਤੇ ਭੁਗਤਾਨ ਸਮੱਸਿਆ',
        scholarship: 'ਵਜ਼ੀਫ਼ਾ ਸਥਿਤੀ',
        dth: 'ਡੀਟੀਐਚ ਅਤੇ ਟੀਵੀ ਸਿਗਨਲ',
        general: 'ਗਾਹਕ ਸਹਾਇਤਾ',
      },
      durationLabel: 'ਕਾਲ ਦੀ ਮਿਆਦ',
      ticketLabel: 'ਟਿਕਟ / ਹਵਾਲਾ ਨੰਬਰ',
      notReleasedBadge: 'ਪੈਸੇ ਜਾਰੀ ਨਹੀਂ ਹੋਏ (7 ਦਿਨਾਂ ਵਿੱਚ ਜਾਂਚ)',
      followUpDateLabel: 'ਅਗਲਾ ਫ਼ਾਲੋ-ਅੱਪ',
      followUpWindow: (days, dateStr) => `${days} ਦਿਨਾਂ ਵਿੱਚ (${dateStr})`,
      outcomeLabel: 'ਨਤੀਜੇ ਦਾ ਸਾਰ',
      listenReport: 'ਰਿਪੋਰਟ ਸੁਣੋ',
      stopSpeaking: 'ਰੋਕੋ',
      speakingReport: 'ਰਿਪੋਰਟ ਪੜ੍ਹੀ ਜਾ ਰਹੀ ਹੈ...',
      autoSpeakLabel: 'ਖੁੱਲ੍ਹਣ ਤੇ ਰਿਪੋਰਟ ਆਪਣੇ-ਆਪ ਸੁਣਾਓ',
      speedLabel: 'ਰਫ਼ਤਾਰ',
      saveAndViewCases: 'ਸੇਵ ਕਰੋ ਅਤੇ ਕੇਸ ਦੇਖੋ',
      startNewCall: 'ਨਵੀਂ ਕਾਲ ਸ਼ੁਰੂ ਕਰੋ',
      backToCases: 'ਕੇਸਾਂ ਤੇ ਵਾਪਸ ਜਾਓ',
      buildSpokenReport: ({ org, topic, ticketText, outcome, days, dateStr, level }) =>
        `${org}, ${topic} ਦੀ ਕਾਲ ਰਿਪੋਰਟ। ਹਵਾਲਾ: ${ticketText}। ਨਤੀਜਾ: ${outcome}। ਐਸਕੇਲੇਸ਼ਨ ਪੱਧਰ ${level}। ਅਗਲਾ ਫ਼ਾਲੋ-ਅੱਪ ${days} ਦਿਨਾਂ ਵਿੱਚ, ${dateStr} ਨੂੰ ਹੈ।`,
    },
    cases: {
      title: 'ਸੰਭਾਲੇ ਗਏ ਕੇਸ',
      subtitle: 'ਤੁਹਾਡੀਆਂ ਕਾਲਾਂ, ਫ਼ਾਲੋ-ਅੱਪ ਅਤੇ ਐਸਕੇਲੇਸ਼ਨ ਇਤਿਹਾਸ ਇਸ ਡਿਵਾਈਸ ਤੇ ਰਹਿੰਦਾ ਹੈ।',
      emptyTitle: 'ਅਜੇ ਕੋਈ ਕੇਸ ਨਹੀਂ ਹੈ',
      emptySubtitle: 'ਰਿਪੋਰਟਾਂ ਅਤੇ ਫ਼ਾਲੋ-ਅੱਪ ਦੇਖਣ ਲਈ ਹੋਮ ਤੋਂ ਕਾਲ ਸ਼ੁਰੂ ਕਰੋ।',
      goHomeButton: 'ਹੋਮ ਤੇ ਜਾਓ',
      statusAwaiting: 'ਹੱਲ ਦੀ ਉਡੀਕ',
      statusFollowUpDue: 'ਖੁੱਲ੍ਹਾ — ਫ਼ਾਲੋ-ਅੱਪ ਬਾਕੀ',
      statusResolved: 'ਬੰਦ / ਹੱਲ ਹੋ ਗਿਆ',
      levelBadge: (level) => `ਪੱਧਰ ${level}`,
      ticketPrefix: 'ਹਵਾਲਾ',
      followUpPrefix: 'ਫ਼ਾਲੋ-ਅੱਪ',
      openReport: 'ਰਿਪੋਰਟ ਖੋਲ੍ਹੋ',
      markResolved: 'ਹੱਲ ਹੋਇਆ',
      reopenCase: 'ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ',
      runFollowUp: 'ਫ਼ਾਲੋ-ਅੱਪ ਕਾਲ ਕਰੋ',
      escalateButton: 'ਅੱਗੇ ਵਧਾਓ',
      deleteCase: 'ਹਟਾਓ',
      onBehalfOf: (name) => `${name} ਵੱਲੋਂ`,
      amountLabel: 'ਰਕਮ',
    },
    escalation: {
      title: '3-ਪੜਾਵੀ ਐਸਕੇਲੇਸ਼ਨ ਪੌੜੀ',
      subtitle: 'ਜੇ ਫ਼ਾਲੋ-ਅੱਪ ਮਿਤੀ ਤੱਕ ਹੱਲ ਨਾ ਮਿਲੇ ਤਾਂ ਅਗਲੇ ਪੱਧਰ ਤੇ ਜਾਓ।',
      currentStepBadge: 'ਮੌਜੂਦਾ',
      completedBadge: 'ਪੂਰਾ',
      step1Title: 'ਪੜਾਅ 1 — ਹੈਲਪਲਾਈਨ / ਕਸਟਮਰ ਕੇਅਰ (ਪੱਧਰ 1)',
      step1Desc: 'ਸ਼ੁਰੂਆਤੀ ਹੈਲਪਲਾਈਨ ਕਾਲ ਅਤੇ ਟਿਕਟ ਦਰਜ ਕਰਨਾ।',
      step2Title: 'ਪੜਾਅ 2 — ਨੋਡਲ ਅਧਿਕਾਰੀ / ਸ਼ਿਕਾਇਤ ਡੈਸਕ (ਪੱਧਰ 2)',
      step2Desc: 'ਹੱਲ ਨਾ ਹੋਣ ਤੇ ਸੰਸਥਾ ਦੇ ਨੋਡਲ ਡੈਸਕ ਕੋਲ ਭੇਜੋ।',
      step3TitleByScenario: {
        bank: 'ਪੜਾਅ 3 — ਬੈਂਕਿੰਗ ਲੋਕਪਾਲ (ਪੱਧਰ 3)',
        scholarship: 'ਪੜਾਅ 3 — ਰਾਜ / ਰਾਸ਼ਟਰੀ ਸ਼ਿਕਾਇਤ ਪੋਰਟਲ (ਪੱਧਰ 3)',
        dth: 'ਪੜਾਅ 3 — ਖਪਤਕਾਰ ਅਤੇ ਟੈਲੀਕਾਮ ਅਥਾਰਟੀ (ਪੱਧਰ 3)',
        general: 'ਪੜਾਅ 3 — ਲੋਕਪਾਲ / ਖਪਤਕਾਰ ਅਥਾਰਟੀ (ਪੱਧਰ 3)',
      },
      step3Desc: 'ਟਿਕਟ ਨੰਬਰ ਸਮੇਤ ਰਸਮੀ ਰੈਗੂਲੇਟਰੀ ਸ਼ਿਕਾਇਤ।',
      guidanceHeading: (level) => `ਪੱਧਰ ${level} ਕਾਰਵਾਈ ਗਾਈਡ ਅਤੇ ਮੁੱਖ ਨੁਕਤੇ`,
      draftPointTicket: (ticket) => `ਹਵਾਲਾ ਨੰਬਰ ਦੱਸੋ: ${ticket}`,
      draftPointIssue: (summary) => `ਸਮੱਸਿਆ ਸਪੱਸ਼ਟ ਦੱਸੋ: ${summary}`,
      draftPointAction: (level) =>
        level === 1
          ? 'ਹੱਲ ਕਰਨ ਦੀ ਸਮਾਂ-ਸੀਮਾ ਅਤੇ ਟਿਕਟ ਨੰਬਰ ਦੀ ਪੁਸ਼ਟੀ ਲਓ।'
          : level === 2
            ? 'ਦੱਸੋ ਕਿ ਪੱਧਰ 1 ਦੀ ਮਿਆਦ ਲੰਘ ਚੁੱਕੀ ਹੈ; ਨੋਡਲ ਅਧਿਕਾਰੀ ਤੋਂ ਤੁਰੰਤ ਸਮੀਖਿਆ ਦੀ ਮੰਗ ਕਰੋ।'
            : 'ਪੱਧਰ 1 ਅਤੇ ਪੱਧਰ 2 ਦੇ ਟਿਕਟ ਹਵਾਲੇ ਸਮੇਤ ਰਸਮੀ ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰੋ।',
      targetDeskLabel: 'ਐਸਕੇਲੇਸ਼ਨ ਡੈਸਕ',
      advanceButton: (nextLevel) => `ਪੱਧਰ ${nextLevel} ਤੇ ਐਸਕੇਲੇਟ ਕਰੋ`,
      runLevelCall: (level) => `ਪੱਧਰ ${level} ਫ਼ਾਲੋ-ਅੱਪ ਕਾਲ ਕਰੋ`,
      maxLevelNote: 'ਤੁਸੀਂ ਸਭ ਤੋਂ ਉੱਚੇ ਪੱਧਰ 3 — ਰਸਮੀ ਲੋਕਪਾਲ ਪੜਾਅ ਤੇ ਹੋ।',
      privacyNote: 'ਨਿੱਜੀ OTP, ਖਾਤਾ ਜਾਂ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਕਦੇ ਸ਼ਾਮਲ ਨਹੀਂ ਕੀਤੇ ਜਾਂਦੇ।',
    },
  },
};
