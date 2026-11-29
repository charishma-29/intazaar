import type { LanguageCode } from '../types.ts';

export interface LocalSummaryParams {
  problemText: string;
  organizationName: string;
  amount: string | null;
  languageCode: LanguageCode;
  familyMemberName?: string | null;
}

function cleanSnippet(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, ' ');
  if (trimmed.length <= 120) {
    return trimmed;
  }
  return `${trimmed.slice(0, 117).trim()}...`;
}

export function buildLocalPlanSummary({
  problemText,
  organizationName,
  amount,
  languageCode,
  familyMemberName,
}: LocalSummaryParams): string {
  const snippet = cleanSnippet(problemText);
  const amt = amount ? ` (${amount})` : '';
  const behalf = familyMemberName ? familyMemberName.trim() : '';

  switch (languageCode) {
    case 'hi-IN':
      return behalf
        ? `${behalf} की ओर से ${organizationName} को "${snippet}"${amt} के बारे में कॉल करने की तैयारी है।`
        : `${organizationName} को "${snippet}"${amt} के बारे में कॉल करने की तैयारी है।`;
    case 'te-IN':
      return behalf
        ? `${behalf} తరపున "${snippet}"${amt} సమస్యపై ${organizationName}కు కాల్ చేయడానికి సిద్ధంగా ఉంది.`
        : `"${snippet}"${amt} సమస్యపై ${organizationName}కు కాల్ చేసి కారణం తెలుసుకోవడానికి సిద్ధంగా ఉంది.`;
    case 'ta-IN':
      return behalf
        ? `${behalf} சார்பாக "${snippet}"${amt} குறித்து ${organizationName}-ஐ அழைக்கத் தயார்.`
        : `"${snippet}"${amt} குறித்து ${organizationName}-ஐ அழைக்கத் தயார்.`;
    case 'bn-IN':
      return behalf
        ? `${behalf}-এর পক্ষ থেকে "${snippet}"${amt} বিষয়ে ${organizationName}-কে কল করার প্রস্তুতি নেওয়া হয়েছে।`
        : `"${snippet}"${amt} বিষয়ে ${organizationName}-কে কল করার প্রস্তুতি নেওয়া হয়েছে।`;
    case 'mr-IN':
      return behalf
        ? `${behalf} यांच्या वतीने "${snippet}"${amt} या समस्येसाठी ${organizationName} ला कॉल करण्याची तयारी आहे.`
        : `"${snippet}"${amt} या समस्येसाठी ${organizationName} ला कॉल करण्याची तयारी आहे.`;
    case 'gu-IN':
      return behalf
        ? `${behalf} વતી "${snippet}"${amt} અંગે ${organizationName} ને કૉલ કરવાની તૈયારી છે.`
        : `"${snippet}"${amt} અંગે ${organizationName} ને કૉલ કરવાની તૈયારી છે.`;
    case 'kn-IN':
      return behalf
        ? `${behalf} ಪರವಾಗಿ "${snippet}"${amt} ಕುರಿತು ${organizationName} ಗೆ ಕರೆ ಮಾಡಲು ಸಿದ್ಧವಾಗಿದೆ.`
        : `"${snippet}"${amt} ಕುರಿತು ${organizationName} ಗೆ ಕರೆ ಮಾಡಲು ಸಿದ್ಧವಾಗಿದೆ.`;
    case 'ml-IN':
      return behalf
        ? `${behalf}-ന് വേണ്ടി "${snippet}"${amt} സംബന്ധിച്ച് ${organizationName}-നെ വിളിക്കാൻ തയ്യാറാണ്.`
        : `"${snippet}"${amt} സംബന്ധിച്ച് ${organizationName}-നെ വിളിക്കാൻ തയ്യാറാണ്.`;
    case 'pa-IN':
      return behalf
        ? `${behalf} ਵੱਲੋਂ "${snippet}"${amt} ਬਾਰੇ ${organizationName} ਨੂੰ ਕਾਲ ਕਰਨ ਲਈ ਤਿਆਰ ਹੈ।`
        : `"${snippet}"${amt} ਬਾਰੇ ${organizationName} ਨੂੰ ਕਾਲ ਕਰਨ ਲਈ ਤਿਆਰ ਹੈ।`;
    case 'en-IN':
    default:
      return behalf
        ? `Ready to call ${organizationName} on behalf of ${behalf} about "${snippet}"${amt}.`
        : `Ready to call ${organizationName} about "${snippet}"${amt}.`;
  }
}
