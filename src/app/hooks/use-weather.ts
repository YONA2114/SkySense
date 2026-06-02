"use client"

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';

const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

function mapCondition(main: string, icon: string): WeatherCondition {
  const isNight = icon.includes('n');
  switch (main) {
    case 'Clear':
      return isNight ? 'Night Clear' : 'Sunny';
    case 'Rain':
    case 'Drizzle':
      return 'Rainy';
    case 'Thunderstorm':
      return 'Thunderstorm';
    case 'Snow':
      return 'Snow';
    case 'Clouds':
      return 'Cloudy';
    case 'Mist':
    case 'Smoke':
    case 'Haze':
    case 'Dust':
    case 'Fog':
    case 'Sand':
    case 'Ash':
    case 'Squall':
    case 'Tornado':
      return 'Fog';
    default:
      return 'Sunny';
  }
}

export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Mumbai');

  const fetchWeather = useCallback(async (targetCity: string) => {
    if (!API_KEY) {
      setError("Weather API key is missing. Please check your configuration.");
      setLoading(false);
      return;
    }

    setLoading(true);
    // Don't clear error immediately to avoid flicker if it's the same error, 
    // but clear it before a new attempt.
    setError(null);

    try {
      // 1. Fetch Current Weather
      const currentRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(targetCity)}&units=metric&appid=${API_KEY}`
      );
      
      if (currentRes.status === 404) {
        throw new Error(`City "${targetCity}" not found. Please try another location.`);
      }
      
      if (!currentRes.ok) {
        throw new Error("Unable to reach weather services at the moment.");
      }

      const currentData = await currentRes.json();
      const { lat, lon } = currentData.coord;

      // 2. Fetch Forecast & Pollution in parallel
      const [forecastRes, pollutionRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
        fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
      ]);

      if (!forecastRes.ok || !pollutionRes.ok) {
        throw new Error("Partial weather data received. Some features may be limited.");
      }

      const forecastData = await forecastRes.json();
      const pollutionData = await pollutionRes.json();

      // Process Hourly (next 8 data points, every 3 hours)
      const hourly = forecastData.list.slice(0, 8).map((item: any) => ({
        time: new Date(item.dt * 1000).toLocaleTimeString([], { hour: 'numeric', hour12: true }),
        temp: Math.round(item.main.temp),
        icon: item.weather[0].main.toLowerCase()
      }));

      // Process Daily
      const dailyMap = new Map();
      forecastData.list.forEach((item: any) => {
        const date = new Date(item.dt * 1000).toLocaleDateString([], { weekday: 'short' });
        if (!dailyMap.has(date)) {
          dailyMap.set(date, {
            day: date,
            high: item.main.temp,
            low: item.main.temp,
            condition: mapCondition(item.weather[0].main, item.weather[0].icon),
            icon: item.weather[0].icon
          });
        } else {
          const dayData = dailyMap.get(date);
          dayData.high = Math.max(dayData.high, item.main.temp);
          dayData.low = Math.min(dayData.low, item.main.temp);
        }
      });
      
      const daily = Array.from(dailyMap.values()).slice(0, 7).map(d => ({
        ...d,
        high: Math.round(d.high),
        low: Math.round(d.low)
      }));

      const result: WeatherData = {
        city: currentData.name,
        country: currentData.sys.country,
        temperature: Math.round(currentData.main.temp),
        condition: mapCondition(currentData.weather[0].main, currentData.weather[0].icon),
        feelsLike: Math.round(currentData.main.feels_like),
        humidity: currentData.main.humidity,
        windSpeed: Math.round(currentData.wind.speed * 3.6),
        uvIndex: 0,
        visibility: currentData.visibility / 1000,
        airQuality: pollutionData.list[0].main.aqi * 20,
        sunrise: new Date(currentData.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sunset: new Date(currentData.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        rainProbability: currentData.rain ? (currentData.rain['1h'] || 0) * 10 : 0,
        hourly,
        daily
      };

      setData(result);
    } catch (err: any) {
      // Use standard error message if it's a known error we threw
      setError(err.message || "Failed to fetch weather data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather(city);
  }, [city, fetchWeather]);

  const searchCity = (newCity: string) => {
    const trimmedCity = newCity.trim();
    if (trimmedCity && trimmedCity.toLowerCase() !== city.toLowerCase()) {
      setCity(trimmedCity);
    }
  };

  return { data, loading, error, searchCity };
}
