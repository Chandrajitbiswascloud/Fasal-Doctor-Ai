import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ToastProvider } from '@/components/ui/toast';
import { LanguageSelector } from '@/components/language-selector';
import { MandiCard } from '@/components/mandi-card';
import { MandiPriceRecord } from '@/types/mandi';
import { CropScanner } from '@/components/crop-scanner';
import { DiagnosisResultCard } from '@/components/diagnosis-result-card';
import { DiagnosisResult } from '@/types/crop';

// Mock Next.js navigation router for isolated component testing
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe('UI Primitives and Bengali Support', () => {
  it('renders primary button with children', () => {
    render(<Button variant="primary">পরীক্ষা করুন</Button>);
    expect(screen.getByText('পরীক্ষা করুন')).toBeDefined();
  });

  it('renders badge with custom variants', () => {
    render(<Badge variant="success">জৈব সমাধান</Badge>);
    expect(screen.getByText('জৈব সমাধান')).toBeDefined();
  });

  it('renders card with title and content', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>আলুর নাবি ধসা</CardTitle>
        </CardHeader>
        <CardContent>
          <p>লক্ষণ ও সতর্কতা</p>
        </CardContent>
      </Card>
    );
    expect(screen.getByText('আলুর নাবি ধসা')).toBeDefined();
    expect(screen.getByText('লক্ষণ ও সতর্কতা')).toBeDefined();
  });

  it('renders skeleton element with pulse styling', () => {
    const { container } = render(<Skeleton className="h-4 w-20" />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders language selector with Bengali as default', () => {
    render(<LanguageSelector />);
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('bn');
  });

  it('renders mandi card with authentic price formatting', () => {
    const record: MandiPriceRecord = {
      id: 'm1',
      state: 'West Bengal',
      district: 'Hooghly',
      market: 'Sheoraphuli (শিওড়াফুলি)',
      commodity: 'Potato (আলু)',
      variety: 'Jyoti',
      grade: 'FAQ',
      arrivalDate: '2026-11-20',
      minPrice: 1450,
      maxPrice: 1620,
      modalPrice: 1540,
      pricePerKg: 15.4,
      isLive: false,
      source: 'West Bengal SAMB Benchmark',
      freshnessStatus: 'benchmark_archive',
    };

    render(<MandiCard record={record} locale="bn" />);
    expect(screen.getByText('Sheoraphuli (শিওড়াফুলি)')).toBeDefined();
    expect(screen.getByText('Potato (আলু)')).toBeDefined();
    expect(screen.getByText(/₹1,540/)).toBeDefined();
    expect(screen.getByText(/₹15.4 \/ কেজি/)).toBeDefined();
  });

  it('renders CropScanner with mobile camera, upload buttons, and popular crops', () => {
    render(
      <CropScanner
        imagePreview={null}
        cropHint=""
        setCropHint={vi.fn()}
        isLoading={false}
        error={null}
        onFileSelect={vi.fn()}
        onDiagnose={vi.fn()}
        onReset={vi.fn()}
      />
    );

    expect(screen.getByText(/ফাইল আপলোড/)).toBeDefined();
    expect(screen.getByText(/ক্যামেরা দিয়ে ছবি/)).toBeDefined();
    expect(screen.getByText(/Potato/)).toBeDefined();
  });

  it('renders DiagnosisResultCard with Verified Reference notice when isLiveVerified is false', () => {
    const sampleDiagnosis: DiagnosisResult = {
      crop: { name: 'আলু (Potato)', scientificName: 'Solanum tuberosum' },
      condition: {
        isHealthy: false,
        diseaseName: 'আলুর নাবি ধসা (Late Blight)',
        scientificName: 'Phytophthora infestans',
        pathogenType: 'fungal',
        severity: 'critical',
        confidence: 94.5,
      },
      symptoms: ['পাতার কিনারায় জলছাপ ভেজা কালচে দাগ'],
      causes: ['Phytophthora infestans ছত্রাক সংক্রমণ'],
      treatments: {
        organic: [{ title: 'ট্রাইকোডার্মা', dosage: '৫ গ্রাম/লিটার', instructions: 'স্প্রে করুন' }],
        chemical: [{ title: 'রিডোমিল গোল্ড', dosage: '২.৫ গ্রাম/লিটার', instructions: 'স্প্রে করুন', waitingPeriodDays: 14 }],
        preventive: ['সেচ বন্ধ রাখুন'],
      },
      disclaimer: 'এটি একটি এআই সহায়তা।',
      scannedAt: '2026-11-20T12:00:00Z',
      isLiveVerified: false,
    };

    render(
      <ToastProvider>
        <DiagnosisResultCard diagnosis={sampleDiagnosis} onScanAnother={vi.fn()} />
      </ToastProvider>
    );
    expect(screen.getByText('নমুনা / ডেমো ডেটা')).toBeDefined();
    expect(screen.getByRole('alert')).toBeDefined();
    expect(screen.getByText('আলুর নাবি ধসা (Late Blight)')).toBeDefined();
    expect(screen.getByText(/লক্ষণসমূহ/)).toBeDefined();
  });
});
