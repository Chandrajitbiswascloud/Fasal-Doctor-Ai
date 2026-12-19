export type SeverityLevel = 'low' | 'moderate' | 'high' | 'critical';

export type PathogenType = 'fungal' | 'bacterial' | 'viral' | 'pest' | 'deficiency' | 'healthy';

export interface TreatmentGuide {
  title: string;
  instructions: string;
  dosage: string;
  safety?: string;
  waitingPeriodDays?: number;
}

export interface AlternativeDiagnosis {
  diseaseName: string;
  scientificName?: string;
  probability: number;
  distinctionFactor: string;
}

export interface AdditionalInfoNeeded {
  isAdequate: boolean;
  message: string;
  requestedPhotos?: string[];
  followUpQuestions?: string[];
}

export interface DiagnosisResult {
  id?: string;
  crop: {
    name: string;
    scientificName?: string;
    variety?: string;
  };
  condition: {
    isHealthy: boolean;
    diseaseName: string;
    scientificName?: string;
    pathogenType: PathogenType;
    severity: SeverityLevel;
    confidence: number; // 0 - 100
  };
  differentialDiagnoses?: AlternativeDiagnosis[];
  explanation?: string;
  immediateActions?: string[];
  symptoms: string[];
  causes: string[];
  treatments: {
    organic: TreatmentGuide[];
    chemical: TreatmentGuide[];
    preventive: string[];
  };
  safetyInformation?: string[];
  additionalInfoNeeded?: AdditionalInfoNeeded;
  sprayAdvisory?: {
    recommendation: 'safe' | 'caution' | 'do_not_spray';
    reason: string;
  };
  disclaimer: string;
  scannedAt: string;
  isLiveVerified?: boolean;
  sourceCitation?: string;
  groundedInOfficialSources?: boolean;
}

export interface CropSummary {
  id: string;
  nameBn: string;
  nameHi: string;
  nameEn: string;
  scientificName: string;
  season: string;
  category: string;
  iconName: string;
}
