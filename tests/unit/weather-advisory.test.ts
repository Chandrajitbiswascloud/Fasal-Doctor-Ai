import { describe, it, expect } from 'vitest';
import { calculateSprayAdvisory } from '@/services/weather';
import { WeatherForecast } from '@/types/weather';

describe('Agronomic Weather Spray Advisory Tests', () => {
  const baseForecast: WeatherForecast = {
    location: 'Punjab Farm Zone',
    temperature: 22,
    humidity: 60,
    windSpeed: 8,
    rainProbability: 5,
    weatherCode: 1,
    conditionDescription: 'Clear',
    isRainExpectedNext24h: false,
  };

  it('marks condition as ideal when all weather factors are in optimal range', () => {
    const advisory = calculateSprayAdvisory(baseForecast);
    expect(advisory.status).toBe('ideal');
    expect(advisory.headline).toContain('Ideal');
  });

  it('warns unsafe when wind speed exceeds drift safety threshold (>15 km/h)', () => {
    const highWind = { ...baseForecast, windSpeed: 22 };
    const advisory = calculateSprayAdvisory(highWind);
    expect(advisory.status).toBe('unsafe');
    expect(advisory.windStatus).toBe('high_drift_risk');
  });

  it('warns unsafe when rain probability creates chemical washout risk (>50%)', () => {
    const rainy = { ...baseForecast, rainProbability: 80, isRainExpectedNext24h: true };
    const advisory = calculateSprayAdvisory(rainy);
    expect(advisory.status).toBe('unsafe');
    expect(advisory.humidityStatus).toBe('high_washout_risk');
  });

  it('cautions when temperature is too high (>32°C)', () => {
    const hotDay = { ...baseForecast, temperature: 36 };
    const advisory = calculateSprayAdvisory(hotDay);
    expect(advisory.status).toBe('caution');
    expect(advisory.tempStatus).toBe('too_hot');
  });
});

