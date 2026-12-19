export interface WeatherForecast {
  location: string;
  temperature: number; // Celsius
  humidity: number; // Percentage
  windSpeed: number; // km/h
  rainProbability: number; // Percentage
  weatherCode: number;
  conditionDescription: string;
  isRainExpectedNext24h: boolean;
}

export type SprayConditionStatus = 'ideal' | 'caution' | 'unsafe';

export interface SprayAdvisory {
  status: SprayConditionStatus;
  headline: string;
  reasons: string[];
  bestSprayWindow: string;
  tempStatus: 'optimal' | 'too_hot' | 'too_cold';
  windStatus: 'calm' | 'favorable' | 'high_drift_risk';
  humidityStatus: 'low' | 'optimal' | 'high_washout_risk';
}

export interface CityWeatherConfig {
  id: string;
  nameEn: string;
  nameBn: string;
  nameHi: string;
  state: string;
  region: 'West Bengal' | 'Eastern India' | 'Northern India' | 'Central & Western' | 'Southern India';
  lat: number;
  lon: number;
  isPrimary?: boolean;
}

export interface CityWeatherReport {
  city: CityWeatherConfig;
  forecast: WeatherForecast;
  advisory: SprayAdvisory;
}

export interface WeatherApiResponse {
  forecast: WeatherForecast;
  advisory: SprayAdvisory;
  selectedCity?: CityWeatherConfig;
  cities: CityWeatherReport[];
}
