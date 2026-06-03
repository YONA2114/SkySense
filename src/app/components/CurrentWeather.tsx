"use client"

import React, { useState, useEffect } from 'react';
import { WeatherData } from '../lib/weather-types';
import { GlassCard } from './GlassCard';
import { Sun, Cloud, CloudRain, CloudLightning, Snowflake, Moon, Wind } from 'lucide-react';
import { motion } from 'framer-motion';

const ConditionIcon = ({ condition, size = 48 }: { condition: string, size?: number }) => {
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

export const CurrentWeather: React.FC<{ data: WeatherData, loading: boolean }> = ({ data, loading }) => {
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: data.timezone,
        hour12: true
      };
      
      const timeStr = new Intl.DateTimeFormat('en-US', options).format(now);
      const dateStr = new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        timeZone: data.timezone
      }).format(now);
      
      setTime(timeStr);
      setDate(dateStr);
    };

    updateClock();
    const interval = setInterval(updateClock, 10000);
    return () => clearInterval(interval);
  }, [data.timezone]);

  return (
    <GlassCard className="relative overflow-hidden min-h-[400px] flex flex-col justify-between" delay={0.1}>
      <div className="absolute top-0 right-0 p-8 opacity-20 transform translate-x-10 -translate-y-10">
        <ConditionIcon condition={data.condition} size={280} />
      </div>

      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end w-full h-full gap-8">
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ 
              type: "spring", 
              stiffness: 40, 
              damping: 20,
              delay: 0.3
            }}
            className="flex items-center gap-4"
          >
            <span className="text-9xl font-bold tracking-tighter text-glow">
              {data.temperature}°
            </span>
            <div className="space-y-0">
              <p className="text-2xl font-medium text-white/80">{data.condition}</p>
              <p className="text-white/40">Feels like {data.feelsLike}°</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap gap-4 pt-4"
          >
            <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
              <Wind className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium">{data.windSpeed} km/h Wind</span>
            </div>
            <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
              <Cloud className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{data.humidity}% Humidity</span>
            </div>
            <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
              <Sun className="h-4 w-4 text-yellow-400" />
              <span className="text-sm font-medium">UV {data.uvIndex} High</span>
            </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full md:w-auto md:text-right space-y-1"
        >
          <p className="text-white/40 uppercase tracking-widest text-xs font-bold">Local Time</p>
          <p className="text-3xl font-medium">{time}</p>
          <p className="text-white/60">{date}</p>
        </motion.div>
      </div>
    </GlassCard>
  );
};