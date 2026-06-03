export type WeatherSceneType = 
  | 'clear-day' 
  | 'clear-night' 
  | 'clouds-day'
  | 'clouds-night'
  | 'rain' 
  | 'thunderstorm' 
  | 'snow' 
  | 'fog' 
  | 'sandstorm';

export type WeatherCondition = 
  | 'Sunny' 
  | 'Rainy' 
  | 'Thunderstorm' 
  | 'Snow' 
  | 'Cloudy' 
  | 'Night Clear' 
  | 'Fog'
  | 'Dust';

export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  condition: WeatherCondition;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  visibility: number;
  airQuality: number;
  sunrise: string;
  sunset: string;
  rainProbability: number;
  precipitation: number;
  cloudCover: number;
  isDay: boolean;
  weatherCode: number;
  lastUpdated: string;
  timezone: string;
  hourly: { time: string; temp: number; icon: string }[];
  daily: { day: string; high: number; low: number; condition: WeatherCondition; icon: string }[];
}
