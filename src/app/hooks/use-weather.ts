
"use client"

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';

/**
 * Maps WeatherAPI.com condition text and day status to our local WeatherCondition type.
 */
function mapCondition(text: string, isDay: boolean): WeatherCondition {
  const t = text.toLowerCase();
  if (t.includes('thunder')) return 'Thunderstorm';
  if (t.includes('snow') || t.includes('sleet') || t.includes('ice') || t.includes('blizzard')) return 'Snow';
  if (t.includes('rain') || t.includes('drizzle') || t.includes('shower')) return 'Rainy';
  if (t.includes('mist') || t.includes('fog')) return 'Fog';
  if (t.includes('cloudy') || t.includes('overcast') || t.includes('patchy')) return 'Cloudy';
  if (t.includes('sunny') || t.includes('clear')) {
    return isDay ? 'Sunny' : 'Night Clear';
  }
  return isDay ? 'Sunny' : 'Night Clear';
}

/**
 * Converts US-EPA-Index to a 0-100 scale for the UI progress bar.
 */
function mapAQI(index: number): number {
  // Index 1-6: 1: Good, 2: Moderate, 3: Unhealthy for sensitive groups, 4: Unhealthy, 5: Very Unhealthy, 6: Hazardous
  const mapping: Record<number, number> = {
    1: 15,
    2: 45,
    3: 65,
    4: 80,
    5: 95,
    6: 100
  };
  return mapping[index] || 25;
}

export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Mumbai');

  const fetchWeather = useCallback(async (targetCity: string) => {
    const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
    
    if (!apiKey) {
      setError("Atmospheric access key missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(targetCity)}&days=7&aqi=yes`
      );
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error?.message || "Atmospheric sync failed.");
      }

      const w = await res.json();
      const current = w.current;
      const forecast = w.forecast.forecastday;
      const location = w.location;

      const result: WeatherData = {
        city: location.name,
        country: location.country,
        temperature: Math.round(current.temp_c),
        condition: mapCondition(current.condition.text, current.is_day === 1),
        feelsLike: Math.round(current.feelslike_c),
        humidity: current.humidity,
        windSpeed: Math.round(current.wind_kph),
        uvIndex: current.uv,
        visibility: Math.round(current.vis_km),
        airQuality: mapAQI(current.air_quality['us-epa-index']),
        sunrise: forecast[0].astro.sunrise,
        sunset: forecast[0].astro.sunset,
        rainProbability: forecast[0].day.daily_chance_of_rain,
        hourly: forecast[0].hour.filter((_: any, i: number) => i % 3 === 0).slice(0, 8).map((h: any) => ({
          time: new Date(h.time).toLocaleTimeString([], { hour: 'numeric', hour12: true }),
          temp: Math.round(h.temp_c),
          icon: mapCondition(h.condition.text, h.is_day === 1).toLowerCase().replace(' ', '-')
        })),
        daily: forecast.map((d: any) => ({
          day: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
          high: Math.round(d.day.maxtemp_c),
          low: Math.round(d.day.mintemp_c),
          condition: mapCondition(d.day.condition.text, true),
          icon: mapCondition(d.day.condition.text, true).toLowerCase().replace(' ', '-')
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
