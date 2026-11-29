import type { LanguageCode } from '../types.ts';
import type { ScenarioId } from './scenarios.ts';

export interface ClarifyReplies {
  guestNameAndTime: (userName: string, preferredTime: string | null) => string;
  upiMethod: string;
  academicYear: string;
  noSignal: string;
  issueStarted: string;
}

export const CLARIFY_REPLIES: Record<LanguageCode, ClarifyReplies> = {
  'en-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `The booking is under ${name} for ${time}. Could you please check and confirm it?`
        : `The booking is under the name ${name}. Could you please check and confirm it?`,
    upiMethod:
      'It was a UPI payment. Could you please check why it failed and when the money will return?',
    academicYear:
      'It is for the current academic year. Could you please check the disbursement status?',
    noSignal:
      'Yes, the TV screen shows no signal. Could you please check if there is an area outage?',
    issueStarted:
      'The issue started today. Could you please check and share an update or reference number?',
  },
  'hi-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `यह बुकिंग ${name} के नाम से ${time} के लिए है। कृपया जांच कर पुष्टि कर दें।`
        : `यह बुकिंग ${name} के नाम से है। कृपया जांच कर पुष्टि कर दें।`,
    upiMethod:
      'यह यूपीआई भुगतान था। कृपया जांचें कि यह क्यों असफल हुआ और पैसा कब वापस आएगा?',
    academicYear:
      'यह वर्तमान शैक्षणिक वर्ष की छात्रवृत्ति है। कृपया भुगतान स्थिति की जांच करें।',
    noSignal:
      'जी हाँ, टीवी स्क्रीन पर नो सिग्नल दिख रहा है। कृपया बताएं क्या क्षेत्र में कोई समस्या है?',
    issueStarted:
      'यह समस्या आज से शुरू हुई है। कृपया जांच कर अपडेट या रेफरेंस नंबर दें।',
  },
  'te-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `ఈ బుకింగ్ ${name} పేరు మీద ${time} కోసం ఉంది. దయచేసి పరిశీలించి నిర్ధారించగలరా?`
        : `ఈ బుకింగ్ ${name} పేరు మీద ఉంది. దయచేసి పరిశీలించి నిర్ధారించగలరా?`,
    upiMethod:
      'ఇది యూపీఐ చెల్లింపు. ఇది ఎందుకు విఫలమైందో మరియు డబ్బు ఎప్పుడు తిరిగి వస్తుందో దయచేసి చెప్పగలరా?',
    academicYear:
      'ఇది ప్రస్తుత విద్యా సంవత్సరానికి సంబంధించినది. దయచేసి నిధుల స్థితిని తనిఖీ చేయగలరా?',
    noSignal:
      'అవును, టీవీ స్క్రీన్‌పై సిగ్నల్ లేదని కనిపిస్తోంది. ప్రాంతంలో ఏదైనా సమస్య ఉందో చూడగలరా?',
    issueStarted:
      'ఈ సమస్య ఈ రోజు నుండి మొదలైంది. దయచేసి పరిశీలించి అప్‌డేట్ లేదా రిఫరెన్స్ నంబర్ ఇవ్వగలరా?',
  },
  'ta-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `இந்த முன்பதிவு ${name} பெயரில் ${time} நேரத்திற்கு உள்ளது. தயவுசெய்து சரிபார்த்து உறுதிப்படுத்தவும்.`
        : `இந்த முன்பதிவு ${name} பெயரில் உள்ளது. தயவுசெய்து சரிபார்த்து உறுதிப்படுத்தவும்.`,
    upiMethod:
      'இது யுபிஐ பரிவர்த்தனை. இது ஏன் தோல்வியடைந்தது, பணம் எப்போது திரும்ப வரும் எனத் தெரிவிக்கவும்.',
    academicYear:
      'இது நடப்புக் கல்வியாண்டுக்கான உதவித்தொகை. தயவுசெய்து நிலையைச் சரிபார்க்கவும்.',
    noSignal:
      'ஆம், டிவி திரையில் சிக்னல் இல்லை என்று காட்டுகிறது. பகுதியில் ஏதேனும் தடங்கல் உள்ளதா எனப் பார்க்கவும்.',
    issueStarted:
      'இந்தப் பிரச்சனை இன்று தொடங்கியது. தயவுசெய்து சரிபார்த்து விவரம் அல்லது குறிப்பு எண் தரவும்.',
  },
  'bn-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `এই বুকিংটি ${name}-এর নামে ${time}-এর জন্য রয়েছে। অনুগ্রহ করে দেখে নিশ্চিত করবেন কি?`
        : `এই বুকিংটি ${name}-এর নামে রয়েছে। অনুগ্রহ করে দেখে নিশ্চিত করবেন কি?`,
    upiMethod:
      'এটি ইউপিআই পেমেন্ট ছিল। কেন ব্যর্থ হয়েছে এবং টাকা কবে ফেরত আসবে তা জানাবেন কি?',
    academicYear:
      'এটি বর্তমান শিক্ষাবর্ষের বৃত্তি। অনুগ্রহ করে অর্থ প্রদানের অবস্থা দেখবেন কি?',
    noSignal:
      'হ্যাঁ, টিভি স্ক্রিনে নো সিগন্যাল দেখাচ্ছে। এলাকায় কোনো সমস্যা আছে কিনা দেখবেন কি?',
    issueStarted:
      'সমস্যাটি আজ শুরু হয়েছে। অনুগ্রহ করে পরীক্ষা করে একটি আপডেট বা রেফারেন্স নম্বর দিন।',
  },
  'mr-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `ही नोंदणी ${name} यांच्या नावाने ${time} साठी आहे. कृपया तपासून खात्री कराल का?`
        : `ही नोंदणी ${name} यांच्या नावाने आहे. कृपया तपासून खात्री कराल का?`,
    upiMethod:
      'हे यूपीआय पेमेंट होते. ते का अयशस्वी झाले आणि पैसे कधी परत येतील ते कृपया सांगा.',
    academicYear:
      'ही चालू शैक्षणिक वर्षाची शिष्यवृत्ती आहे. कृपया निधीची स्थिती तपासा.',
    noSignal:
      'होय, टीव्ही स्क्रीनवर सिग्नल नाही असा संदेश दिसत आहे. परिसरात काही तांत्रिक अडचण आहे का ते पाहा.',
    issueStarted:
      'ही समस्या आजपासून सुरू झाली आहे. कृपया तपासून अद्यतन किंवा संदर्भ क्रमांक द्या.',
  },
  'gu-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `આ બુકિંગ ${name} ના નામે ${time} માટે છે. કૃપા કરીને તપાસીને કન્ફર્મ કરશો?`
        : `આ બુકિંગ ${name} ના નામે છે. કૃપા કરીને તપાસીને કન્ફર્મ કરશો?`,
    upiMethod:
      'આ યુપીઆઈ ચુકવણી હતી. તે કેમ નિષ્ફળ ગઈ અને પૈસા ક્યારે પરત આવશે તે જણાવશો?',
    academicYear:
      'આ વર્તમાન શૈક્ષણિક વર્ષની શિષ્યવૃત્તિ છે. કૃપા કરીને સ્થિતિ તપાસો.',
    noSignal:
      'હા, ટીવી સ્ક્રીન પર નો સિગ્નલ દેખાય છે. વિસ્તારમાં કોઈ સમસ્યા છે કે કેમ તે તપાસશો?',
    issueStarted:
      'આ સમસ્યા આજે શરૂ થઈ છે. કૃપા કરીને તપાસીને અપડેટ અથવા રેફરન્સ નંબર આપો.',
  },
  'kn-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `ಈ ಬುಕಿಂಗ್ ${name} ಹೆಸರಿನಲ್ಲಿ ${time} ಕ್ಕೆ ಇದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಖಚಿತಪಡಿಸಿ.`
        : `ಈ ಬುಕಿಂಗ್ ${name} ಹೆಸರಿನಲ್ಲಿದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಖಚಿತಪಡಿಸಿ.`,
    upiMethod:
      'ಇದು ಯುಪಿಐ ಪಾವತಿಯಾಗಿತ್ತು. ಇದು ಏಕೆ ವಿಫಲವಾಯಿತು ಮತ್ತು ಹಣ ಯಾವಾಗ ವಾಪಸ್ ಬರುತ್ತದೆ ಎಂದು ತಿಳಿಸಿ.',
    academicYear:
      'ಇದು ಪ್ರಸ್ತುತ ಶೈಕ್ಷಣಿಕ ವರ್ಷದ ವಿದ್ಯಾರ್ಥಿವೇತನವಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
    noSignal:
      'ಹೌದು, ಟಿವಿ ಪರದೆಯಲ್ಲಿ ನೋ ಸಿಗ್ನಲ್ ಎಂದು ತೋರಿಸುತ್ತಿದೆ. ಪ್ರದೇಶದಲ್ಲಿ ಏನಾದರೂ ಸಮಸ್ಯೆ ಇದೆಯೇ ಎಂದು ನೋಡಿ.',
    issueStarted:
      'ಈ ಸಮಸ್ಯೆ ಇಂದಿನಿಂದ ಪ್ರಾರಂಭವಾಗಿದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಮಾಹಿತಿ ಅಥವಾ ರೆಫರೆನ್ಸ್ ಸಂಖ್ಯೆ ನೀಡಿ.',
  },
  'ml-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `ഈ ബുക്കിംഗ് ${name}-ന്റെ പേരിൽ ${time}-നാണ്. ദയവായി പരിശോധിച്ച് ഉറപ്പിക്കാമോ?`
        : `ഈ ബുക്കിംഗ് ${name}-ന്റെ പേരിലാണ്. ദയവായി പരിശോധിച്ച് ഉറപ്പിക്കാമോ?`,
    upiMethod:
      'ഇതൊരു യുപിഐ പേയ്‌മെന്റായിരുന്നു. എന്തുകൊണ്ടാണ് പരാജയപ്പെട്ടതെന്നും പണം എപ്പോൾ തിരികെ വരുമെന്നും അറിയിക്കാമോ?',
    academicYear:
      'ഇത് ഈ അധ്യയന വർഷത്തെ സ്കോളർഷിപ്പാണ്. ദയവായി വിതരണ നില പരിശോധിക്കാമോ?',
    noSignal:
      'അതെ, ടിവി സ്ക്രീനിൽ സിഗ്നൽ ഇല്ല എന്ന് കാണിക്കുന്നു. പ്രദേശത്ത് തകരാർ ഉണ്ടോ എന്ന് പരിശോധിക്കാമോ?',
    issueStarted:
      'ഈ പ്രശ്നം ഇന്ന് ആരംഭിച്ചതാണ്. ദയവായി പരിശോധിച്ച് അപ്‌ഡേറ്റ് അല്ലെങ്കിൽ റഫറൻസ് നമ്പർ തരാമോ?',
  },
  'pa-IN': {
    guestNameAndTime: (name, time) =>
      time
        ? `ਇਹ ਬੁਕਿੰਗ ${name} ਦੇ ਨਾਮ ਉੱਤੇ ${time} ਲਈ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਜਾਂਚ ਕਰਕੇ ਪੱਕਾ ਕਰੋ।`
        : `ਇਹ ਬੁਕਿੰਗ ${name} ਦੇ ਨਾਮ ਉੱਤੇ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਜਾਂਚ ਕਰਕੇ ਪੱਕਾ ਕਰੋ।`,
    upiMethod:
      'ਇਹ ਯੂਪੀਆਈ ਭੁਗਤਾਨ ਸੀ। ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੋ ਕਿ ਇਹ ਕਿਉਂ ਅਸਫਲ ਹੋਇਆ ਅਤੇ ਪੈਸੇ ਕਦੋਂ ਵਾਪਸ ਆਉਣਗੇ?',
    academicYear:
      'ਇਹ ਮੌਜੂਦਾ ਵਿਦਿਅਕ ਸਾਲ ਦੀ ਵਜ਼ੀਫ਼ਾ ਰਾਸ਼ੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਭੁਗਤਾਨ ਦੀ ਸਥਿਤੀ ਜਾਂਚੋ।',
    noSignal:
      'ਹਾਂ, ਟੀਵੀ ਸਕ੍ਰੀਨ ਉੱਤੇ ਨੋ ਸਿਗਨਲ ਦਿਖ ਰਿਹਾ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਜਾਂਚੋ ਕਿ ਇਲਾਕੇ ਵਿੱਚ ਕੋਈ ਖਰਾਬੀ ਹੈ?',
    issueStarted:
      'ਇਹ ਸਮੱਸਿਆ ਅੱਜ ਸ਼ੁਰੂ ਹੋਈ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਜਾਂਚ ਕਰਕੇ ਅੱਪਡੇਟ ਜਾਂ ਰੈਫਰੈਂਸ ਨੰਬਰ ਦਿਓ।',
  },
};

