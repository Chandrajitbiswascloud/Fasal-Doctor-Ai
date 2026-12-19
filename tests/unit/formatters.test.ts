import { describe, it, expect } from 'vitest';
import { formatConfidence, getSeverityColor, translateSeverity } from '@/utils/formatters';

describe('Formatters Unit Tests', () => {
  it('correctly formats confidence percentages and clamps values', () => {
    expect(formatConfidence(94.2)).toBe('94%');
    expect(formatConfidence(100)).toBe('100%');
    expect(formatConfidence(0)).toBe('0%');
    expect(formatConfidence(-10)).toBe('0%');
    expect(formatConfidence(150)).toBe('100%');
  });

  it('returns valid theme styling classes for all severity levels', () => {
    const critical = getSeverityColor('critical');
    expect(critical.badge).toContain('bg-red-600');

    const high = getSeverityColor('high');
    expect(high.badge).toContain('bg-orange-500');

    const moderate = getSeverityColor('moderate');
    expect(moderate.badge).toContain('bg-amber-500');

    const low = getSeverityColor('low');
    expect(low.badge).toContain('bg-emerald-600');
  });

  it('translates severity correctly to Bengali, Hindi, and English', () => {
    expect(translateSeverity('critical', 'hi')).toBe('गंभीर / अति तीव्र');
    expect(translateSeverity('high', 'hi')).toBe('उच्च प्रकोप');
    expect(translateSeverity('moderate', 'en')).toBe('MODERATE');
  });
});
