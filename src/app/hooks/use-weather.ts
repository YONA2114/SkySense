
"use client"

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';

/**
 * Maps WMO Weather Codes to our local WeatherCondition type.
 */
function mapWMOCode(code: number, isDay: boolean): WeatherCondition {
  if (code === 0) return isDay ? 'Sunny' : 'Night Clear';
  if (code >= 1 && code <= 3) return 'Cloudy';
  if (code === 45 || code === 48) return 'Fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'Rainy';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'Snow';
  if (code >= 95) return 'Thunderstorm';
  return 'Sunny';
}

export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Mumbai');

  const fetchWeather = useCallback(async (targetCity: string) => {
    setLoading(true);
    setError(null);

    try {
      // 1. Geocoding - Find lat/lon for city (Keyless API)
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(targetCity)}&count=1&language=en&format=json`);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`City "${targetCity}" not found.`);
      }

      const { latitude, longitude, name, country_code, timezone } = geoData.results[0];

      // 2. Weather Data - Fetch current, hourly, and daily (Keyless API)
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,surface_pressure,visibility&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=${encodeURIComponent(timezone)}`
      );
      const wData = await weatherRes.json();

      // 3. Air Quality Data - Fetch current AQI (Keyless API)
      const aqiRes = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=european_aqi`
      );
      const aqiData = await aqiRes.json();

      const current = wData.current;
      const daily = wData.daily;
      const hourly = wData.hourly;
      const airQualityValue = aqiData.current?.european_aqi || 25;

      const result: WeatherData = {
        city: name,
        country: country_code,
        temperature: Math.round(current.temperature_2m),
        condition: mapWMOCode(current.weather_code, current.is_day === 1),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        uvIndex: daily.uv_index_max[0],
        visibility: Math.round(current.visibility / 1000), // convert to km
        airQuality: airQualityValue,
        sunrise: new Date(daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sunset: new Date(daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        rainProbability: daily.precipitation_probability_max[0],
        hourly: Array.from({ length: 8 }).map((_, i) => ({
          time: new Date(hourly.time[i]).toLocaleTimeString([], { hour: 'numeric', hour12: true }),
          temp: Math.round(hourly.temperature_2m[i]),
          icon: mapWMOCode(hourly.weather_code[i], true).toLowerCase().replace(' ', '-')
        })),
        daily: daily.time.map((time: string, i: number) => ({
          day: new Date(time).toLocaleDateString('en-US', { weekday: 'short' }),
          high: Math.round(daily.temperature_2m_max[i]),
          low: Math.round(daily.temperature_2m_min[i]),
          condition: mapWMOCode(daily.weather_code[i], true),
          icon: mapWMOCode(daily.weather_code[i], true).toLowerCase().replace(' ', '-')
        }))
      };

      setData(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to sync atmospheric data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather(city);
  }, [city, fetchWeather]);

  const searchCity = (newCity: string) => {
    const trimmed = newCity.trim();
    if (trimmed) setCity(trimmed);
  };

  return { data, loading, error, searchCity };
}
