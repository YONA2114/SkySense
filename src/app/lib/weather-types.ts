export type WeatherCondition = 
  | 'Sunny' 
  | 'Rainy' 
  | 'Thunderstorm' 
  | 'Snow' 
  | 'Cloudy' 
  | 'Night Clear' 
  | 'Fog';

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
  lastUpdated: string;
  timezone: string;
  hourly: { time: string; temp: number; icon: string }[];
  daily: { day: string; high: number; low: number; condition: WeatherCondition; icon: string }[];
}

export interface GeolocationState {
  lat: number | null;
  lon: number | null;
  loading: boolean;
  error: string | null;
}
