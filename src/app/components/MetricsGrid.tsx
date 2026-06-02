
"use client"

import React from 'react';
import { WeatherData } from '../lib/weather-types';
import { GlassCard } from './GlassCard';
import { Sun, Wind, Droplets, Eye, Sunrise, Sunset, Activity } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export const MetricsGrid: React.FC<{ data: WeatherData }> = ({ data }) => {
  const getUVStatus = (uv: number) => {
    if (uv <= 2) return "Low";
    if (uv <= 5) return "Moderate";
    if (uv <= 7) return "High";
    if (uv <= 10) return "Very High";
    return "Extreme";
  };

  const getVisibilityStatus = (vis: number) => {
    if (vis > 10) return "Excellent";
    if (vis > 5) return "Good";
    if (vis > 2) return "Moderate";
    return "Poor";
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Air Quality */}
      <GlassCard className="col-span-2 flex flex-col gap-4" delay={0.5}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
            <Activity className="h-4 w-4" /> Air Quality
          </div>
          <span className="text-sm font-bold text-accent">{data.airQuality} AQI</span>
        </div>
        <Progress value={data.airQuality} max={100} className="h-2 bg-white/10" />
        <p className="text-xs text-white/40">
          {data.airQuality < 50 ? "Air is clean and fresh today." : "Moderate air quality detected."}
        </p>
      </GlassCard>

      {/* UV Index */}
      <GlassCard className="flex flex-col gap-2" delay={0.6}>
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Sun className="h-4 w-4" /> UV Index
        </div>
        <p className="text-2xl font-bold">{data.uvIndex}</p>
        <p className={`text-xs font-medium ${data.uvIndex > 5 ? 'text-orange-400' : 'text-accent'}`}>
          {getUVStatus(data.uvIndex)}
        </p>
      </GlassCard>

      {/* Visibility */}
      <GlassCard className="flex flex-col gap-2" delay={0.7}>
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Eye className="h-4 w-4" /> Visibility
        </div>
        <p className="text-2xl font-bold">{data.visibility} km</p>
        <p className="text-xs text-white/40">{getVisibilityStatus(data.visibility)}</p>
      </GlassCard>

      {/* Humidity */}
      <GlassCard className="flex flex-col gap-2" delay={0.8}>
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Droplets className="h-4 w-4" /> Humidity
        </div>
        <p className="text-2xl font-bold">{data.humidity}%</p>
        <p className="text-xs text-white/40">Relative humidity levels</p>
      </GlassCard>

      {/* Wind */}
      <GlassCard className="flex flex-col gap-2" delay={0.9}>
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Wind className="h-4 w-4" /> Wind
        </div>
        <p className="text-2xl font-bold">{data.windSpeed}</p>
        <p className="text-xs text-white/40">km/h Speed</p>
      </GlassCard>

      {/* Sunrise/Sunset */}
      <GlassCard className="col-span-2 flex justify-between items-center" delay={1.0}>
        <div className="flex items-center gap-4">
          <div className="p-3 glass rounded-2xl">
            <Sunrise className="h-6 w-6 text-yellow-400" />
          </div>
          <div>
            <p className="text-xs text-white/40 font-bold uppercase tracking-widest">Sunrise</p>
            <p className="text-lg font-bold">{data.sunrise}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-right">
          <div>
            <p className="text-xs text-white/40 font-bold uppercase tracking-widest">Sunset</p>
            <p className="text-lg font-bold">{data.sunset}</p>
          </div>
          <div className="p-3 glass rounded-2xl">
            <Sunset className="h-6 w-6 text-orange-400" />
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
