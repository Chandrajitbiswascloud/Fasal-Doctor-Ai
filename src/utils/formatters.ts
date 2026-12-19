import { SeverityLevel } from "@/types/crop";

export function formatConfidence(confidence: number): string {
  const clamped = Math.max(0, Math.min(100, confidence));
  return `${clamped.toFixed(0)}%`;
}

export function getSeverityColor(severity: SeverityLevel): {
  badge: string;
  text: string;
  bg: string;
  border: string;
} {
  switch (severity) {
    case 'critical':
      return {
        badge: 'bg-red-600 text-white',
        text: 'text-red-700',
        bg: 'bg-red-50',
        border: 'border-red-300',
      };
    case 'high':
      return {
        badge: 'bg-orange-500 text-white',
        text: 'text-orange-700',
        bg: 'bg-orange-50',
        border: 'border-orange-300',
      };
    case 'moderate':
      return {
        badge: 'bg-amber-500 text-white',
        text: 'text-amber-700',
        bg: 'bg-amber-50',
        border: 'border-amber-300',
      };
    case 'low':
    default:
      return {
        badge: 'bg-emerald-600 text-white',
        text: 'text-emerald-700',
        bg: 'bg-emerald-50',
        border: 'border-emerald-300',
      };
  }
}

export function formatDateTime(isoString: string, locale: string = 'en'): string {
  try {
    const date = new Date(isoString);
    const resolvedLocale = locale === 'bn' ? 'bn-IN' : locale === 'hi' ? 'hi-IN' : 'en-IN';
    return new Intl.DateTimeFormat(resolvedLocale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function translateSeverity(severity: SeverityLevel, locale: string = 'en'): string {
  if (locale === 'bn') {
    switch (severity) {
      case 'critical': return 'মারাত্মক / অতি তীব্র';
      case 'high': return 'উচ্চ প্রকোপ';
      case 'moderate': return 'মাঝারি প্রভাব';
      case 'low': return 'কম / প্রাথমিক';
    }
  }
  if (locale === 'hi') {
    switch (severity) {
      case 'critical': return 'गंभीर / अति तीव्र';
      case 'high': return 'उच्च प्रकोप';
      case 'moderate': return 'मध्यम प्रभाव';
      case 'low': return 'हल्का / शुरुआती';
    }
  }
  return severity.toUpperCase();
}
