
"use client"

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WeatherData } from '../lib/weather-types';
import { ClearSky } from './weather-scenes/ClearSky';
import { NightGalaxy } from './weather-scenes/NightGalaxy';
import { RainStorm } from './weather-scenes/RainStorm';
import { ThunderstormScene } from './weather-scenes/ThunderstormScene';
import { FogScene } from './weather-scenes/FogScene';
import { SandstormScene } from './weather-scenes/SandstormScene';
import { SnowScene } from './weather-scenes/SnowScene';

interface AtmosphericBackgroundProps {
  weather: WeatherData;
}

export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({ weather }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const scene = useMemo(() => {
    const code = weather.weatherCode;
    const isDay = weather.isDay;

    if ([95, 96, 99].includes(code)) return <ThunderstormScene />;
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return <RainStorm precipitation={weather.precipitation} />;
    if ([71, 73, 75, 77, 85, 86].includes(code)) return <SnowScene />;
    if ([45, 48].includes(code)) return <FogScene />;
    if ([30, 31, 32, 33, 34, 35].includes(code)) return <SandstormScene />;
    
    if (isDay) {
      return <ClearSky cloudCover={weather.cloudCover} />;
    } else {
      return <NightGalaxy />;
    }
  }, [weather.weatherCode, weather.isDay, weather.cloudCover, weather.precipitation]);

  if (!mounted) return <div className="fixed inset-0 bg-[#0A0C10] -z-10" />;

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.div
          key={weather.weatherCode + (weather.isDay ? 'd' : 'n')}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ 
            duration: 1.2, 
            ease: [0.16, 1, 0.3, 1],
            opacity: { duration: 1.2 }
          }}
          className="absolute inset-0 will-change-transform"
        >
          {scene}
        </motion.div>
      </AnimatePresence>
      
      {/* Global Cinematic Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)] transition-opacity duration-1000" />
    </div>
  );
};
