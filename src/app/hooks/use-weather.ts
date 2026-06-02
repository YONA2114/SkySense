"use client"

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';

const mockCities: Record<string, Partial<WeatherData>> = {
  'mumbai': { temperature: 32, condition: 'Sunny', humidity: 65, windSpeed: 12, city: 'Mumbai', country: 'IN' },
  'london': { temperature: 14, condition: 'Rainy', humidity: 80, windSpeed: 20, city: 'London', country: 'GB' },
  'new york': { temperature: 22, condition: 'Cloudy', humidity: 55, windSpeed: 15, city: 'New York', country: 'US' },
  'tokyo': { temperature: 18, condition: 'Night Clear', humidity: 60, windSpeed: 10, city: 'Tokyo', country: 'JP' },
  'paris': { temperature: 16, condition: 'Fog', humidity: 85, windSpeed: 8, city: 'Paris', country: 'FR' },
};

export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Mumbai');

  const fetchWeather = useCallback(async (targetCity: string) => {
    setLoading(true);
    setError(null);

    // Simulate network latency for cinematic feel
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      const searchKey = targetCity.toLowerCase();
      const mockBase = mockCities[searchKey] || {
        temperature: Math.floor(Math.random() * 15) + 15,
        condition: ['Sunny', 'Cloudy', 'Rainy', 'Fog', 'Thunderstorm', 'Snow'][Math.floor(Math.random() * 6)] as WeatherCondition,
        humidity: Math.floor(Math.random() * 40) + 40,
        windSpeed: Math.floor(Math.random() * 25) + 5,
        city: targetCity.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        country: 'Global'
      };

      const now = new Date();
      
      const result: WeatherData = {
        city: mockBase.city || targetCity,
        country: mockBase.country || 'Unknown',
        temperature: mockBase.temperature || 25,
        condition: mockBase.condition || 'Sunny',
        feelsLike: (mockBase.temperature || 25) - 2,
        humidity: mockBase.humidity || 50,
        windSpeed: mockBase.windSpeed || 15,
        uvIndex: Math.floor(Math.random() * 8) + 1,
        visibility: mockBase.condition === 'Fog' ? 2 : 10,
        airQuality: Math.floor(Math.random() * 60) + 20,
        sunrise: '06:12 AM',
        sunset: '06:48 PM',
        rainProbability: mockBase.condition === 'Rainy' ? 88 : mockBase.condition === 'Thunderstorm' ? 95 : 5,
        hourly: Array.from({ length: 8 }).map((_, i) => ({
          time: new Date(now.getTime() + i * 3600000).toLocaleTimeString([], { hour: 'numeric', hour12: true }),
          temp: (mockBase.temperature || 25) + Math.floor(Math.random() * 4) - 2,
          icon: (mockBase.condition || 'Sunny').toLowerCase().includes('rain') ? 'cloud-rain' : 
                (mockBase.condition || 'Sunny').toLowerCase().includes('sunny') ? 'sun' : 'cloud'
        })),
        daily: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({
          day,
          high: (mockBase.temperature || 25) + Math.floor(Math.random() * 5),
          low: (mockBase.temperature || 25) - Math.floor(Math.random() * 5),
          condition: mockBase.condition || 'Sunny',
          icon: (mockBase.condition || 'Sunny').toLowerCase()
        }))
      };

      setData(result);
    } catch (err) {
      setError("Failed to sync atmospheric data.");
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
