"use client"

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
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
  
  // Mouse tracking with high-performance springs
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { stiffness: 40, damping: 50, mass: 1 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Global parallax transforms declared at top level
  const globalTranslateX = useTransform(smoothX, [-500, 500], [-30, 30]);
  const globalTranslateY = useTransform(smoothY, [-500, 500], [-30, 30]);

  useEffect(() => {
    setMounted(true);
    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - window.innerWidth / 2);
      mouseY.set(e.clientY - window.innerHeight / 2);
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mouseX, mouseY]);

  const scene = useMemo(() => {
    const code = weather.weatherCode;
    const isDay = weather.isDay;

    if ([95, 96, 99].includes(code)) return <ThunderstormScene x={smoothX} y={smoothY} />;
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return <RainStorm x={smoothX} y={smoothY} precipitation={weather.precipitation} />;
    if ([71, 73, 75, 77, 85, 86].includes(code)) return <SnowScene x={smoothX} y={smoothY} />;
    if ([45, 48].includes(code)) return <FogScene x={smoothX} y={smoothY} />;
    if ([30, 31, 32, 33, 34, 35].includes(code)) return <SandstormScene x={smoothX} y={smoothY} />;
    
    if (isDay) {
      return <ClearSky x={smoothX} y={smoothY} cloudCover={weather.cloudCover} />;
    } else {
      return <NightGalaxy x={smoothX} y={smoothY} />;
    }
  }, [weather.weatherCode, weather.isDay, weather.cloudCover, weather.precipitation, smoothX, smoothY]);

  if (!mounted) return <div className="fixed inset-0 bg-[#0A0C10] -z-10" />;

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden bg-black">
      <motion.div 
        style={{ x: globalTranslateX, y: globalTranslateY }}
        className="absolute inset-0 w-full h-full"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={weather.weatherCode + (weather.isDay ? 'd' : 'n')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {scene}
          </motion.div>
        </AnimatePresence>
      </motion.div>
      
      {/* Global Cinematic Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
    </div>
  );
};
