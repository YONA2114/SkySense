"use client"

import React from 'react';
import { WeatherData } from '../lib/weather-types';
import { GlassCard } from './GlassCard';
import { Sun, Wind, Droplets, Eye, Sunrise, Sunset, Activity } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export const MetricsGrid: React.FC<{ data: WeatherData }> = ({ data }) => {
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
        <Progress value={data.airQuality} className="h-2 bg-white/10" />
        <p className="text-xs text-white/40">Air is clean and fresh today.</p>
      </GlassCard>

      {/* UV Index */}
      <GlassCard className="flex flex-col gap-2" delay={0.6}>
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Sun className="h-4 w-4" /> UV Index
        </div>
        <p className="text-2xl font-bold">{data.uvIndex}</p>
        <p className="text-xs text-accent font-medium">High Risk</p>
      </GlassCard>

      {/* Visibility */}
      <GlassCard className="flex flex-col gap-2" delay={0.7}>
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Eye className="h-4 w-4" /> Visibility
        </div>
        <p className="text-2xl font-bold">{data.visibility} km</p>
        <p className="text-xs text-white/40">Perfectly clear</p>
      </GlassCard>

      {/* Humidity */}
      <GlassCard className="flex flex-col gap-2" delay={0.8}>
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Droplets className="h-4 w-4" /> Humidity
        </div>
        <p className="text-2xl font-bold">{data.humidity}%</p>
        <p className="text-xs text-white/40">The dew point is 12°</p>
      </GlassCard>

      {/* Wind */}
      <GlassCard className="flex flex-col gap-2" delay={0.9}>
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Wind className="h-4 w-4" /> Wind
        </div>
        <p className="text-2xl font-bold">{data.windSpeed}</p>
        <p className="text-xs text-white/40">km/h NW</p>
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
