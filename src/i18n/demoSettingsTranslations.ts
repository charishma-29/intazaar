import type { LanguageCode } from '../types.ts';

export interface DemoSettingsStrings {
  voiceAudioTitle: string;
  defaultSpeedLabel: string;
  autoReadTitle: string;
  autoReadDesc: string;
  demoDataTitle: string;
  demoDataDesc: string;
  loadSampleCasesButton: string;
  sampleCasesLoadedNote: string;
  resetDemoDataButton: string;
  resetConfirmTitle: string;
  resetConfirmMessage: string;
  confirmResetButton: string;
  demoCasesResetNote: string;
  privacyRuleBadge: string;
}

export const DEMO_SETTINGS_TRANSLATIONS: Record<LanguageCode, DemoSettingsStrings> = {
  'en-IN': {
    voiceAudioTitle: 'Voice & playback',
    defaultSpeedLabel: 'Default call & report speed',
    autoReadTitle: 'Auto-read calls & post-call reports',
    autoReadDesc: 'Automatically play spoken audio for call turns and post-call reports.',
    demoDataTitle: 'Demo data & privacy',
    demoDataDesc: 'Load sample cases across all 4 scenarios or clear saved cases without resetting your session.',
    loadSampleCasesButton: 'Load sample demo cases',
    sampleCasesLoadedNote: '4 sample demo cases added to Cases.',
    resetDemoDataButton: 'Reset demo data',
    resetConfirmTitle: 'Clear all saved cases?',
    resetConfirmMessage: 'This clears saved cases from this device while keeping your name and language.',
    confirmResetButton: 'Clear cases',
    demoCasesResetNote: 'Saved cases cleared cleanly.',
    privacyRuleBadge: 'Privacy verified: OTPs, account & registration codes stay local and are never sent to AI or saved.',
  },

  'hi-IN': {
    voiceAudioTitle: 'आवाज़ और प्लेबैक',
    defaultSpeedLabel: 'कॉल और रिपोर्ट की डिफ़ॉल्ट गति',
    autoReadTitle: 'कॉल और रिपोर्ट अपने-आप बोलकर सुनाएं',
    autoReadDesc: 'कॉल के संवाद और कॉल के बाद की रिपोर्ट अपने-आप चुनी हुई भाषा में सुनाएं।',
    demoDataTitle: 'डेमो डेटा और गोपनीयता',
    demoDataDesc: 'सभी 4 परिदृश्यों के नमूना केस लोड करें या सेशन रीसेट किए बिना सहेजे गए केस हटाएं।',
    loadSampleCasesButton: 'नमूना डेमो केस लोड करें',
    sampleCasesLoadedNote: '4 नमूना डेमो केस केस टैब में जोड़ दिए गए हैं।',
    resetDemoDataButton: 'डेमो डेटा रीसेट करें',
    resetConfirmTitle: 'सभी सहेजे गए केस हटाएं?',
    resetConfirmMessage: 'इससे आपका नाम और भाषा सुरक्षित रहते हुए इस डिवाइस से सहेजे गए केस हट जाएंगे।',
    confirmResetButton: 'केस हटाएं',
    demoCasesResetNote: 'सहेजे गए केस हटा दिए गए हैं।',
    privacyRuleBadge: 'गोपनीयता सुरक्षित: OTP, खाता और पंजीकरण नंबर केवल ब्राउज़र में रहते हैं, न AI को भेजे जाते हैं न सेव होते हैं।',
  },

  'te-IN': {
    voiceAudioTitle: 'వాయిస్ & ప్లేబ్యాక్',
    defaultSpeedLabel: 'కాల్ & నివేదిక డిఫాల్ట్ వేగం',
    autoReadTitle: 'కాల్స్ & నివేదికలను ఆటోమేటిక్‌గా వినిపించండి',
    autoReadDesc: 'కాల్ సంభాషణలు మరియు కాల్ తర్వాత నివేదికలను మీరు ఎంచుకున్న భాషలో ఆటోమేటిక్‌గా ప్లే చేస్తుంది.',
    demoDataTitle: 'డెమో డేటా & గోప్యత',
    demoDataDesc: 'మొత్తం 4 సన్నివేశాల నమూనా కేసులను లోడ్ చేయండి లేదా మీ సెషన్‌ను మార్చకుండా సేవ్ చేసిన కేసులను క్లియర్ చేయండి.',
    loadSampleCasesButton: 'నమూనా డెమో కేసులు లోడ్ చేయండి',
    sampleCasesLoadedNote: '4 నమూనా డెమో కేసులు కేసులు ట్యాబ్‌లో చేర్చబడ్డాయి.',
    resetDemoDataButton: 'డెమో డేటా రీసెట్ చేయండి',
    resetConfirmTitle: 'సేవ్ చేసిన కేసులన్నీ క్లియర్ చేయాలా?',
    resetConfirmMessage: 'మీ పేరు మరియు భాషను అలాగే ఉంచుతూ సేవ్ చేసిన కేసులను మాత్రమే తొలగిస్తుంది.',
    confirmResetButton: 'కేసులు క్లియర్ చేయండి',
    demoCasesResetNote: 'సేవ్ చేసిన కేసులు క్లియర్ చేయబడ్డాయి.',
    privacyRuleBadge: 'గోప్యత సురక్షితం: OTP, ఖాతా & రిజిస్ట్రేషన్ నంబర్లు స్థానికంగానే ఉంటాయి; AIకి పంపబడవు లేదా సేవ్ చేయబడవు.',
  },

  'ta-IN': {
    voiceAudioTitle: 'குரல் & இயக்கம்',
    defaultSpeedLabel: 'அழைப்பு & அறிக்கை இயல்பு வேகம்',
    autoReadTitle: 'அழைப்புகள் & அறிக்கைகளைத் தானாக வாசிக்கவும்',
    autoReadDesc: 'அழைப்பு வரிகள் மற்றும் அழைப்புக்குப் பிந்தைய அறிக்கைகளை உங்கள் மொழியில் தானாக ஒலிக்கும்.',
    demoDataTitle: 'டெமோ தரவு & தனியுரிமை',
    demoDataDesc: '4 சூழல்களுக்கான மாதிரி வழக்குகளை ஏற்றவும் அல்லது உங்கள் அமர்வை மாற்றாமல் சேமித்த வழக்குகளை அழிக்கவும்.',
    loadSampleCasesButton: 'மாதிரி டெமோ வழக்குகளை ஏற்று',
    sampleCasesLoadedNote: '4 மாதிரி டெமோ வழக்குகள் வழக்குகள் பகுதியில் சேர்க்கப்பட்டன.',
    resetDemoDataButton: 'டெமோ தரவை மீட்டமை',
    resetConfirmTitle: 'சேமித்த வழக்குகளை அழிக்கவா?',
    resetConfirmMessage: 'உங்கள் பெயர் மற்றும் மொழியை மாற்றாமல் சேமித்த வழக்குகளை மட்டும் நீக்கும்.',
    confirmResetButton: 'வழக்குகளை அழி',
    demoCasesResetNote: 'சேமித்த வழக்குகள் அழிக்கப்பட்டன.',
    privacyRuleBadge: 'தனியுரிமை உறுதி: OTP, கணக்கு & பதிவு எண்கள் AI-க்கு அனுப்பப்படாது, சேமிக்கப்படாது.',
  },

  'bn-IN': {
    voiceAudioTitle: 'ভয়েস ও প্লেব্যাক',
    defaultSpeedLabel: 'কল ও রিপোর্টের ডিফল্ট গতি',
    autoReadTitle: 'কল ও রিপোর্ট স্বয়ংক্রিয়ভাবে পড়ে শোনান',
    autoReadDesc: 'কলের কথোপকথন ও কল-পরবর্তী রিপোর্ট আপনার নির্বাচিত ভাষায় স্বয়ংক্রিয়ভাবে বাজান।',
    demoDataTitle: 'ডেমো ডেটা ও গোপনীয়তা',
    demoDataDesc: '৪টি পরিস্থিতির নমুনা কেস লোড করুন অথবা আপনার সেশন না বদলে সংরক্ষিত কেস মুছুন।',
    loadSampleCasesButton: 'নমুনা ডেমো কেস লোড করুন',
    sampleCasesLoadedNote: '৪টি নমুনা ডেমো কেস কেস তালিকায় যোগ করা হয়েছে।',
    resetDemoDataButton: 'ডেমো ডেটা রিসেট করুন',
    resetConfirmTitle: 'সব সংরক্ষিত কেস মুছবেন?',
    resetConfirmMessage: 'আপনার নাম ও ভাষা অক্ষুণ্ণ রেখে কেবল সংরক্ষিত কেসগুলো এই ডিভাইস থেকে মুছে ফেলা হবে।',
    confirmResetButton: 'কেস মুছুন',
    demoCasesResetNote: 'সংরক্ষিত কেস মুছে ফেলা হয়েছে।',
    privacyRuleBadge: 'গোপনীয়তা সুরক্ষিত: OTP, অ্যাকাউন্ট ও রেজিস্ট্রেশন নম্বর কেবল ব্রাউজারে থাকে, কখনো AI-তে পাঠানো বা সেভ করা হয় না।',
  },

  'mr-IN': {
    voiceAudioTitle: 'आवाज आणि प्लेबॅक',
    defaultSpeedLabel: 'कॉल आणि अहवालाचा डीफॉल्ट वेग',
    autoReadTitle: 'कॉल आणि अहवाल आपोआप वाचून दाखवा',
    autoReadDesc: 'तुमच्या निवडलेल्या भाषेत कॉलचे संवाद आणि कॉलनंतरचा अहवाल आपोआप ऐकवा.',
    demoDataTitle: 'डेमो डेटा आणि गोपनीयता',
    demoDataDesc: 'सर्व ४ प्रसंगांसाठी नमुना प्रकरणे लोड करा किंवा सेशन न बदलता जतन केलेली प्रकरणे काढा.',
    loadSampleCasesButton: 'नमुना डेमो प्रकरणे लोड करा',
    sampleCasesLoadedNote: '४ नमुना डेमो प्रकरणे प्रकरणे विभागात जोडली आहेत.',
    resetDemoDataButton: 'डेमो डेटा रीसेट करा',
    resetConfirmTitle: 'सर्व जतन केलेली प्रकरणे काढायची का?',
    resetConfirmMessage: 'तुमचे नाव आणि भाषा कायम ठेवून फक्त जतन केलेली प्रकरणे काढली जातील.',
    confirmResetButton: 'प्रकरणे काढा',
    demoCasesResetNote: 'जतन केलेली प्रकरणे काढली आहेत.',
    privacyRuleBadge: 'गोपनीयता सुरक्षित: OTP, खाते व नोंदणी क्रमांक फक्त ब्राउझरमध्ये राहतात; AI कडे पाठवले किंवा जतन केले जात नाहीत.',
  },

  'gu-IN': {
    voiceAudioTitle: 'અવાજ અને પ્લેબેક',
    defaultSpeedLabel: 'કૉલ અને રિપોર્ટની ડિફૉલ્ટ ગતિ',
    autoReadTitle: 'કૉલ અને રિપોર્ટ આપોઆપ વાંચી સંભળાવો',
    autoReadDesc: 'તમારી પસંદ કરેલી ભાષામાં કૉલના સંવાદો અને કૉલ પછીનો રિપોર્ટ આપોઆપ સંભળાવો.',
    demoDataTitle: 'ડેમો ડેટા અને ગોપનીયતા',
    demoDataDesc: 'તમામ 4 પરિસ્થિતિઓ માટે નમૂના કેસ લોડ કરો અથવા સેશન બદલ્યા વિના સાચવેલા કેસ સાફ કરો.',
    loadSampleCasesButton: 'નમૂના ડેમો કેસ લોડ કરો',
    sampleCasesLoadedNote: '4 નમૂના ડેમો કેસ કેસ સૂચિમાં ઉમેરાયા છે.',
    resetDemoDataButton: 'ડેમો ડેટા રીસેટ કરો',
    resetConfirmTitle: 'સાચવેલા બધા કેસ સાફ કરવા છે?',
    resetConfirmMessage: 'આ તમારું નામ અને ભાષા જાળવી રાખીને ફક્ત સાચવેલા કેસ દૂર કરશે.',
    confirmResetButton: 'કેસ સાફ કરો',
    demoCasesResetNote: 'સાચવેલા કેસ સાફ થઈ ગયા છે.',
    privacyRuleBadge: 'ગોપનીયતા સુરક્ષિત: OTP, ખાતા અને નોંધણી નંબર માત્ર બ્રાઉઝરમાં રહે છે, AI ને મોકલાતા કે સેવ થતા નથી.',
  },

  'kn-IN': {
    voiceAudioTitle: 'ಧ್ವನಿ ಮತ್ತು ಪ್ಲೇಬ್ಯಾಕ್',
    defaultSpeedLabel: 'ಕರೆ ಮತ್ತು ವರದಿಯ ಡೀಫಾಲ್ಟ್ ವೇಗ',
    autoReadTitle: 'ಕರೆಗಳು ಮತ್ತು ವರದಿಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಓದಿ',
    autoReadDesc: 'ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿ ಕರೆ ಸಾಲುಗಳು ಮತ್ತು ಕರೆಯ ನಂತರದ ವರದಿಯನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪ್ಲೇ ಮಾಡಿ.',
    demoDataTitle: 'ಡೆಮೊ ಡೇಟಾ ಮತ್ತು ಗೌಪ್ಯತೆ',
    demoDataDesc: 'ಎಲ್ಲಾ 4 ಸನ್ನಿವೇಶಗಳ ಮಾದರಿ ಪ್ರಕರಣಗಳನ್ನು ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಸೆಷನ್ ಬದಲಿಸದೆ ಉಳಿಸಿದ ಪ್ರಕರಣಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ.',
    loadSampleCasesButton: 'ಮಾದರಿ ಡೆಮೊ ಪ್ರಕರಣಗಳನ್ನು ಲೋಡ್ ಮಾಡಿ',
    sampleCasesLoadedNote: '4 ಮಾದರಿ ಡೆಮೊ ಪ್ರಕರಣಗಳನ್ನು ಪ್ರಕರಣಗಳಿಗೆ ಸೇರಿಸಲಾಗಿದೆ.',
    resetDemoDataButton: 'ಡೆಮೊ ಡೇಟಾ ಮರುಹೊಂದಿಸಿ',
    resetConfirmTitle: 'ಉಳಿಸಿದ ಎಲ್ಲಾ ಪ್ರಕರಣಗಳನ್ನು ತೆರವುಗೊಳಿಸುವುದೇ?',
    resetConfirmMessage: 'ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಭಾಷೆಯನ್ನು ಉಳಿಸಿಕೊಂಡು ಉಳಿಸಿದ ಪ್ರಕರಣಗಳನ್ನು ಮಾತ್ರ ತೆಗೆದುಹಾಕುತ್ತದೆ.',
    confirmResetButton: 'ಪ್ರಕರಣಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ',
    demoCasesResetNote: 'ಉಳಿಸಿದ ಪ್ರಕರಣಗಳನ್ನು ತೆರವುಗೊಳಿಸಲಾಗಿದೆ.',
    privacyRuleBadge: 'ಗೌಪ್ಯತೆ ಖಚಿತ: OTP, ಖಾತೆ ಮತ್ತು ನೋಂದಣಿ ಸಂಖ್ಯೆಗಳು ಸ್ಥಳೀಯವಾಗಿ ಮಾತ್ರ ಇರುತ್ತವೆ; AI ಗೆ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ ಅಥವಾ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.',
  },

  'ml-IN': {
    voiceAudioTitle: 'ശബ്ദവും പ്ലേബാക്കും',
    defaultSpeedLabel: 'കോൾ & റിപ്പോർട്ട് സ്ഥിര വേഗത',
    autoReadTitle: 'കോളുകളും റിപ്പോർട്ടുകളും സ്വയമേവ വായിക്കുക',
    autoReadDesc: 'തിരഞ്ഞെടുത്ത ഭാഷയിൽ കോൾ സംഭാഷണങ്ങളും കോളിനു ശേഷമുള്ള റിപ്പോർട്ടും സ്വയമേവ പ്ലേ ചെയ്യുക.',
    demoDataTitle: 'ഡെമോ ഡാറ്റയും സ്വകാര്യതയും',
    demoDataDesc: '4 സാഹചര്യങ്ങളിലെയും സാമ്പിൾ കേസുകൾ ലോഡ് ചെയ്യുക അല്ലെങ്കിൽ സെഷൻ മാറ്റാതെ സേവ് ചെയ്ത കേസുകൾ നീക്കം ചെയ്യുക.',
    loadSampleCasesButton: 'സാമ്പിൾ ഡെമോ കേസുകൾ ലോഡ് ചെയ്യുക',
    sampleCasesLoadedNote: '4 സാമ്പിൾ ഡെമോ കേസുകൾ കേസുകളിൽ ചേർത്തു.',
    resetDemoDataButton: 'ഡെമോ ഡാറ്റ റീസെറ്റ് ചെയ്യുക',
    resetConfirmTitle: 'സേവ് ചെയ്ത എല്ലാ കേസുകളും നീക്കം ചെയ്യണോ?',
    resetConfirmMessage: 'നിങ്ങളുടെ പേരും ഭാഷയും നിലനിർത്തിക്കൊണ്ട് സേവ് ചെയ്ത കേസുകൾ മാത്രം നീക്കം ചെയ്യും.',
    confirmResetButton: 'കേസുകൾ നീക്കം ചെയ്യുക',
    demoCasesResetNote: 'സേവ് ചെയ്ത കേസുകൾ നീക്കം ചെയ്തു.',
    privacyRuleBadge: 'സ്വകാര്യത സുരക്ഷിതം: OTP, അക്കൗണ്ട്, രജിസ്ട്രേഷൻ നമ്പറുകൾ ബ്രൗസറിൽ മാത്രമായിരിക്കും; AI-ക്ക് അയക്കില്ല, സൂക്ഷിക്കില്ല.',
  },

  'pa-IN': {
    voiceAudioTitle: 'ਆਵਾਜ਼ ਅਤੇ ਪਲੇਬੈਕ',
    defaultSpeedLabel: 'ਕਾਲ ਅਤੇ ਰਿਪੋਰਟ ਦੀ ਡਿਫਾਲਟ ਗਤੀ',
    autoReadTitle: 'ਕਾਲਾਂ ਅਤੇ ਰਿਪੋਰਟਾਂ ਆਪਣੇ-ਆਪ ਪੜ੍ਹ ਕੇ ਸੁਣਾਓ',
    autoReadDesc: 'ਤੁਹਾਡੀ ਚੁਣੀ ਭਾਸ਼ਾ ਵਿੱਚ ਕਾਲ ਦੀਆਂ ਗੱਲਾਂ ਅਤੇ ਕਾਲ ਤੋਂ ਬਾਅਦ ਦੀ ਰਿਪੋਰਟ ਆਪਣੇ-ਆਪ ਸੁਣਾਓ।',
    demoDataTitle: 'ਡੈਮੋ ਡੇਟਾ ਅਤੇ ਗੋਪਨੀਯਤਾ',
    demoDataDesc: 'ਸਾਰੇ 4 ਦ੍ਰਿਸ਼ਾਂ ਦੇ ਨਮੂਨਾ ਕੇਸ ਲੋਡ ਕਰੋ ਜਾਂ ਸੈਸ਼ਨ ਬਦਲੇ ਬਿਨਾਂ ਸੰਭਾਲੇ ਕੇਸ ਸਾਫ਼ ਕਰੋ।',
    loadSampleCasesButton: 'ਨਮੂਨਾ ਡੈਮੋ ਕੇਸ ਲੋਡ ਕਰੋ',
    sampleCasesLoadedNote: '4 ਨਮੂਨਾ ਡੈਮੋ ਕੇਸ ਕੇਸਾਂ ਵਿੱਚ ਸ਼ਾਮਲ ਕੀਤੇ ਗਏ ਹਨ।',
    resetDemoDataButton: 'ਡੈਮੋ ਡੇਟਾ ਰੀਸੈੱਟ ਕਰੋ',
    resetConfirmTitle: 'ਸਾਰੇ ਸੰਭਾਲੇ ਕੇਸ ਸਾਫ਼ ਕਰਨੇ ਹਨ?',
    resetConfirmMessage: 'ਇਹ ਤੁਹਾਡਾ ਨਾਮ ਅਤੇ ਭਾਸ਼ਾ ਰੱਖਦੇ ਹੋਏ ਸਿਰਫ਼ ਸੰਭਾਲੇ ਕੇਸਾਂ ਨੂੰ ਹਟਾ ਦੇਵੇਗਾ।',
    confirmResetButton: 'ਕੇਸ ਸਾਫ਼ ਕਰੋ',
    demoCasesResetNote: 'ਸੰਭਾਲੇ ਕੇਸ ਸਾਫ਼ ਕਰ ਦਿੱਤੇ ਗਏ ਹਨ।',
    privacyRuleBadge: 'ਗੋਪਨੀਯਤਾ ਸੁਰੱਖਿਅਤ: OTP, ਖਾਤਾ ਅਤੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਿਰਫ਼ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ; AI ਨੂੰ ਨਹੀਂ ਭੇਜੇ ਜਾਂਦੇ ਅਤੇ ਨਾ ਹੀ ਸੇਵ ਹੁੰਦੇ ਹਨ।',
  },
};
