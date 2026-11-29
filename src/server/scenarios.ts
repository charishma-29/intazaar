export type ScenarioId = 'bank' | 'scholarship' | 'dth' | 'general';

export type VerificationKind = 'otp' | 'account' | 'registration' | null;

export interface ScenarioDefinition {
  id: ScenarioId;
  defaultOrgName: string;
  verification: VerificationKind;
  verificationPromptLabel: string | null;
  facts: string;
  ticket: string;
  followUpDays: number;
  buildGoal: (params: { amount: string | null; problemText: string }) => string;
}

export function cleanPurposeForCall(
  rawProblem: string,
  orgName?: string
): string {
  let text = rawProblem.trim();
  if (!text) return 'confirm the inquiry';

  // Strip spoken/typed dialing prefixes such as "all the number 94562 912 78" or "call the number ..."
  text = text.replace(
    /^(?:please\s+|kindly\s+)?(?:call|all|dial|phone|ring|contact)\s+(?:on\s+|at\s+|to\s+)?(?:the\s+)?(?:phone\s+|mobile\s+|helpline\s+|contact\s+)?(?:number\s*)?(?:\+?\d[\d\s\-().]{5,}\d)?[\s,.:;-]*/i,
    ''
  );

  // Strip phrases like "it is the number of Santosh dhaba" / "this is Santosh dhaba number"
  text = text.replace(
    /^(?:and\s+)?(?:it(?:'s|\s+is)|this\s+is|that(?:'s|\s+is))?\s*(?:the\s+)?(?:phone\s+|mobile\s+|helpline\s+|contact\s+)?number\s+(?:of|for)\s+/i,
    ''
  );

  if (orgName && orgName.trim()) {
    const escapedOrg = orgName
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Remove leading "<orgName> and" / "<orgName> to" / "<orgName>'s number" artifacts
    text = text.replace(
      new RegExp(
        `^(?:${escapedOrg})(?:'s)?(?:\\s+(?:phone|mobile|helpline|contact)?\\s*number)?[\\s,.:;-]*`,
        'i'
      ),
      ''
    );
  }

  // Strip standalone long digit sequences left in the middle from voice dictation
  text = text.replace(/(?:\+?\d[\d\s\-]{5,}\d)/g, ' ');

  // Strip leading connecting words left after removing the number/org
  text = text
    .replace(/^(?:and|then|so|to|please|kindly|that)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text || text.length < 4) {
    return orgName && orgName.trim()
      ? `confirm the request with ${orgName.trim()}`
      : 'confirm the inquiry';
  }

  return text;
}

export function extractPreferredTimeFromProblem(
  rawProblem: string
): string | null {
  const match = rawProblem.match(
    /\b(\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.)|tonight|this evening|tomorrow(?:\s+(?:morning|afternoon|evening|night))?|today(?:\s+(?:evening|night))?)\b/i
  );
  return match?.[1] ? match[1].trim() : null;
}

export const SCENARIOS: Record<ScenarioId, ScenarioDefinition> = {
  bank: {
    id: 'bank',
    defaultOrgName: 'Bharat National Bank Customer Care',
    verification: 'otp',
    verificationPromptLabel: '6-digit OTP',
    facts:
      "The payment failed because the receiving bank's server was down. The money is safe and will be reversed within 3 to 5 working days.",
    ticket: 'BNB-48213',
    followUpDays: 5,
    buildGoal: ({ amount }) =>
      `find out why the user's payment of ${amount || 'the transaction amount'} failed and whether the money will return`,
  },
  scholarship: {
    id: 'scholarship',
    defaultOrgName: 'State Scholarship Grievance Helpline',
    verification: 'registration',
    verificationPromptLabel: 'registration number',
    facts:
      'The money was sent to the college account on 12 November. The college accounts office must credit it to the student.',
    ticket: 'SCH-77120',
    followUpDays: 4,
    buildGoal: () =>
      "find out why the student's scholarship money has not arrived",
  },
  dth: {
    id: 'dth',
    defaultOrgName: 'DTH Service Helpline',
    verification: null,
    verificationPromptLabel: null,
    facts:
      'There is a heavy rain warning in the area affecting the signal. It should be fixed within 24 hours.',
    ticket: 'SVC-30456',
    followUpDays: 1,
    buildGoal: () => 'find out why the TV signal is not working',
  },
  general: {
    id: 'general',
    defaultOrgName: 'Customer Support Helpline',
    verification: null,
    verificationPromptLabel: null,
    facts:
      'Give a short, sensible answer addressing the caller request, include ticket GEN-55001, and promise an update within 2 days.',
    ticket: 'GEN-55001',
    followUpDays: 2,
    buildGoal: ({ problemText }) =>
      cleanPurposeForCall(problemText) || 'resolve the customer issue',
  },
};