interface LocaleSummaryTemplates {
  calledPrefix: (org: string) => string;
  endedEarly: (org: string, hadMenuOnly: boolean) => string;
  scenarioOutcome: (
    scenarioId: ScenarioId,
    org: string,
    ticket: string | null
  ) => string;
  ticketSuffix: (ticket: string) => string;
}

const SUMMARY_TEMPLATES: Record<LanguageCode, LocaleSummaryTemplates> = {
  'en-IN': {
    calledPrefix: (org) => `Called ${org}.`,
    endedEarly: (org, hadMenuOnly) =>
      `Called ${org}${hadMenuOnly ? ' and navigated the automated menu' : ''}, and the call ended early before an agent shared an outcome or ticket ID.`,
    ticketSuffix: (ticket) => ` (Reference: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (Ticket: ${ticket})` : '';
      if (s === 'bank') {
        return `Called ${org}. The bank explained that your payment failed due to a receiving bank server issue, and your money is safe and will be reversed within 3 to 5 working days${ref}.`;
      }
      if (s === 'scholarship') {
        return `Called ${org}. The helpline confirmed your scholarship money was sent to the college account on 12 November and the college accounts office must credit it to you${ref}.`;
      }
      if (s === 'dth') {
        return `Called ${org}. The helpline explained that heavy rain in your area is affecting the signal and service should be restored within 24 hours${ref}.`;
      }
      return `Called ${org}. The helpline confirmed your request and shared a resolution update${ref}.`;
    },
  },
  'hi-IN': {
    calledPrefix: (org) => `${org} को कॉल किया गया।`,
    endedEarly: (org, hadMenuOnly) =>
      `${org} को कॉल किया गया${hadMenuOnly ? ' और फ़ोन मेनू पूरा किया गया' : ''}, लेकिन प्रतिनिधि द्वारा समाधान या टिकट नंबर दिए जाने से पहले ही कॉल समाप्त हो गई।`,
    ticketSuffix: (ticket) => ` (टिकट: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (टिकट: ${ticket})` : '';
      if (s === 'bank') {
        return `${org} को कॉल किया गया। बैंक ने बताया कि प्राप्तकर्ता बैंक के सर्वर में खराबी के कारण भुगतान विफल हुआ, और आपका पैसा सुरक्षित है जो 3 से 5 कार्य दिवसों में वापस आ जाएगा${ref}।`;
      }
      if (s === 'scholarship') {
        return `${org} को कॉल किया गया। हेल्पलाइन ने पुष्टि की कि छात्रवृत्ति की राशि 12 नवंबर को कॉलेज खाते में भेज दी गई है और कॉलेज लेखा कार्यालय इसे छात्र को जमा करेगा${ref}।`;
      }
      if (s === 'dth') {
        return `${org} को कॉल किया गया। हेल्पलाइन ने बताया कि क्षेत्र में भारी बारिश की चेतावनी के कारण सिग्नल प्रभावित है और 24 घंटे में सेवा ठीक हो जाएगी${ref}।`;
      }
      return `${org} को कॉल किया गया। हेल्पलाइन ने आपका अनुरोध दर्ज कर लिया और स्थिति की पुष्टि की${ref}।`;
    },
  },
  'te-IN': {
    calledPrefix: (org) => `${org}కు కాల్ చేయడం జరిగింది.`,
    endedEarly: (org, hadMenuOnly) =>
      `${org}కు కాల్ చేయడం జరిగింది${hadMenuOnly ? ' మరియు మెనూ ఎంపికలు పూర్తి చేశారు' : ''}, అయితే ప్రతినిధి వివరాలు లేదా టికెట్ నంబర్ ఇచ్చేలోపే కాల్ ముగిసింది.`,
    ticketSuffix: (ticket) => ` (టికెట్: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (టికెట్: ${ticket})` : '';
      if (s === 'bank') {
        return `${org}కు కాల్ చేయడం జరిగింది. అందుకునే బ్యాంక్ సర్వర్ సమస్య వల్ల చెల్లింపు విఫలమైందని, మీ డబ్బు సురక్షితంగా ఉండి 3 నుండి 5 పని దినాలలోపు తిరిగి వస్తుందని బ్యాంక్ తెలిపింది${ref}.`;
      }
      if (s === 'scholarship') {
        return `${org}కు కాల్ చేయడం జరిగింది. స్కాలర్‌షిప్ డబ్బు నవంబర్ 12న కళాశాల ఖాతాకు పంపబడిందని, కళాశాల అకౌంట్స్ కార్యాలయం విద్యార్థి ఖాతాలో జమ చేస్తుందని హెల్ప్‌లైన్ తెలిపింది${ref}.`;
      }
      if (s === 'dth') {
        return `${org}కు కాల్ చేయడం జరిగింది. ప్రాంతంలో భారీ వర్ష హెచ్చరిక వల్ల సిగ్నల్ ప్రభావితమైందని, 24 గంటల్లోపు సేవ సరిదిద్దబడుతుందని హెల్ప్‌లైన్ తెలిపింది${ref}.`;
      }
      return `${org}కు కాల్ చేయడం జరిగింది. హెల్ప్‌లైన్ మీ అభ్యర్థనను నిర్ధారించి వివరాలు అందించింది${ref}.`;
    },
  },
  'ta-IN': {
    calledPrefix: (org) => `${org}-ஐ அழைத்தோம்.`,
    endedEarly: (org, hadMenuOnly) =>
      `${org}-ஐ அழைத்தோம்${hadMenuOnly ? ', தானியங்கி மெனுவையும் கடந்தோம்' : ''}, ஆனால் பிரதிநிதி தகவல் அல்லது டிக்கெட் எண்ணை வழங்கும் முன்பே அழைப்பு முடிந்தது.`,
    ticketSuffix: (ticket) => ` (டிக்கெட்: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (டிக்கெட்: ${ticket})` : '';
      if (s === 'bank') {
        return `${org}-ஐ அழைத்தோம். பெறும் வங்கி சர்வர் கோளாறு காரணமாக பரிவர்த்தனை தோல்வியடைந்ததாகவும், பணம் பாதுகாப்பாக இருந்து 3 முதல் 5 வேலை நாட்களில் திரும்ப வரும் என்றும் வங்கி தெரிவித்தது${ref}.`;
      }
      if (s === 'scholarship') {
        return `${org}-ஐ அழைத்தோம். உதவித்தொகை நவம்பர் 12 அன்று கல்லூரி கணக்கிற்கு அனுப்பப்பட்டதாகவும், கல்லூரி கணக்கு அலுவலகம் மாணவருக்கு வரவு வைக்கும் என்றும் தெரிவித்தனர்${ref}.`;
      }
      if (s === 'dth') {
        return `${org}-ஐ அழைத்தோம். பகுதியில் பலத்த மழை எச்சரிக்கையால் சிக்னல் பாதிக்கப்பட்டுள்ளதாகவும், 24 மணி நேரத்தில் சரியாகும் என்றும் உதவி மையம் தெரிவித்தது${ref}.`;
      }
      return `${org}-ஐ அழைத்தோம். உங்கள் கோரிக்கை உறுதி செய்யப்பட்டு தகவல் வழங்கப்பட்டது${ref}.`;
    },
  },
  'bn-IN': {
    calledPrefix: (org) => `${org}-এ কল করা হয়েছে।`,
    endedEarly: (org, hadMenuOnly) =>
      `${org}-এ কল করা হয়েছে${hadMenuOnly ? ' এবং স্বয়ংক্রিয় মেনু সম্পন্ন করা হয়েছে' : ''}, কিন্তু প্রতিনিধি সমাধান বা টিকিট নম্বর দেওয়ার আগেই কলটি শেষ হয়ে যায়।`,
    ticketSuffix: (ticket) => ` (টিকিট: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (টিকিট: ${ticket})` : '';
      if (s === 'bank') {
        return `${org}-এ কল করা হয়েছে। ব্যাংক জানিয়েছে প্রাপক ব্যাংকের সার্ভার সমস্যার কারণে পেমেন্ট ব্যর্থ হয়েছে, এবং আপনার টাকা নিরাপদ রয়েছে ও ৩ থেকে ৫ কর্মদিবসের মধ্যে ফেরত আসবে${ref}।`;
      }
      if (s === 'scholarship') {
        return `${org}-এ কল করা হয়েছে। হেল্পলাইন নিশ্চিত করেছে যে বৃত্তির টাকা ১২ নভেম্বর কলেজের অ্যাকাউন্টে পাঠানো হয়েছে এবং কলেজ হিসাব শাখা তা শিক্ষার্থীর অ্যাকাউন্টে জমা দেবে${ref}।`;
      }
      if (s === 'dth') {
        return `${org}-এ কল করা হয়েছে। হেল্পলাইন জানিয়েছে এলাকায় ভারী বৃষ্টির সতর্কতার কারণে সিগন্যাল বিঘ্নিত হয়েছে এবং ২৪ ঘণ্টার মধ্যে ঠিক হয়ে যাবে${ref}।`;
      }
      return `${org}-এ কল করা হয়েছে। হেল্পলাইন আপনার অনুরোধ নিশ্চিত করেছে এবং আপডেট জানিয়েছে${ref}।`;
    },
  },
  'mr-IN': {
    calledPrefix: (org) => `${org} ला कॉल केला गेला.`,
    endedEarly: (org, hadMenuOnly) =>
      `${org} ला कॉल केला गेला${hadMenuOnly ? ' आणि फोन मेनू निवडला गेला' : ''}, परंतु प्रतिनिधीने माहिती किंवा तिकीट क्रमांक देण्यापूर्वीच कॉल समाप्त झाला.`,
    ticketSuffix: (ticket) => ` (तिकीट: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (तिकीट: ${ticket})` : '';
      if (s === 'bank') {
        return `${org} ला कॉल केला गेला. प्राप्तकर्त्या बँकेच्या सर्व्हरमधील बिघाडामुळे पेमेंट अयशस्वी झाले असून पैसे सुरक्षित आहेत व ३ ते ५ कामकाजाच्या दिवसांत परत येतील असे बँकेने सांगितले${ref}.`;
      }
      if (s === 'scholarship') {
        return `${org} ला कॉल केला गेला. शिष्यवृत्तीची रक्कम १२ नोव्हेंबर रोजी कॉलेजच्या खात्यात पाठवली असून कॉलेज लेखा विभागाने ती जमा करावी असे हेल्पलाइनने सांगितले${ref}.`;
      }
      if (s === 'dth') {
        return `${org} ला कॉल केला गेला. परिसरात मुसळधार पावसाच्या इशाऱ्यामुळे सिग्नलवर परिणाम झाला असून २४ तासांत सेवा सुरळीत होईल असे हेल्पलाइनने सांगितले${ref}.`;
      }
      return `${org} ला कॉल केला गेला. हेल्पलाइनने तुमची विनंती निश्चित करून माहिती दिली${ref}.`;
    },
  },
  'gu-IN': {
    calledPrefix: (org) => `${org} ને કૉલ કરવામાં આવ્યો.`,
    endedEarly: (org, hadMenuOnly) =>
      `${org} ને કૉલ કરવામાં આવ્યો${hadMenuOnly ? ' અને મેનુ વિકલ્પ પસંદ કરવામાં આવ્યો' : ''}, પરંતુ પ્રતિનિધિ માહિતી કે ટિકિટ નંબર આપે તે પહેલાં જ કૉલ સમાપ્ત થયો.`,
    ticketSuffix: (ticket) => ` (ટિકિટ: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (ટિકિટ: ${ticket})` : '';
      if (s === 'bank') {
        return `${org} ને કૉલ કરવામાં આવ્યો. બેંકે જણાવ્યું કે મેળવનાર બેંકના સર્વરની ખામીને કારણે ચુકવણી નિષ્ફળ ગઈ હતી, અને તમારા પૈસા સુરક્ષિત છે તથા 3 થી 5 કામકાજના દિવસોમાં પરત આવશે${ref}.`;
      }
      if (s === 'scholarship') {
        return `${org} ને કૉલ કરવામાં આવ્યો. હેલ્પલાઇને પુષ્ટિ કરી કે શિષ્યવૃત્તિની રકમ 12 નવેમ્બરે કોલેજ ખાતામાં મોકલાઈ છે અને કોલેજ એકાઉન્ટ્સ વિભાગ તેને જમા કરશે${ref}.`;
      }
      if (s === 'dth') {
        return `${org} ને કૉલ કરવામાં આવ્યો. હેલ્પલાઇને જણાવ્યું કે વિસ્તારમાં ભારે વરસાદની ચેતવણીને કારણે સિગ્નલ પ્રભાવિત થયું છે અને 24 કલાકમાં ઠીક થઈ જશે${ref}.`;
      }
      return `${org} ને કૉલ કરવામાં આવ્યો. હેલ્પલાઇને તમારી વિનંતી કન્ફર્મ કરી અને માહિતી આપી${ref}.`;
    },
  },
  'kn-IN': {
    calledPrefix: (org) => `${org} ಗೆ ಕರೆ ಮಾಡಲಾಗಿದೆ.`,
    endedEarly: (org, hadMenuOnly) =>
      `${org} ಗೆ ಕರೆ ಮಾಡಲಾಗಿದೆ${hadMenuOnly ? ' ಮತ್ತು ಮೆನು ಆಯ್ಕೆಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಲಾಗಿದೆ' : ''}, ಆದರೆ ಪ್ರತಿನಿಧಿ ವಿವರ ಅಥವಾ ಟಿಕೆಟ್ ಸಂಖ್ಯೆ ನೀಡುವ ಮುನ್ನವೇ ಕರೆ ಕೊನೆಗೊಂಡಿತು.`,
    ticketSuffix: (ticket) => ` (ಟಿಕೆಟ್: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (ಟಿಕೆಟ್: ${ticket})` : '';
      if (s === 'bank') {
        return `${org} ಗೆ ಕರೆ ಮಾಡಲಾಗಿದೆ. ಸ್ವೀಕರಿಸುವ ಬ್ಯಾಂಕ್ ಸರ್ವರ್ ಸಮಸ್ಯೆಯಿಂದ ಪಾವತಿ ವಿಫಲವಾಗಿದೆ ಎಂದು ಬ್ಯಾಂಕ್ ತಿಳಿಸಿದ್ದು, ನಿಮ್ಮ ಹಣ ಸುರಕ್ಷಿತವಾಗಿದೆ ಮತ್ತು 3 ರಿಂದ 5 ಕೆಲಸದ ದಿನಗಳಲ್ಲಿ ವಾಪಸ್ ಬರುತ್ತದೆ${ref}.`;
      }
      if (s === 'scholarship') {
        return `${org} ಗೆ ಕರೆ ಮಾಡಲಾಗಿದೆ. ವಿದ್ಯಾರ್ಥಿವೇತನದ ಹಣ ನವೆಂಬರ್ 12 ರಂದು ಕಾಲೇಜು ಖಾತೆಗೆ ಕಳುಹಿಸಲಾಗಿದ್ದು, ಕಾಲೇಜು ಅಕೌಂಟ್ಸ್ ಕಚೇರಿ ಜಮಾ ಮಾಡಬೇಕು ಎಂದು ಸಹಾಯವಾಣಿ ತಿಳಿಸಿದೆ${ref}.`;
      }
      if (s === 'dth') {
        return `${org} ಗೆ ಕರೆ ಮಾಡಲಾಗಿದೆ. ಪ್ರದೇಶದಲ್ಲಿ ಭಾರಿ ಮಳೆಯ ಎಚ್ಚರಿಕೆಯಿಂದ ಸಿಗ್ನಲ್ ತೊಂದರೆಯಾಗಿದ್ದು, 24 ಗಂಟೆಗಳಲ್ಲಿ ಸರಿಪಡಿಸಲಾಗುತ್ತದೆ ಎಂದು ಸಹಾಯವಾಣಿ ತಿಳಿಸಿದೆ${ref}.`;
      }
      return `${org} ಗೆ ಕರೆ ಮಾಡಲಾಗಿದೆ. ಸಹಾಯವಾಣಿ ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ದೃಢೀಕರಿಸಿ ಮಾಹಿತಿ ನೀಡಿದೆ${ref}.`;
    },
  },
  'ml-IN': {
    calledPrefix: (org) => `${org}-ലേക്ക് വിളിച്ചു.`,
    endedEarly: (org, hadMenuOnly) =>
      `${org}-ലേക്ക് വിളിച്ചു${hadMenuOnly ? ', മെനു നിർദ്ദേശങ്ങൾ പിന്തുടർന്നു' : ''}, എന്നാൽ പ്രതിനിധി വിവരങ്ങളോ ടിക്കറ്റ് നമ്പറോ നൽകുന്നതിന് മുമ്പ് കോൾ അവസാനിച്ചു.`,
    ticketSuffix: (ticket) => ` (ടിക്കറ്റ്: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (ടിക്കറ്റ്: ${ticket})` : '';
      if (s === 'bank') {
        return `${org}-ലേക്ക് വിളിച്ചു. സ്വീകരിക്കുന്ന ബാങ്കിന്റെ സെർവർ തകരാറാണ് പേയ്‌മെന്റ് പരാജയപ്പെടാൻ കാരണമെന്നും, പണം സുരക്ഷിതമാണെന്നും 3 മുതൽ 5 പ്രവൃത്തി ദിവസങ്ങൾക്കുള്ളിൽ തിരികെ ലഭിക്കുമെന്നും ബാങ്ക് അറിയിച്ചു${ref}.`;
      }
      if (s === 'scholarship') {
        return `${org}-ലേക്ക് വിളിച്ചു. സ്കോളർഷിപ്പ് തുക നവംബർ 12-ന് കോളേജ് അക്കൗണ്ടിലേക്ക് അയച്ചിട്ടുണ്ടെന്നും കോളേജ് അക്കൗണ്ട്സ് ഓഫീസ് വിദ്യാർത്ഥിക്ക് ക്രെഡിറ്റ് ചെയ്യണമെന്നും ഹെൽപ്പ്‌ലൈൻ അറിയിച്ചു${ref}.`;
      }
      if (s === 'dth') {
        return `${org}-ലേക്ക് വിളിച്ചു. പ്രദേശത്തെ കനത്ത മഴ മുന്നറിയിപ്പ് കാരണം സിഗ്നൽ തടസ്സപ്പെട്ടിട്ടുണ്ടെന്നും 24 മണിക്കൂറിനുള്ളിൽ ശരിയാകുമെന്നും ഹെൽപ്പ്‌ലൈൻ അറിയിച്ചു${ref}.`;
      }
      return `${org}-ലേക്ക് വിളിച്ചു. ഹെൽപ്പ്‌ലൈൻ നിങ്ങളുടെ അഭ്യർത്ഥന സ്ഥിരീകരിച്ച് വിവരങ്ങൾ നൽകി${ref}.`;
    },
  },
  'pa-IN': {
    calledPrefix: (org) => `${org} ਨੂੰ ਕਾਲ ਕੀਤੀ ਗਈ।`,
    endedEarly: (org, hadMenuOnly) =>
      `${org} ਨੂੰ ਕਾਲ ਕੀਤੀ ਗਈ${hadMenuOnly ? ' ਅਤੇ ਮੀਨੂ ਚੋਣ ਪੂਰੀ ਕੀਤੀ ਗਈ' : ''}, ਪਰ ਪ੍ਰਤੀਨਿਧੀ ਵੱਲੋਂ ਜਵਾਬ ਜਾਂ ਟਿਕਟ ਨੰਬਰ ਦੇਣ ਤੋਂ ਪਹਿਲਾਂ ਹੀ ਕਾਲ ਖ਼ਤਮ ਹੋ ਗਈ।`,
    ticketSuffix: (ticket) => ` (ਟਿਕਟ: ${ticket})`,
    scenarioOutcome: (s, org, ticket) => {
      const ref = ticket ? ` (ਟਿਕਟ: ${ticket})` : '';
      if (s === 'bank') {
        return `${org} ਨੂੰ ਕਾਲ ਕੀਤੀ ਗਈ। ਬੈਂਕ ਨੇ ਦੱਸਿਆ ਕਿ ਪ੍ਰਾਪਤਕਰਤਾ ਬੈਂਕ ਦੇ ਸਰਵਰ ਦੀ ਖਰਾਬੀ ਕਾਰਨ ਭੁਗਤਾਨ ਅਸਫਲ ਹੋਇਆ, ਅਤੇ ਤੁਹਾਡੇ ਪੈਸੇ ਸੁਰੱਖਿਅਤ ਹਨ ਜੋ 3 ਤੋਂ 5 ਕੰਮਕਾਜੀ ਦਿਨਾਂ ਵਿੱਚ ਵਾਪਸ ਆ ਜਾਣਗੇ${ref}।`;
      }
      if (s === 'scholarship') {
        return `${org} ਨੂੰ ਕਾਲ ਕੀਤੀ ਗਈ। ਹੈਲਪਲਾਈਨ ਨੇ ਪੁਸ਼ਟੀ ਕੀਤੀ ਕਿ ਵਜ਼ੀਫ਼ੇ ਦੀ ਰਕਮ 12 ਨਵੰਬਰ ਨੂੰ ਕਾਲਜ ਦੇ ਖਾਤੇ ਵਿੱਚ ਭੇਜੀ ਗਈ ਹੈ ਅਤੇ ਕਾਲਜ ਲੇਖਾ ਦਫ਼ਤਰ ਵਿਦਿਆਰਥੀ ਨੂੰ ਜਮ੍ਹਾਂ ਕਰੇਗਾ${ref}।`;
      }
      if (s === 'dth') {
        return `${org} ਨੂੰ ਕਾਲ ਕੀਤੀ ਗਈ। ਹੈਲਪਲਾਈਨ ਨੇ ਦੱਸਿਆ ਕਿ ਇਲਾਕੇ ਵਿੱਚ ਭਾਰੀ ਮੀਂਹ ਦੀ ਚੇਤਾਵਨੀ ਕਾਰਨ ਸਿਗਨਲ ਪ੍ਰਭਾਵਿਤ ਹੈ ਅਤੇ 24 ਘੰਟਿਆਂ ਵਿੱਚ ਠੀਕ ਹੋ ਜਾਵੇਗਾ${ref}।`;
      }
      return `${org} ਨੂੰ ਕਾਲ ਕੀਤੀ ਗਈ। ਹੈਲਪਲਾਈਨ ਨੇ ਤੁਹਾਡੀ ਬੇਨਤੀ ਪੱਕੀ ਕਰ ਦਿੱਤੀ ਹੈ ਅਤੇ ਜਾਣਕਾਰੀ ਸਾਂਝੀ ਕੀਤੀ ਹੈ${ref}।`;
    },
  },
};

