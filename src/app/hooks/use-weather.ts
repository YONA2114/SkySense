"use client"

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';

const CONDITIONS: WeatherCondition[] = ['Sunny', 'Rainy', 'Thunderstorm', 'Snow', 'Cloudy', 'Night Clear', 'Fog'];

// Helper to generate consistent mock data based on city name
function generateWeatherData(city: string): WeatherData {
  const normalizedCity = city.trim().toLowerCase();
  
  // Simple deterministic hash based on city name
  let hash = 0;
  for (let i = 0; i < normalizedCity.length; i++) {
    hash = normalizedCity.charCodeAt(i) + ((hash << 5) - hash);
  }
  const absHash = Math.abs(hash);

  // Derive weather values from hash
  const temp = (absHash % 30) + (absHash % 2 === 0 ? 5 : -5); // Range -5 to 35
  const conditionIndex = absHash % CONDITIONS.length;
  const condition = CONDITIONS[conditionIndex];
  
  // Deterministic daily and hourly trends
  const hourly = Array.from({ length: 8 }).map((_, i) => {
    const hourlyTemp = temp + Math.floor(Math.sin(i) * 4);
    const icons = ['sun', 'cloud', 'cloud-rain', 'cloud-lightning', 'cloud-snow', 'moon', 'cloud-sun'];
    return {
      time: `${(12 + i) % 12 || 12} ${i + 12 >= 12 && i + 12 < 24 ? 'PM' : 'AM'}`,
      temp: hourlyTemp,
      icon: icons[(absHash + i) % icons.length]
    };
  });

  const daily = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
    const dailyCondition = CONDITIONS[(conditionIndex + i) % CONDITIONS.length];
    return {
      day,
      high: temp + (absHash % 5) + 2,
      low: temp - (absHash % 5) - 2,
      condition: dailyCondition,
      icon: dailyCondition.toLowerCase().replace(' ', '-')
    };
  });

  return {
    city: city.charAt(0).toUpperCase() + city.slice(1),
    country: (absHash % 2 === 0 ? 'International' : 'Regional'),
    temperature: temp,
    condition: condition,
    feelsLike: temp + (absHash % 4) - 2,
    humidity: (absHash % 50) + 40,
    windSpeed: (absHash % 30) + 2,
    uvIndex: (absHash % 11),
    visibility: (absHash % 15) + 5,
    airQuality: (absHash % 120) + 10,
    sunrise: '06:15 AM',
    sunset: '07:30 PM',
    rainProbability: (condition === 'Rainy' || condition === 'Thunderstorm') ? (absHash % 40) + 60 : (absHash % 30),
    hourly,
    daily
  };
}

export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Mumbai');

  const fetchWeather = useCallback(async (targetCity: string) => {
    setLoading(true);
    setError(null);
    
    // Simulate network delay for a more realistic feel
    setTimeout(() => {
      try {
        const result = generateWeatherData(targetCity);
        setData(result);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch weather data.");
        setLoading(false);
      }
    }, 800);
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
