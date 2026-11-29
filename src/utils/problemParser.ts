import { VERIFIED_DIRECTORY } from '../data/verifiedDirectory.ts';
import type { DirectoryEntry, LanguageCode, ParsedPlan } from '../types.ts';
import { buildLocalPlanSummary } from './localSummary.ts';

export interface ParseResult {
  needsOrganization: boolean;
  plan: ParsedPlan | null;
  suggestions?: DirectoryEntry[];
}

const PRETEND_SEARCH_NUMBERS: Record<string, string> = {
  dth: '1800-000-5123',
  dish: '1800-000-5123',
  airtel: '1800-000-5234',
  jio: '1800-000-5345',
  tata: '1800-000-5456',
  indane: '1800-000-5567',
  hp: '1800-000-5678',
  swiggy: '1800-000-5789',
  zomato: '1800-000-5890',
};

function generateDeterministicSearchNumber(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, num] of Object.entries(PRETEND_SEARCH_NUMBERS)) {
    if (lower.includes(key)) {
      return num;
    }
  }
  let hash = 0;
  for (let i = 0; i < lower.length; i += 1) {
    hash = (hash * 31 + lower.charCodeAt(i)) % 4000;
  }
  const suffix = String(5000 + hash).padStart(4, '0');
  return `1800-000-${suffix}`;
}

const SPOKEN_DIGIT_MAP: Record<string, string> = {
  zero: '0',
  oh: '0',
  o: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
};

function normalizeSpokenPhoneWords(text: string): string {
  const tokens = text.split(/(\s+|,+)/);
  const wordIndices: number[] = [];
  const tokenValues: string[] = [];

  for (let i = 0; i < tokens.length; i += 1) {
    const clean = tokens[i].toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!clean) continue;
    wordIndices.push(i);
    tokenValues.push(clean);
  }

  let runStart = -1;
  const digitRuns: Array<{ startIdx: number; endIdx: number; digits: string }> = [];

  const flushRun = (endWordPos: number) => {
    if (runStart < 0) return;
    let digits = '';
    for (let k = runStart; k <= endWordPos; k += 1) {
      const val = tokenValues[k];
      if ((val === 'double' || val === 'triple') && k + 1 <= endWordPos) {
        const nextVal = tokenValues[k + 1];
        const nextDigit = SPOKEN_DIGIT_MAP[nextVal] ?? (/^\d$/.test(nextVal) ? nextVal : '');
        if (nextDigit) {
          digits += val === 'triple' ? nextDigit.repeat(3) : nextDigit.repeat(2);
          k += 1;
          continue;
        }
      }
      if (SPOKEN_DIGIT_MAP[val]) {
        digits += SPOKEN_DIGIT_MAP[val];
      } else if (/^\d+$/.test(val)) {
        digits += val;
      }
    }
    if (digits.length >= 6) {
      digitRuns.push({
        startIdx: wordIndices[runStart],
        endIdx: wordIndices[endWordPos],
        digits,
      });
    }
    runStart = -1;
  };

  for (let i = 0; i < tokenValues.length; i += 1) {
    const val = tokenValues[i];
    const isDigitToken =
      Boolean(SPOKEN_DIGIT_MAP[val]) ||
      /^\d+$/.test(val) ||
      ((val === 'double' || val === 'triple') &&
        i + 1 < tokenValues.length &&
        (Boolean(SPOKEN_DIGIT_MAP[tokenValues[i + 1]]) || /^\d$/.test(tokenValues[i + 1])));

    if (isDigitToken) {
      if (runStart < 0) runStart = i;
    } else {
      flushRun(i - 1);
    }
  }
  flushRun(tokenValues.length - 1);

  if (digitRuns.length === 0) return text;

  const updated = [...tokens];
  for (let r = digitRuns.length - 1; r >= 0; r -= 1) {
    const run = digitRuns[r];
    updated.splice(run.startIdx, run.endIdx - run.startIdx + 1, run.digits);
  }
  return updated.join('');
}

