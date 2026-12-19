import { describe, it, expect } from 'vitest';
import { DiagnosisRequestSchema } from '@/lib/validations/diagnosis.schema';
import { MandiQuerySchema } from '@/lib/validations/mandi.schema';

describe('Zod Input Validation Schemas', () => {
  it('validates a correct diagnosis request payload with Bengali default', () => {
    const valid = {
      image: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD...',
      mimeType: 'image/jpeg',
      cropHint: 'Potato',
      language: 'bn',
    };

    const parsed = DiagnosisRequestSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.language).toBe('bn');
    }
  });

  it('rejects diagnosis request with unsupported mimeType', () => {
    const invalid = {
      image: 'some-image-data-string-longer-than-ten',
      mimeType: 'application/pdf',
    };

    const parsed = DiagnosisRequestSchema.safeParse(invalid);
    expect(parsed.success).toBe(false);
  });

  it('validates mandi query parameters with state default', () => {
    const emptyQuery = {};
    const parsed = MandiQuerySchema.safeParse(emptyQuery);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.state).toBe('West Bengal');
      expect(parsed.data.limit).toBe(30);
    }
  });

  it('clamps and parses limit in mandi query', () => {
    const query = { limit: '15', district: 'Hooghly', commodity: 'Potato' };
    const parsed = MandiQuerySchema.safeParse(query);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.limit).toBe(15);
      expect(parsed.data.district).toBe('Hooghly');
    }
  });
});

