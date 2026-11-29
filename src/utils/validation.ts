export interface MobileValidationResult {
  valid: boolean;
  normalized: string;
  digits10: string;
}

const KNOWN_FAKE_10_DIGITS = new Set([
  '9876543210',
  '9876543211',
  '9876543212',
  '9123456789',
  '9123456780',
  '8987654321',
  '8765432109',
  '7654321098',
  '6543210987',
  '6789012345',
]);

export function validateIndianMobile(raw: string): MobileValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', digits10: '' };
  }

  let digits = trimmed.replace(/[\s\-().+]/g, '');
  if (!/^\d+$/.test(digits)) {
    return { valid: false, normalized: '', digits10: '' };
  }

  // Strip country code +91 / 91 or trunk 0 only when exact expected length
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  // Must be exactly 10 digits and start with valid Indian mobile series 6, 7, 8, or 9
  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
    return { valid: false, normalized: '', digits10: '' };
  }

  // Reject all identical digits (e.g. 9999999999, 8888888888, 0000000000)
  if (/^(\d)\1{9}$/.test(digits)) {
    return { valid: false, normalized: '', digits10: '' };
  }

  // Reject known sequential dummy numbers
  if (KNOWN_FAKE_10_DIGITS.has(digits)) {
    return { valid: false, normalized: '', digits10: '' };
  }

  return {
    valid: true,
    digits10: digits,
    normalized: `+91 ${digits.slice(0, 5)}-${digits.slice(5)}`,
  };
}

const VALID_TOP_LEVEL_TLDS = new Set([
  'com',
  'in',
  'org',
  'net',
  'edu',
  'gov',
  'mil',
  'int',
  'info',
  'biz',
  'co',
  'io',
  'ai',
  'me',
  'us',
  'uk',
  'ca',
  'au',
  'de',
  'fr',
  'jp',
  'sg',
  'ae',
  'app',
  'dev',
  'tech',
  'online',
  'site',
  'store',
  'xyz',
  'pro',
]);

const VALID_COMPOUND_SUFFIXES = new Set([
  'co.in',
  'org.in',
  'net.in',
  'edu.in',
  'ac.in',
  'gov.in',
  'nic.in',
  'res.in',
  'gen.in',
  'ind.in',
  'co.uk',
  'org.uk',
  'ac.uk',
  'gov.uk',
  'com.au',
  'com.sg',
]);

export function validateEmailId(raw: string): { valid: boolean; normalized: string } {
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254 || /\s/.test(email)) {
    return { valid: false, normalized: '' };
  }

  const parts = email.split('@');
  if (parts.length !== 2) {
    return { valid: false, normalized: '' };
  }

  const [local, domain] = parts;
  if (!local || local.length > 64 || !domain || domain.length > 253) {
    return { valid: false, normalized: '' };
  }

  // Local part rules: no leading/trailing dot, no consecutive dots
  if (
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    !/^[a-z0-9._+-]+$/.test(local)
  ) {
    return { valid: false, normalized: '' };
  }

  // Domain must contain at least one dot (e.g. gmail.com, yahoo.co.in; reject @gmail)
  if (
    !domain.includes('.') ||
    domain.startsWith('.') ||
    domain.endsWith('.') ||
    domain.includes('..')
  ) {
    return { valid: false, normalized: '' };
  }

  const domainLabels = domain.split('.');
  if (domainLabels.length < 2) {
    return { valid: false, normalized: '' };
  }

  for (const label of domainLabels) {
    if (
      !label ||
      label.length > 63 ||
      label.startsWith('-') ||
      label.endsWith('-') ||
      !/^[a-z0-9-]+$/.test(label)
    ) {
      return { valid: false, normalized: '' };
    }
  }

  const tld = domainLabels[domainLabels.length - 1];
  const lastTwo =
    domainLabels.length >= 3
      ? `${domainLabels[domainLabels.length - 2]}.${tld}`
      : '';

  const hasValidCompound = lastTwo ? VALID_COMPOUND_SUFFIXES.has(lastTwo) : false;
  const hasValidTld = VALID_TOP_LEVEL_TLDS.has(tld);

  if (!hasValidCompound && !hasValidTld) {
    return { valid: false, normalized: '' };
  }

  // Prevent malformed domains like user@gmail.in? Wait: gmail.in isn't real vs gmail.com,
  // Actually allow standard valid providers + corporate domains as long as TLD is valid
  // Reject obvious typo domains like gmail.co / yahoo.co when someone forgot the 'm'
  const secondLast = domainLabels[domainLabels.length - 2];
  if (
    (secondLast === 'gmail' ||
      secondLast === 'yahoo' ||
      secondLast === 'hotmail' ||
      secondLast === 'outlook' ||
      secondLast === 'icloud' ||
      secondLast === 'rediffmail') &&
    tld === 'co' &&
    !hasValidCompound
  ) {
    return { valid: false, normalized: '' };
  }

  return { valid: true, normalized: email };
}
