"use client";

import { useEffect, useState, useCallback } from "react";
import { SprayAdvisory, WeatherForecast, CityWeatherConfig, CityWeatherReport } from "@/types/weather";

export function useWeather(initialCityId: string = "kolkata") {
  const [weather, setWeather] = useState<WeatherForecast | null>(null);
  const [advisory, setAdvisory] = useState<SprayAdvisory | null>(null);
  const [selectedCity, setSelectedCity] = useState<CityWeatherConfig | null>(null);
  const [cities, setCities] = useState<CityWeatherReport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = useCallback(async (cityId?: string) => {
    try {
      setLoading(true);
      setError(null);
      const url = cityId ? `/api/weather?city=${encodeURIComponent(cityId)}` : "/api/weather";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch weather metrics");
      const data = await res.json();

      setWeather(data.forecast);
      setAdvisory(data.advisory);
      if (data.selectedCity) {
        setSelectedCity(data.selectedCity);
      }
      if (data.cities && Array.isArray(data.cities)) {
        setCities(data.cities);
      }
    } catch (err: any) {
      console.error("[Fasal Doctor] Weather fetch error:", err);
      setError(err.message || "Failed to load meteorological metrics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(initialCityId);
  }, [initialCityId, loadWeather]);

  const selectCity = useCallback((cityId: string) => {
    // Check if city is already in pre-fetched cities array for instant client-side switch
    const cached = cities.find((c) => c.city.id.toLowerCase() === cityId.toLowerCase());
    if (cached) {
      setWeather(cached.forecast);
      setAdvisory(cached.advisory);
      setSelectedCity(cached.city);
    } else {
      loadWeather(cityId);
    }
  }, [cities, loadWeather]);

  return {
    weather,
    advisory,
    selectedCity,
    cities,
    selectCity,
    refreshWeather: loadWeather,
    loading,
    error,
  };
}
