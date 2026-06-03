"use client"

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';

function mapWmoCode(code: number, isDay: boolean): WeatherCondition {
  if (code === 0) return isDay ? 'Sunny' : 'Night Clear';
  if ([1, 2, 3].includes(code)) return 'Cloudy';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return 'Rainy';
  if ([56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  if ([30, 31, 32, 33, 34, 35].includes(code)) return 'Dust';
  return isDay ? 'Sunny' : 'Night Clear';
}

function getConditionIcon(code: number): string {
  const condition = mapWmoCode(code, true);
  return condition.toLowerCase().replace(/\s+/g, '-');
}

export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('Mumbai');

  const fetchWeather = useCallback(async (targetCity?: string, targetCoords?: { lat: number; lon: number }) => {
    setLoading(true);
    setError(null);

    try {
      let latitude, longitude, name, country;

      if (targetCoords) {
        latitude = targetCoords.lat;
        longitude = targetCoords.lon;
        
        // Reverse geocoding via Nominatim
        const revRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const revData = await revRes.json();
        name = revData.address.city || revData.address.town || revData.address.village || revData.address.hamlet || revData.address.suburb || "Current Location";
        country = revData.address.country;
      } else {
        const queryCity = targetCity || city;
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(queryCity)}&count=1&language=en&format=json`
        );
        
        if (!geoRes.ok) throw new Error(`Geocoding failed: ${geoRes.status}`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
          throw new Error(`Horizon check failed: "${queryCity}" not found.`);
        }

        ({ latitude, longitude, name, country } = geoData.results[0]);
      }
      
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,cloud_cover&hourly=temperature_2m,weather_code,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`;
      const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi`;

      const [weatherRes, aqiRes] = await Promise.all([fetch(weatherUrl), fetch(aqiUrl)]);

      if (!weatherRes.ok || !aqiRes.ok) throw new Error("Atmospheric sync failed.");

      const [w, a] = await Promise.all([weatherRes.json(), aqiRes.json()]);

      const current = w.current;
      const hourly = w.hourly;
      const daily = w.daily;

      const formatTime = (isoString: string) => {
        return new Date(isoString).toLocaleTimeString([], { hour: 'numeric', hour12: true });
      };

      const result: WeatherData = {
        city: name,
        country: country,
        temperature: Math.round(current.temperature_2m),
        condition: mapWmoCode(current.weather_code, current.is_day === 1),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        uvIndex: Math.round(daily.uv_index_max[0]),
        visibility: Math.round(hourly.visibility[0] / 1000),
        airQuality: a.current.us_aqi,
        sunrise: new Date(daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sunset: new Date(daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        rainProbability: daily.precipitation_probability_max[0],
        precipitation: current.precipitation,
        cloudCover: current.cloud_cover,
        isDay: current.is_day === 1,
        weatherCode: current.weather_code,
        lastUpdated: new Date(current.time).toLocaleTimeString(),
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
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [city]);

  useEffect(() => {
    fetchWeather();
  }, [city, fetchWeather]);

  const searchLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather(undefined, { lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      (err) => {
        setError("Location access denied");
        setLoading(false);
      }
    );
  }, [fetchWeather]);

  return { data, loading, error, searchCity: (newCity: string) => setCity(newCity), searchLocation };
}
