"use client"

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';

/**
 * Maps WMO Weather Codes to our local WeatherCondition type.
 */
function mapWmoCode(code: number, isDay: boolean): WeatherCondition {
  if (code === 0) return isDay ? 'Sunny' : 'Night Clear';
  if ([1, 2, 3].includes(code)) return 'Cloudy';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return 'Rainy';
  if ([56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return isDay ? 'Sunny' : 'Night Clear';
}

/**
 * Normalizes condition icons for the UI.
 */
function getConditionIcon(code: number): string {
  const condition = mapWmoCode(code, true);
  return condition.toLowerCase().replace(/\s+/g, '-');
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
      // 1. Geocoding
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(targetCity)}&count=1&language=en&format=json`
      );
      
      if (!geoRes.ok) throw new Error(`Geocoding failed: ${geoRes.status}`);
      
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`We couldn't find "${targetCity}" in our atmospheric records.`);
      }

      const { latitude, longitude, name, country } = geoData.results[0];
      
      // Log coordinates for debugging
      console.log(`Syncing coordinates for ${name}: ${latitude}, ${longitude}`);

      // Open-Meteo parameters: visibility is in hourly, time is automatically included in current
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`;
      const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi`;

      // 2. Parallel Fetch with improved error handling
      const [weatherRes, aqiRes] = await Promise.all([
        fetch(weatherUrl),
        fetch(aqiUrl)
      ]);

      if (!weatherRes.ok || !aqiRes.ok) {
        const weatherStatus = weatherRes.status;
        const aqiStatus = aqiRes.status;
        console.error(`API Sync Failure | Weather: ${weatherStatus} | AQI: ${aqiStatus}`);
        
        if (!weatherRes.ok) {
          const weatherErr = await weatherRes.text();
          console.error("Weather API Details:", weatherErr);
        }
        
        throw new Error(`Atmospheric sync failed (Weather: ${weatherStatus}, AQI: ${aqiStatus})`);
      }

      const [w, a] = await Promise.all([
        weatherRes.json(),
        aqiRes.json()
      ]);

      const current = w.current;
      const hourly = w.hourly;
      const daily = w.daily;

      // Helper to format time strings from API (HH:mm)
      const formatTime = (isoString: string) => {
        return new Date(isoString).toLocaleTimeString([], { hour: 'numeric', hour12: true });
      };

      // Use the API's actual data time for "Last Sync"
      const apiSyncTime = new Date(current.time).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit'
      });

      const result: WeatherData = {
        city: name,
        country: country,
        temperature: Math.round(current.temperature_2m),
        condition: mapWmoCode(current.weather_code, current.is_day === 1),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        uvIndex: Math.round(daily.uv_index_max[0]),
        // Visibility is in hourly, get the first current value
        visibility: Math.round(hourly.visibility[0] / 1000),
        airQuality: a.current.us_aqi,
        sunrise: new Date(daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sunset: new Date(daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        rainProbability: daily.precipitation_probability_max[0],
        lastUpdated: apiSyncTime,
        timezone: w.timezone,
        hourly: hourly.time.slice(0, 24).filter((_: any, i: number) => i % 3 === 0).map((time: string, i: number) => ({
          time: formatTime(time),
          temp: Math.round(hourly.temperature_2m[i * 3]),
          icon: getConditionIcon(hourly.weather_code[i * 3])
        })),
        daily: daily.time.map((date: string, i: number) => ({
          day: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
          high: Math.round(daily.temperature_2m_max[i]),
          low: Math.round(daily.temperature_2m_min[i]),
          condition: mapWmoCode(daily.weather_code[i], true),
          icon: getConditionIcon(daily.weather_code[i])
        }))
      };

      setData(result);
    } catch (err: any) {
      console.error("Atmospheric Disturbance:", err.message);
      setError(err.message || "An unexpected atmospheric disturbance occurred.");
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