export function buildLocalPostCallSummary(params: {
  targetLang: LanguageCode;
  scenarioId: ScenarioId;
  organization: string;
  ticket: string | null;
  endedEarly: boolean;
  hadMenuOnly: boolean;
  cleanOutcome: string;
  outcomeMatchesTargetLang: boolean;
}): string {
  const {
    targetLang,
    scenarioId,
    organization,
    ticket,
    endedEarly,
    hadMenuOnly,
    cleanOutcome,
    outcomeMatchesTargetLang,
  } = params;
  const templates = SUMMARY_TEMPLATES[targetLang];

  if (endedEarly) {
    return templates.endedEarly(organization, hadMenuOnly);
  }

  // If the helpline/callee gave a real answer already in targetLang (e.g. restaurant reservation confirmed or manual helpline response), preserve it with "Called <org>."
  const isPreCallOrMenuNoise =
    /^(?:ready to call|welcome to|press\s*\d|please hold|hello,\s*(?:this is|welcome to))/i.test(
      cleanOutcome
    );

  if (
    cleanOutcome &&
    outcomeMatchesTargetLang &&
    !isPreCallOrMenuNoise &&
    cleanOutcome.length >= 12
  ) {
    const alreadyMentionsOrg = cleanOutcome
      .toLowerCase()
      .includes(organization.toLowerCase());
    const alreadyHasTicket =
      ticket && cleanOutcome.toUpperCase().includes(ticket.toUpperCase());
    const prefix = alreadyMentionsOrg ? '' : `${templates.calledPrefix(organization)} `;
    const suffix = ticket && !alreadyHasTicket ? templates.ticketSuffix(ticket) : '';
    return `${prefix}${cleanOutcome}${suffix}`.replace(/\s+/g, ' ').trim();
  }

  return templates.scenarioOutcome(scenarioId, organization, ticket);
}