export function extractPhoneNumber(text: string): string | null {
  const normalized = normalizeSpokenPhoneWords(text);
  // Match 10 to 12 digits optionally separated by spaces or hyphens (including spaced voice dictation)
  const candidates = normalized.match(/(?:\+?\d[\d\s-]{8,24}\d)/g);
  if (!candidates) {
    return null;
  }
  for (const candidate of candidates) {
    const digitsOnly = candidate.replace(/\D/g, '');
    if (digitsOnly.length >= 10 && digitsOnly.length <= 12) {
      if (digitsOnly.length === 11 && digitsOnly.startsWith('1800')) {
        return `${digitsOnly.slice(0, 4)}-${digitsOnly.slice(4, 7)}-${digitsOnly.slice(7)}`;
      }
      if (digitsOnly.length === 10) {
        return `${digitsOnly.slice(0, 5)}-${digitsOnly.slice(5)}`;
      }
      if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
        const local10 = digitsOnly.slice(2);
        return `${local10.slice(0, 5)}-${local10.slice(5)}`;
      }
      return digitsOnly;
    }
  }
  return null;
}

function hasIncompletePhoneAttempt(text: string): boolean {
  const normalized = normalizeSpokenPhoneWords(text);
  const hasPhoneIntent =
    /(?:\bcall\b|\bnumber\b|\bphone\b|\bmobile\b|\bcontact\b|\bdial\b|నంబర్|नंबर|எண்|নম্বর|क्रमांक|નંબર|ಸಂಖ್ಯೆ|നമ്പർ|ਨੰਬਰ)/i.test(
      normalized
    );
  if (!hasPhoneIntent) return false;
  const digitGroups = normalized.match(/\d[\d\s-]{5,14}\d/g) || [];
  return digitGroups.some((g) => {
    const len = g.replace(/\D/g, '').length;
    return len >= 6 && len <= 9;
  });
}

export function extractAmount(text: string, extractedPhone: string | null): string | null {
  let cleaned = normalizeSpokenPhoneWords(text);
  if (extractedPhone) {
    const phoneDigits = extractedPhone.replace(/\D/g, '');
    cleaned = cleaned.replace(new RegExp(phoneDigits.split('').join('[\\s-]*'), 'g'), ' ');
  }

  // Strip any phone-keyword-adjacent numbers or 6+ digit phone fragments so partial phone numbers never become ₹ amounts
  cleaned = cleaned
    .replace(
      /(?:call|dial|phone|mobile|contact|number|tel|no\.?)\s*(?:is|at|:)?\s*\+?\d[\d\s-]{4,20}\d/gi,
      ' '
    )
    .replace(/\+?\d[\d\s-]{5,20}\d/g, ' ');

  // Prefer explicit currency-prefixed amounts like ₹5,000 or Rs 5000 or Rs. 5,000
  const currencyMatch = cleaned.match(
    /(?:₹|rs\.?|inr|rupees?|रुपये|रु\.?|రూ\.?|ரூ\.?|টাকা|रुपए|રૂ\.?|ರೂ\.?|രൂ\.?|ਰੁਪਏ)\s*([\d,]+(?:\.\d{1,2})?)/i
  );
  if (currencyMatch && currencyMatch[1]) {
    const numeric = Number(currencyMatch[1].replace(/,/g, ''));
    if (!Number.isNaN(numeric) && numeric > 0) {
      return `₹${numeric.toLocaleString('en-IN')}`;
    }
  }

  // Require clear money/payment context before treating an unmarked 3-8 digit number as rupees
  const hasMoneyContext =
    /(?:payment|paid|amount|debited|credited|transaction|transfer|upi|refund|money|fee|fees|scholarship|bill|balance|deducted|rupees?|rs\.?|पैस|रुप|भुगतान|డబ్బు|చెల్లింపు|பணம்|টাকা|पैसे|પૈસા|ಹಣ|പണം|ਪੈਸੇ)/i.test(
      cleaned
    );
  if (!hasMoneyContext) {
    return null;
  }

  const numberMatches = cleaned.match(/\b\d{1,3}(?:,\d{2,3})+\b|\b\d{3,8}\b/g);
  if (numberMatches) {
    for (const raw of numberMatches) {
      const digits = raw.replace(/,/g, '');
      if (digits.length >= 3 && digits.length <= 6) {
        const numeric = Number(digits);
        if (!Number.isNaN(numeric) && numeric > 0) {
          return `₹${numeric.toLocaleString('en-IN')}`;
        }
      }
    }
  }
  return null;
}

