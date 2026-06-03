
"use client"

import React from 'react';
import { WeatherData, WeatherCondition } from '../lib/weather-types';
import { GlassCard } from './GlassCard';
import { Sun, Cloud, CloudRain, CloudLightning, Snowflake, Moon, CloudSun } from 'lucide-react';

const ForecastIcon = ({ condition, size = 24 }: { condition: string, size?: number }) => {
  switch (condition) {
    case 'sun': return <Sun className="text-yellow-400" size={size} />;
    case 'cloud-rain': return <CloudRain className="text-blue-400" size={size} />;
    case 'cloud-lightning': return <CloudLightning className="text-purple-400" size={size} />;
    case 'cloud-snow': return <Snowflake className="text-blue-100" size={size} />;
    case 'cloud': return <Cloud className="text-gray-300" size={size} />;
    case 'moon': return <Moon className="text-indigo-200" size={size} />;
    case 'cloud-sun': return <CloudSun className="text-yellow-200" size={size} />;
    default: return <Sun className="text-yellow-400" size={size} />;
  }
};

const FullForecastIcon = ({ condition, size = 24 }: { condition: WeatherCondition, size?: number }) => {
  switch (condition) {
    case 'Sunny': return <Sun className="text-yellow-400" size={size} />;
    case 'Rainy': return <CloudRain className="text-blue-400" size={size} />;
    case 'Thunderstorm': return <CloudLightning className="text-purple-400" size={size} />;
    case 'Snow': return <Snowflake className="text-blue-100" size={size} />;
    case 'Cloudy': return <Cloud className="text-gray-300" size={size} />;
    case 'Night Clear': return <Moon className="text-indigo-200" size={size} />;
    default: return <Sun className="text-yellow-400" size={size} />;
  }
};

export const Forecasts: React.FC<{ data: WeatherData }> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Hourly Forecast */}
      <GlassCard className="flex flex-col gap-6" delay={0.2}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <span className="w-1 h-6 bg-primary rounded-full" />
            Hourly Forecast
          </h3>
          <span className="text-xs text-white/40 uppercase tracking-widest font-bold">24 Hours</span>
        </div>
        
        <div className="relative group/scroll">
          <div 
            className="flex overflow-x-auto gap-8 pt-6 pb-10 scrollbar-transparent scroll-smooth"
            style={{ 
              maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)'
            }}
          >
            {data.hourly.map((h, i) => (
              <div key={i} className="flex flex-col items-center gap-3 min-w-[60px] transition-transform duration-300 hover:scale-125 cursor-pointer origin-center">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">{h.time}</span>
                <ForecastIcon condition={h.icon} size={28} />
                <span className="text-lg font-bold">{h.temp}°</span>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* 7-Day Forecast */}
      <GlassCard className="flex flex-col gap-6" delay={0.3}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <span className="w-1 h-6 bg-accent rounded-full" />
            7-Day Trends
          </h3>
          <span className="text-xs text-white/40 uppercase tracking-widest font-bold">Week</span>
        </div>
        <div className="space-y-4">
          {data.daily.map((d, i) => (
            <div key={i} className="flex items-center justify-between group cursor-pointer transition-all duration-300 hover:scale-[1.05] hover:bg-white/5 p-2 rounded-2xl">
              <span className="w-12 text-sm font-semibold text-white/80 group-hover:text-white transition-colors">{d.day}</span>
              <div className="flex-1 flex justify-center">
                <FullForecastIcon condition={d.condition} size={24} />
              </div>
              <div className="flex items-center gap-4 w-24 justify-end">
                <span className="text-sm font-bold">{d.high}°</span>
                <span className="text-sm font-medium text-white/30">{d.low}°</span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
