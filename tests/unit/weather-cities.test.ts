import { describe, it, expect } from 'vitest';
import {
  MAIN_CITIES,
  fetchCityWeather,
  fetchAllMainCitiesWeather,
  calculateSprayAdvisory,
} from '@/services/weather';

describe('Multi-City Agricultural Weather & Advisory Services', () => {
  it('defines comprehensive list of major agricultural cities across West Bengal and India', () => {
    expect(MAIN_CITIES.length).toBeGreaterThanOrEqual(25);

    // Verify key West Bengal districts are represented
    const cityIds = MAIN_CITIES.map((c) => c.id);
    expect(cityIds).toContain('kolkata');
    expect(cityIds).toContain('burdwan');
    expect(cityIds).toContain('hooghly');
    expect(cityIds).toContain('kalyani');
    expect(cityIds).toContain('siliguri');
    expect(cityIds).toContain('malda');
    expect(cityIds).toContain('murshidabad');
    expect(cityIds).toContain('medinipur');
    expect(cityIds).toContain('bankura');
    expect(cityIds).toContain('purulia');
    expect(cityIds).toContain('jalpaiguri');
    expect(cityIds).toContain('coochbehar');

    // Verify key national agricultural hubs
    expect(cityIds).toContain('patna');
    expect(cityIds).toContain('bhubaneswar');
    expect(cityIds).toContain('guwahati');
    expect(cityIds).toContain('ranchi');
    expect(cityIds).toContain('delhi');
    expect(cityIds).toContain('ludhiana');
    expect(cityIds).toContain('lucknow');
    expect(cityIds).toContain('varanasi');
  });

  it('guarantees complete multilingual names and geographic coordinates for every city', () => {
    MAIN_CITIES.forEach((city) => {
      expect(city.id).toBeTruthy();
      expect(city.nameEn).toBeTruthy();
      expect(city.nameBn).toBeTruthy();
      expect(city.nameHi).toBeTruthy();
      expect(city.state).toBeTruthy();
      expect(city.region).toBeTruthy();
      expect(city.lat).toBeGreaterThan(5);
      expect(city.lat).toBeLessThan(40);
      expect(city.lon).toBeGreaterThan(65);
      expect(city.lon).toBeLessThan(100);
    });
  });

  it('fetches valid forecast and agronomic spray advisory for a specified city ID', async () => {
    const report = await fetchCityWeather('siliguri');
    expect(report.city.id).toBe('siliguri');
    expect(report.forecast).toBeDefined();
    expect(report.forecast.temperature).toBeTypeOf('number');
    expect(report.forecast.humidity).toBeTypeOf('number');
    expect(report.forecast.windSpeed).toBeTypeOf('number');
    expect(report.forecast.rainProbability).toBeTypeOf('number');
    expect(['ideal', 'caution', 'unsafe']).toContain(report.advisory.status);
    expect(report.advisory.headline).toBeTruthy();
  });

  it('fetches complete weather reports for all main cities in batch', async () => {
    const allReports = await fetchAllMainCitiesWeather();
    expect(allReports.length).toBe(MAIN_CITIES.length);

    allReports.forEach((item) => {
      expect(item.city).toBeDefined();
      expect(item.forecast).toBeDefined();
      expect(item.advisory).toBeDefined();
      expect(typeof item.forecast.temperature).toBe('number');
      expect(['ideal', 'caution', 'unsafe']).toContain(item.advisory.status);
    });
  });

  it('accurately categorizes region classifications between West Bengal and National Farm Hubs', () => {
    const wbCities = MAIN_CITIES.filter((c) => c.region === 'West Bengal');
    const nationalCities = MAIN_CITIES.filter((c) => c.region !== 'West Bengal');

    expect(wbCities.length).toBeGreaterThanOrEqual(13);
    expect(nationalCities.length).toBeGreaterThanOrEqual(10);
  });
});

