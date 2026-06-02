"use client"

import { useState, useEffect } from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';

const MOCK_DATA: Record<string, WeatherData> = {
  'Mumbai': {
    city: 'Mumbai',
    country: 'IN',
    temperature: 32,
    condition: 'Sunny',
    feelsLike: 35,
    humidity: 65,
    windSpeed: 12,
    uvIndex: 9,
    visibility: 10,
    airQuality: 42,
    sunrise: '06:15 AM',
    sunset: '06:45 PM',
    rainProbability: 5,
    hourly: [
      { time: '12 PM', temp: 32, icon: 'sun' },
      { time: '1 PM', temp: 33, icon: 'sun' },
      { time: '2 PM', temp: 34, icon: 'sun' },
      { time: '3 PM', temp: 33, icon: 'sun' },
      { time: '4 PM', temp: 32, icon: 'sun' },
      { time: '5 PM', temp: 30, icon: 'cloud-sun' },
      { time: '6 PM', temp: 28, icon: 'cloud-sun' },
      { time: '7 PM', temp: 26, icon: 'moon' },
    ],
    daily: [
      { day: 'Mon', high: 34, low: 26, condition: 'Sunny', icon: 'sun' },
      { day: 'Tue', high: 33, low: 25, condition: 'Sunny', icon: 'sun' },
      { day: 'Wed', high: 32, low: 26, condition: 'Cloudy', icon: 'cloud' },
      { day: 'Thu', high: 31, low: 24, condition: 'Rainy', icon: 'cloud-rain' },
      { day: 'Fri', high: 30, low: 23, condition: 'Thunderstorm', icon: 'cloud-lightning' },
      { day: 'Sat', high: 32, low: 25, condition: 'Sunny', icon: 'sun' },
      { day: 'Sun', high: 33, low: 26, condition: 'Sunny', icon: 'sun' },
    ]
  },
  'London': {
    city: 'London',
    country: 'UK',
    temperature: 12,
    condition: 'Rainy',
    feelsLike: 10,
    humidity: 85,
    windSpeed: 25,
    uvIndex: 2,
    visibility: 5,
    airQuality: 15,
    sunrise: '07:30 AM',
    sunset: '04:20 PM',
    rainProbability: 90,
    hourly: [
      { time: '12 PM', temp: 12, icon: 'cloud-rain' },
      { time: '1 PM', temp: 11, icon: 'cloud-rain' },
      { time: '2 PM', temp: 11, icon: 'cloud-rain' },
      { time: '3 PM', temp: 10, icon: 'cloud-rain' },
      { time: '4 PM', temp: 9, icon: 'cloud' },
      { time: '5 PM', temp: 8, icon: 'cloud' },
      { time: '6 PM', temp: 8, icon: 'moon' },
      { time: '7 PM', temp: 7, icon: 'moon' },
    ],
    daily: [
      { day: 'Mon', high: 12, low: 7, condition: 'Rainy', icon: 'cloud-rain' },
      { day: 'Tue', high: 11, low: 6, condition: 'Rainy', icon: 'cloud-rain' },
      { day: 'Wed', high: 9, low: 4, condition: 'Snow', icon: 'cloud-snow' },
      { day: 'Thu', high: 8, low: 3, condition: 'Snow', icon: 'cloud-snow' },
      { day: 'Fri', high: 10, low: 5, condition: 'Cloudy', icon: 'cloud' },
      { day: 'Sat', high: 12, low: 6, condition: 'Sunny', icon: 'sun' },
      { day: 'Sun', high: 13, low: 7, condition: 'Cloudy', icon: 'cloud' },
    ]
  }
};

export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Mumbai');

  useEffect(() => {
    async function fetchWeather() {
      setLoading(true);
      setError(null);
      
      // Simulate API call
      setTimeout(() => {
        const result = MOCK_DATA[city] || MOCK_DATA['Mumbai'];
        setData(result);
        setLoading(false);
      }, 1200);
    }

    fetchWeather();
  }, [city]);

  const searchCity = (newCity: string) => {
    setCity(newCity);
  };

  return { data, loading, error, searchCity };
}