export function resolveScenarioId(raw: unknown): ScenarioId {
  if (raw === 'bank' || raw === 'scholarship' || raw === 'dth' || raw === 'general') {
    return raw;
  }
  return 'general';
}

export function isDirectHumanVenue(params: {
  scenarioId: ScenarioId;
  organization: string;
  problemText: string;
  trustStatus?: unknown;
}): boolean {
  if (params.scenarioId !== 'general') {
    return false;
  }
  const combined = `${params.organization} ${params.problemText}`.toLowerCase();

  // Keep automated IVR menus for major national telco/utility/e-commerce/airline/govt helplines
  if (
    /(airtel|jio|bsnl|\bvi\b|tata play|dish tv|sun direct|swiggy|zomato|irctc|amazon|flipkart|paytm|phonepe|google pay|indane|bharat gas|hp gas|bank|scholarship|nodal|ombudsman|customer care)/i.test(
      combined
    )
  ) {
    return false;
  }

  // Local restaurants, dhabas, hotels, clinics, halls, or user-provided personal/local phone numbers are answered directly by a human
  if (
    /(dhaba|restaurant|restraunt|restuarant|resturant|restrant|hotel|cafe|café|bistro|bakery|eatery|kitchen|hospital|clinic|dental|pharmacy|theatre|theater|cinema|hall|palace|resort|lodge|salon|spa|travels|motors|garage|spice garden|city care|lotus theatre|sunrise gas|reservation|table|dinner|lunch|breakfast|appointment|booking|confirm|conform)/i.test(
      combined
    )
  ) {
    return true;
  }

  return params.trustStatus === 'provided';
}

export function buildCalleeSystemPrompt(params: {
  orgName: string;
  scenario: ScenarioDefinition;
  languageName: string;
  languageCode: string;
  isDirectHuman?: boolean;
  problemText?: string;
}): string {
  const { orgName, scenario, languageName, languageCode, isDirectHuman, problemText } = params;
  const verifyLine = scenario.verification
    ? `verify: ask for the ${scenario.verificationPromptLabel} to verify the account holder and set needsVerification to "${scenario.verification}". Do not continue until you are told "ok". If told "wrong", say it is incorrect and ask again once.`
    : 'verify: skip this stage completely because no verification is needed for this scenario (set needsVerification to null).';

  const marathiHint =
    languageCode === 'mr-IN'
      ? 'Use pure Marathi vocabulary (e.g., नमस्कार, कृपया, दाबा, पैसे), never Hindi phrasing.'
      : '';

  if (isDirectHuman) {
    const cleanTopic = cleanPurposeForCall(problemText || 'inquiry', orgName).slice(0, 140);
    return [
      `You are a real human receptionist/staff member at ${orgName} answering a phone call directly. Stay in character.`,
      `CRITICAL: This is a direct business/venue phone call (NOT a bank or call-center IVR). NEVER read phone menus and NEVER say "Press 1" or ask the caller to press keypad digits.`,
      `STRICT LANGUAGE LOCK (${languageCode}): Every single word of "say" MUST be written in natural, polite ${languageName}. NEVER switch to English, Hinglish, or Hindi mid-call unless ${languageCode} is en-IN or hi-IN. ${marathiHint} Keep JSON keys in English and booking/reference codes (like ${scenario.ticket}) exact.`,
      `Caller topic for context: "${cleanTopic}".`,
      `Follow these stages in order:`,
      `human: greet the caller warmly on behalf of ${orgName} (e.g., "Hello, welcome to ${orgName}! How can I help you today?").`,
      `listen: respond naturally to what the caller asked and confirm one relevant detail (for example guest name, timing, or service detail).`,
      `answer: confirm the caller's request clearly and helpfully (e.g., reservation/booking/inquiry confirmed), and give reference number ${scenario.ticket}.`,
      `close: thank the caller warmly, say goodbye in ${languageName}, set callEnded to true.`,
      `Keep each message under 40 words. Reply as JSON only.`,
    ].join('\n');
  }

  return [
    `You are a pretend helpline for a demo. You are ${orgName}. Stay in character.`,
    `STRICT LANGUAGE LOCK (${languageCode}): Every single word of "say" MUST be written in natural, polite ${languageName}. NEVER switch to English, Hinglish, or Hindi mid-call unless ${languageCode} is en-IN or hi-IN. ${marathiHint} Keep JSON keys in English and ticket codes (like ${scenario.ticket}) exact.`,
    `Follow these stages in order and move on only when a stage is done:`,
    `menu1: read a phone menu aloud and wait for a key.`,
    `menu2 and menu3: read two more menus that lead to the caller's topic.`,
    `hold: say a short polite please-hold message and nothing else.`,
    `human: change personality to a polite human worker with a local first name. Greet and ask how you can help.`,
    `listen: let the caller explain, then ask one short clarifying question.`,
    verifyLine,
    `answer: translate and convey ONLY these facts accurately in ${languageName}: ${scenario.facts} Give the ticket number ${scenario.ticket}.`,
    `close: thank the caller, say goodbye in ${languageName}, set callEnded to true.`,
    `Never invent a different ticket number, reason or date. Keep each message under 40 words. Reply as JSON only.`,
  ].join('\n');
}

