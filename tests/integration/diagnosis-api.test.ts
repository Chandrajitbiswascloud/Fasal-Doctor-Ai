import { describe, it, expect } from 'vitest';
import { diagnoseCropLeaf } from '@/services/gemini';

describe('Diagnosis Service Integration Tests', () => {
  it('returns structured fallback diagnosis without API key in dev mode', async () => {
    const mockBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const result = await diagnoseCropLeaf(mockBase64, 'image/png', 'Tomato', 'en');

    expect(result).toBeDefined();
    expect(result.crop).toBeDefined();
    expect(result.condition).toBeDefined();
    expect(result.condition.confidence).toBeGreaterThan(0);
    expect(result.treatments.organic.length).toBeGreaterThan(0);
    expect(result.treatments.chemical.length).toBeGreaterThan(0);
  });
});