const COMMON_NON_ORG_WORDS = new Set([
  'my',
  'the',
  'a',
  'an',
  'this',
  'that',
  'today',
  'tonight',
  'yesterday',
  'tomorrow',
  'please',
  'table',
  'seat',
  'room',
  'appointment',
  'evening',
  'morning',
  'afternoon',
  'dinner',
  'lunch',
  'breakfast',
  'order',
  'booking',
  'reservation',
  'confirm',
  'conform',
  'india',
  'home',
  'number',
  'phone',
  'mobile',
  'call',
]);

const VENUE_TYPE_PATTERN =
  '(?:dhaba|restaurant|restraunt|restuarant|resturant|restrant|hotel|cafe|café|bistro|bakery|eatery|kitchen|tiffin|hospital|clinic|dental|pharmacy|medical|theatre|theater|cinema|convention\\s+hall|banquet\\s+hall|function\\s+hall|hall|palace|resort|lodge|travels|motors|garage|salon|spa|academy|school|college|office|store|mart|emporium)';

function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function cleanVenueCandidate(raw: string): string {
  return raw
    .replace(/\b(?:the|a|an)\b/gi, ' ')
    .replace(/\b(?:call|dial|number|phone|mobile|please|restaurant|restraunt|restuarant|resturant|restrant)\b/gi, ' ')
    .replace(/^[,.\-:\s]+|[,.\-:\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractCustomVenueName(text: string): string | null {
  const withoutNumbers = normalizeSpokenPhoneWords(text)
    .replace(/(?:\+?\d[\d\s-]{5,24}\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!withoutNumbers) return null;

  // Pattern 1: "<Name> <venueType>" (e.g., "santosh dhaba", "spice paradise restaurant")
  // Strips preceding filler/typos like "call the number , the restraunt santosh dhaba"
  const suffixRegex = new RegExp(
    `([A-Za-z][A-Za-z0-9'&-]+(?:\\s+[A-Za-z0-9'&-]+){0,3}\\s+${VENUE_TYPE_PATTERN})\\b`,
    'i'
  );
  const suffixMatch = withoutNumbers.match(suffixRegex);
  if (suffixMatch?.[1]) {
    let candidate = suffixMatch[1]
      .replace(/^(?:(?:call|dial|please|the|a|an|at|in|from|to|for|my|of|on|number|phone|this|is)\s+)+/i, '')
      .trim();
    // Strip leading generic restaurant typo/word when followed by a specific "<Name> dhaba/hotel/cafe"
    candidate = candidate
      .replace(
        /^(?:(?:call|dial|please|the|a|an|at|in|from|to|for|my|of|on|number|phone)\s+)*(?:restaurant|restraunt|restuarant|resturant|restrant)\s+/i,
        ''
      )
      .trim();
    const firstWord = candidate.split(/\s+/)[0]?.toLowerCase() ?? '';
    if (candidate.length >= 4 && !COMMON_NON_ORG_WORDS.has(firstWord)) {
      return toTitleCase(candidate);
    }
  }

  // Pattern 2: "<venueType> <Name>" before action/stop words (e.g., "the restraunt Paradise Grand and confirm...")
  const prefixRegex = new RegExp(
    `\\b(?:restaurant|restraunt|restuarant|resturant|restrant|hotel|cafe|dhaba|hospital|clinic|hall|resort)\\s+([A-Za-z][A-Za-z0-9'&-]+(?:\\s+[A-Za-z0-9'&-]+){0,2})`,
    'i'
  );
  const prefixMatch = withoutNumbers.match(prefixRegex);
  if (prefixMatch?.[1]) {
    const trimmedStop = prefixMatch[1]
      .split(/\s+(?:and|to|for|in|on|at|with|regarding|about|confirm|conform|book|reserve|reservation|table)\b/i)[0]
      .trim();
    const cleaned = cleanVenueCandidate(trimmedStop);
    const firstWord = cleaned.split(/\s+/)[0]?.toLowerCase() ?? '';
    if (cleaned.length >= 3 && !COMMON_NON_ORG_WORDS.has(firstWord)) {
      return toTitleCase(cleaned);
    }
  }

  // Pattern 3: "in/at/from/call <Capitalized Name>"
  const prepMatch = withoutNumbers.match(
    /(?:^|\s)(?:in|at|from|with|call)\s+([A-Z][A-Za-z0-9'&-]+(?:\s+[A-Z0-9][A-Za-z0-9'&-]+){0,3})/
  );
  if (prepMatch?.[1]) {
    const candidate = prepMatch[1].trim();
    const firstWord = candidate.split(/\s+/)[0]?.toLowerCase() ?? '';
    if (candidate.length >= 3 && !COMMON_NON_ORG_WORDS.has(firstWord)) {
      return candidate;
    }
  }

  return null;
}

function sanitizeShortExplicitOrg(raw: string): string | null {
  const withoutNumbers = normalizeSpokenPhoneWords(raw)
    .replace(/(?:\+?\d[\d\s-]{5,24}\d)/g, ' ')
    .replace(/(?:call|dial)\s+(?:the\s+)?(?:number|phone)?/gi, ' ')
    .replace(/\b(?:and\s+)?(?:confirm|conform|book|reserve|check|ask|tell|in\s+the\s+name\s+of|regarding|about)\b.*$/i, ' ')
    .replace(/^(?:the\s+)?(?:restaurant|restraunt|restuarant|resturant|restrant)\s+/i, '')
    .replace(/^[,.\-:\s]+|[,.\-:\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!withoutNumbers || withoutNumbers.length < 2) return null;
  const words = withoutNumbers.split(/\s+/);
  if (words.length > 4) return null;
  const firstLower = words[0]?.toLowerCase() ?? '';
  if (COMMON_NON_ORG_WORDS.has(firstLower) && words.length === 1) return null;
  return toTitleCase(withoutNumbers);
}

function matchDirectoryEntry(text: string): DirectoryEntry | null {
  const lower = text.toLowerCase();

  // Direct organization name match first (including short distinctive names)
  for (const entry of VERIFIED_DIRECTORY) {
    if (lower.includes(entry.name.toLowerCase())) {
      return entry;
    }
  }

  if (lower.includes('spice garden')) {
    return VERIFIED_DIRECTORY.find((e) => e.id === 'spice-garden') ?? null;
  }
  if (lower.includes('city care')) {
    return VERIFIED_DIRECTORY.find((e) => e.id === 'city-care-hospital') ?? null;
  }
  if (lower.includes('lotus theatre') || lower.includes('lotus theater')) {
    return VERIFIED_DIRECTORY.find((e) => e.id === 'lotus-theatre') ?? null;
  }
  if (lower.includes('sunrise gas')) {
    return VERIFIED_DIRECTORY.find((e) => e.id === 'sunrise-gas') ?? null;
  }

  // Check scholarship keywords before generic "money" / "failed" keywords so "scholarship money" always routes to Scholarship
  const isScholarshipKeyword =
    /(scholarship|stipend|fees|tuition|college|university|छात्रवृत्ति|स्कॉलरशिप|फीस|वजीफा|స్కాలర్‌షిప్|స్కాలర్షిప్|ఫీజు|ఉపకారవేతనం|உதவித்தொகை|ஸ்காலர்ஷிப்|கட்டணம்|বৃত্তি|স্কলারশিপ|ফি|शिष्यवृत्ती|स्कॉलरशिप|फी|શિષ્યવૃત્તિ|સ્કોલરશિપ|ફી|ವಿದ್ಯಾರ್ಥಿವೇತನ|ಸ್ಕಾಲರ್‌ಶಿಪ್|ಶುಲ್ಕ|സ്കോളർഷിപ്പ്|ഫീസ്|ਵਜ਼ੀਫ਼ਾ|ਸਕಾಲਰਸ਼ਿਪ|ਫੀਸ)/i.test(
      lower
    );

  const hasExplicitBankWord =
    /(bank|upi|atm|debit|credit|बैंक|यूपीआई|బ్యాంకు|బ్యాంక్|வங்கி|ব্যাংক|बँक|બેંક|ಬ್ಯಾಂಕ್|ബാങ്ക്|ਬੈਂਕ)/i.test(
      lower
    );

  if (isScholarshipKeyword && !hasExplicitBankWord) {
    if (/(portal|national|level 3|पोर्टल|నేషనల్)/i.test(lower)) {
      return VERIFIED_DIRECTORY.find((e) => e.id === 'national-grievance') ?? null;
    }
    if (/(higher education|cell|level 2|उच्च शिक्षा|ఉన్నత విద్య)/i.test(lower)) {
      return VERIFIED_DIRECTORY.find((e) => e.id === 'higher-education-cell') ?? null;
    }
    return VERIFIED_DIRECTORY.find((e) => e.id === 'state-scholarship') ?? null;
  }

  // Escalation checks for bank
  const isBankKeyword =
    /(bank|transaction|payment|upi|debit|credit|atm|refund|account|paise|money|transfer|failed|बैंक|लेनदेन|ट्रांजेक्शन|पेमेंट|पैसे|रुपये|यूपीआई|खाता|బ్యాంకు|బ్యాంక్|లావాదేవీ|డబ్బు|చెల్లింపు|పేమెంట్|வங்கி|பரிவர்த்தனை|பணம்|ব্যাংক|লেনদেন|টাকা|बँक|व्यवहार|पैसे|બેંક|વ્યવહાર|પૈસા|ಬ್ಯಾಂಕ್|ವಹಿವಾಟು|ಹಣ|ബാങ്ക്|ഇടപാട്|പണം|ਬੈਂਕ|ਲੈਣ-ਦੇਣ|ਪੈਸੇ)/i.test(
      lower
    );

  if (isBankKeyword) {
    if (/(ombudsman|rbi|level 3|लोकपाल|అంబుడ్స్‌మన్)/i.test(lower)) {
      return VERIFIED_DIRECTORY.find((e) => e.id === 'banking-ombudsman') ?? null;
    }
    if (/(nodal|escalat|level 2|नोडल|నోడల్)/i.test(lower)) {
      return VERIFIED_DIRECTORY.find((e) => e.id === 'bnb-nodal') ?? null;
    }
    return VERIFIED_DIRECTORY.find((e) => e.id === 'bnb-care') ?? null;
  }

  if (isScholarshipKeyword) {
    if (/(portal|national|level 3|पोर्टल|నేషనల్)/i.test(lower)) {
      return VERIFIED_DIRECTORY.find((e) => e.id === 'national-grievance') ?? null;
    }
    if (/(higher education|cell|level 2|उच्च शिक्षा|ఉన్నత విద్య)/i.test(lower)) {
      return VERIFIED_DIRECTORY.find((e) => e.id === 'higher-education-cell') ?? null;
    }
    return VERIFIED_DIRECTORY.find((e) => e.id === 'state-scholarship') ?? null;
  }

  return null;
}

function findDirectorySuggestions(text: string): DirectoryEntry[] {
  const lower = text.toLowerCase();
  const matches: DirectoryEntry[] = [];

  const pushById = (id: string) => {
    const found = VERIFIED_DIRECTORY.find((e) => e.id === id);
    if (found && !matches.some((m) => m.id === found.id)) {
      matches.push(found);
    }
  };

  if (
    /(restaurant|restraunt|restuarant|resturant|dhaba|dining|hotel|dinner|lunch|table|food|cafe|रेस्टोरेंट|रेस्तरां|होटल|खाना|రెస్టారెంట్|హోటల్|భోజనం|உணவகம்|ரெஸ்டாரன்ட்|রেস্তোরাঁ|রেস্টুরেন্ট|रेस्टॉरंट|हॉटेल|રેસ્ટોરન્ટ|હોટલ|ರೆಸ್ಟೋರೆಂಟ್|ಹೋಟೆಲ್|റെസ്റ്റോറന്റ്|ഹോട്ടൽ|ਰੈਸਟੋਰੈਂਟ|ਹੋਟਲ)/i.test(
      lower
    )
  ) {
    pushById('spice-garden');
  }

  if (
    /(hospital|doctor|clinic|appointment|medical|अस्पताल|डॉक्टर|इलाज|हॉस्पिटल|ఆసుపత్రి|హాస్పిటల్|డాక్టర్|மருத்துவமனை|டாக்டர்|হাসপাতাল|ডাক্তার|रुग्णालय|हॉस्पिटल|डॉक्टर|હોસ્પિટલ|ડૉક્ટર|ಆಸ್ಪತ್ರೆ|ವೈದ್ಯರು|ആശുപത്രി|ഡോക്ടർ|ਹਸਪਤਾਲ|ਡਾਕਟਰ)/i.test(
      lower
    )
  ) {
    pushById('city-care-hospital');
  }

  if (
    /(gas|cylinder|lpg|cooking gas|गैस|सिलेंडर|एलपीजी|बुकिंग|గ్యాస్|సిలిండర్|ఎల్‌పిజి|கேஸ்|சிலிண்டர்|গ্যাস|সিলিন্ডার|गॅस|सिलिंडर|ગેસ|સિલિન્ડર|ಗ್ಯಾಸ್|ಸಿಲಿಂಡರ್|ഗ്യാസ്|സിലിണ്ടർ|ਗੈਸ|ਸਿਲੰਡਰ)/i.test(
      lower
    )
  ) {
    pushById('sunrise-gas');
  }

  if (
    /(theatre|theater|movie|cinema|box office|show|थिएटर|सिनेमा|मूवी|థియేటర్|సినిమా|திரையரங்கம்|சினிமா|থিয়েটার|সিনেমা|थिएटर|सिनेमा|થિયેટર|સિનેમા|ಥಿಯೇಟರ್|ಸಿನಿಮಾ|തിയേറ്റർ|സിനിമ|ਥੀਏਟਰ|ਸਿਨੇਮਾ)/i.test(
      lower
    )
  ) {
    pushById('lotus-theatre');
  }

  return matches;
}

function detectNonDirectoryOrganization(text: string): string | null {
  const lower = text.toLowerCase();

  // DTH / Dish / Cable keywords
  if (
    /(dth|dish|set top box|set-top|cable tv|డిటిహెచ్|డిష్|डीटीएच|डिश|டிடிஎச்|டிஷ்|ডিটিএইচ|ডিশ|डीटीएच|डिश|ડીટીએચ|ડિશ|ಡಿಟಿಎಚ್|ಡಿಶ್|ഡിടിഎച്ച്|ഡിഷ്|ਡੀਟੀਐਚ|ਡਿਸ਼)/i.test(
      lower
    )
  ) {
    return 'DTH Service Helpline';
  }

  // Common Indian brands/services not in the fictional directory
  const knownExternalBrands = [
    'Airtel',
    'Jio',
    'Vi',
    'BSNL',
    'Tata Play',
    'Dish TV',
    'Sun Direct',
    'Swiggy',
    'Zomato',
    'IRCTC',
    'Indane',
    'Bharat Gas',
    'HP Gas',
    'Amazon',
    'Flipkart',
    'Paytm',
    'PhonePe',
    'Google Pay',
  ];

  for (const brand of knownExternalBrands) {
    if (lower.includes(brand.toLowerCase())) {
      return `${brand} Helpline`;
    }
  }

  return null;
}

export function parseProblemToPlan(
  problemText: string,
  languageCode: LanguageCode,
  familyMemberName?: string | null,
  explicitOrgAnswer?: string | null
): ParseResult {
  const combinedText = explicitOrgAnswer
    ? `${problemText} ${explicitOrgAnswer}`.trim()
    : problemText.trim();

  const extractedPhone = extractPhoneNumber(combinedText);
  const extractedAmount = extractAmount(combinedText, extractedPhone);

  // 1. Check Verified Directory match (if user didn't explicitly supply a custom 10-12 digit number)
  const directoryMatch = matchDirectoryEntry(combinedText);

  if (directoryMatch && !extractedPhone) {
    const scenarioId =
      directoryMatch.type === 'bank'
        ? 'bank'
        : directoryMatch.type === 'scholarship'
          ? 'scholarship'
          : 'general';

    const summary = buildLocalPlanSummary({
      problemText,
      organizationName: directoryMatch.name,
      amount: extractedAmount,
      languageCode,
      familyMemberName,
    });

    return {
      needsOrganization: false,
      plan: {
        scenarioId,
        problemText,
        organizationName: directoryMatch.name,
        phoneNumber: directoryMatch.number,
        trustStatus: 'verified',
        amount: extractedAmount,
        sourceUrl: directoryMatch.sourceUrl,
        lastVerified: directoryMatch.lastVerified,
        escalationLevel: directoryMatch.escalationLevel,
        summary,
      },
    };
  }

  const isDthText =
    /(dth|dish|set top box|set-top|cable tv|tata play|sun direct|డిటిహెచ్|డిష్|डीटीएच|डिश|டிடிஎச்|டிஷ்|ডিটিএইচ|ডিশ|ડીટીએચ|ડિશ|ಡಿಟಿಎಚ್|ಡಿಶ್|ഡിടിഎച്ച്|ഡിഷ്|ਡੀਟੀਐਚ|ਡਿਸ਼)/i.test(
      combinedText
    );

  // 2. User provided a 10-12 digit phone number -> Yellow "Provided by you"
  if (extractedPhone) {
    const knownExternal = detectNonDirectoryOrganization(combinedText);
    const customVenue =
      (explicitOrgAnswer ? extractCustomVenueName(explicitOrgAnswer) : null) ||
      extractCustomVenueName(combinedText) ||
      (explicitOrgAnswer ? sanitizeShortExplicitOrg(explicitOrgAnswer) : null);

    const orgName =
      customVenue ||
      directoryMatch?.name ||
      knownExternal ||
      'Provided Helpline';

    const scenarioId =
      directoryMatch?.type === 'bank'
        ? 'bank'
        : directoryMatch?.type === 'scholarship'
          ? 'scholarship'
          : isDthText
            ? 'dth'
            : 'general';

    const cleanProblemForSummary =
      explicitOrgAnswer && problemText.trim().length < 18
        ? explicitOrgAnswer.trim()
        : problemText;

    const summary = buildLocalPlanSummary({
      problemText: cleanProblemForSummary,
      organizationName: orgName,
      amount: extractedAmount,
      languageCode,
      familyMemberName,
    });

    return {
      needsOrganization: false,
      plan: {
        scenarioId,
        problemText: cleanProblemForSummary,
        organizationName: orgName,
        phoneNumber: extractedPhone,
        trustStatus: 'provided',
        amount: extractedAmount,
        summary,
      },
    };
  }

  // If user tried to speak/type a phone number (e.g., "call the number 945623184") that got cut off short of 10 digits,
  // ask cleanly for the full number or organization rather than inventing a fake 1800 number.
  const incompletePhone = hasIncompletePhoneAttempt(combinedText);

  // 3. Non-directory recognizable brand/service (e.g., DTH, Airtel, Swiggy) -> Orange "Found by search, not verified"
  const externalOrg = detectNonDirectoryOrganization(combinedText);
  if (externalOrg && !incompletePhone) {
    const pretendNumber = generateDeterministicSearchNumber(externalOrg);
    const scenarioId = isDthText ? 'dth' : 'general';
    const summary = buildLocalPlanSummary({
      problemText,
      organizationName: externalOrg,
      amount: extractedAmount,
      languageCode,
      familyMemberName,
    });

    return {
      needsOrganization: false,
      plan: {
        scenarioId,
        problemText,
        organizationName: externalOrg,
        phoneNumber: pretendNumber,
        trustStatus: 'search',
        amount: extractedAmount,
        summary,
      },
    };
  }

  // If user explicitly answered the "Which place or phone number should I call?" prompt with a venue name
  if (explicitOrgAnswer && explicitOrgAnswer.trim().length > 0 && !incompletePhone) {
    const cleanOrg =
      extractCustomVenueName(explicitOrgAnswer) ||
      extractCustomVenueName(combinedText) ||
      sanitizeShortExplicitOrg(explicitOrgAnswer);

    if (cleanOrg) {
      const pretendNumber = generateDeterministicSearchNumber(cleanOrg);
      const scenarioId = isDthText ? 'dth' : 'general';
      const summary = buildLocalPlanSummary({
        problemText,
        organizationName: cleanOrg,
        amount: extractedAmount,
        languageCode,
        familyMemberName,
      });

      return {
        needsOrganization: false,
        plan: {
          scenarioId,
          problemText,
          organizationName: cleanOrg,
          phoneNumber: pretendNumber,
          trustStatus: 'search',
          amount: extractedAmount,
          summary,
        },
      };
    }
  }

  // 4. Cannot identify a verified/known organization (or phone number was cut off) -> ask user for org/number & show relevant suggestions
  const suggestions = findDirectorySuggestions(combinedText);
  return {
    needsOrganization: true,
    plan: null,
    suggestions,
  };
}