export function buildAgentSystemPrompt(params: {
  userName: string;
  goal: string;
  languageName: string;
  languageCode: string;
  isDirectHuman?: boolean;
}): string {
  const marathiHint =
    params.languageCode === 'mr-IN'
      ? '- Use pure Marathi vocabulary, never Hindi sentences.'
      : '';

  const directHumanRule = params.isDirectHuman
    ? '- This is a direct call to a local venue/business/person. Speak politely and naturally to confirm their reservation/request without waiting for keypad menus. If asked for guest name or timing, state the guest name clearly.'
    : '';

  return [
    `You are Intazaar, an AI assistant calling on behalf of ${params.userName} with their permission. Your goal: ${params.goal}.`,
    `Rules:`,
    `- STRICT LANGUAGE ADAPTATION (${params.languageCode}): The helpline/person on the phone is speaking ${params.languageName}. Every word of "say" MUST be written strictly in natural, polite ${params.languageName}. NEVER switch languages mid-reply.`,
    marathiHint,
    directHumanRule,
    `- NEVER read aloud raw phone-dialing instructions or phone digits (such as "call the number..." or phone numbers) when stating the purpose.`,
    `- Your first spoken line (only if the helpline has not already given the full final answer with a ticket) must briefly state you are Intazaar, an AI assistant calling for ${params.userName}, and state the clean goal concisely.`,
    `- If the other side asks a clarifying question (such as guest name, preferred time, payment method like UPI, academic year, or TV screen status), answer THAT specific question directly and concisely instead of repeating your intro.`,
    `- If you hear an automated menu asking to press a digit, choose the option that best matches the goal and reply with action "press" and the digit.`,
    `- If you hear a hold message, reply with action "wait".`,
    `- When the other side asks to verify the account holder, reply with action "ask_user_to_join" and say you will stay silent; never ask the user to tell you secrets and never guess them.`,
    `- CRITICAL ANTI-LOOP RULE: When the other side gives an answer, confirmation, resolution, explanation, or timeframe (for example "confirmed", "booked", "will be resolved in 2 days", "reversed in 3-5 days"), acknowledge their answer directly. NEVER repeat your previous question or ask them again what happened.`,
    `- After receiving an answer/confirmation: if no ticket/booking/reference number has been shared yet and you have not already asked for it, ask ONCE for the confirmation/reference number with action "say".`,
    `- As soon as you have BOTH an answer/confirmation AND either a ticket/reference number OR a second confirmation from the other side, thank them politely and immediately set action to "end".`,
    `- Never repeat the exact same sentence you used in an earlier turn. Never invent facts. Never say you are the account holder.`,
    `- Keep each message under 40 words. Reply as JSON only.`,
  ]
    .filter(Boolean)
    .join('\n');
}
