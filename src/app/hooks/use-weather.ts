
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
      setError("API Key is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Fetch Current Weather
      const currentRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${targetCity}&units=metric&appid=${API_KEY}`
      );
      if (!currentRes.ok) throw new Error("City not found");
      const currentData = await currentRes.json();

      const { lat, lon } = currentData.coord;

      // 2. Fetch Forecast & Pollution in parallel
      const [forecastRes, pollutionRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
        fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
      ]);

      const forecastData = await forecastRes.json();
      const pollutionData = await pollutionRes.json();

      // Process Hourly (next 8 data points, every 3 hours)
      const hourly = forecastData.list.slice(0, 8).map((item: any) => ({
        time: new Date(item.dt * 1000).toLocaleTimeString([], { hour: 'numeric', hour12: true }),
        temp: Math.round(item.main.temp),
        icon: item.weather[0].main.toLowerCase() // Simple mapping for icon names used in ForecastIcon
      }));

      // Process Daily (grouping 3-hour chunks into days)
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
        windSpeed: Math.round(currentData.wind.speed * 3.6), // Convert m/s to km/h
        uvIndex: 0, // UV index not available in basic free endpoints easily, defaulting
        visibility: currentData.visibility / 1000,
        airQuality: pollutionData.list[0].main.aqi * 20, // Simple mapping AQI 1-5 to a 0-100 scale for Progress bar
        sunrise: new Date(currentData.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sunset: new Date(currentData.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        rainProbability: currentData.rain ? (currentData.rain['1h'] || 0) * 10 : 0, // Approximate rain chance
        hourly,
        daily
      };

      setData(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to fetch weather data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather(city);
  }, [city, fetchWeather]);

  const searchCity = (newCity: string) => {
    if (newCity.trim()) {
      setCity(newCity.trim());
    }
  };

  return { data, loading, error, searchCity };
}
