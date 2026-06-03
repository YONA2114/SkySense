"use client"

import React, { useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { WeatherCondition } from '../lib/weather-types';

interface AtmosphericBackgroundProps {
  condition: WeatherCondition;
  hour: number;
}

export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({ condition, hour }) => {
  // Mouse tracking for interactive background depth
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Ultra-smooth springs for fluid movement
  const springConfig = { stiffness: 30, damping: 40, mass: 1 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Parallax transforms for subtle cinematic motion
  const translateX = useTransform(smoothX, [-500, 500], [-50, 50]);
  const translateY = useTransform(smoothY, [-500, 500], [-50, 50]);
  const rotateX = useTransform(smoothY, [-500, 500], [3, -3]);
  const rotateY = useTransform(smoothX, [-500, 500], [-3, 3]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const x = clientX - window.innerWidth / 2;
      const y = clientY - window.innerHeight / 2;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  const gradient = useMemo(() => {
    // Time-based phase determination
    const isDawn = hour >= 5 && hour < 8;
    const isDay = hour >= 8 && hour < 17;
    const isDusk = hour >= 17 && hour < 20;
    const isNight = hour >= 20 || hour < 5;

    // Special override for clear conditions to be more time-specific
    if (condition === 'Sunny' || condition === 'Night Clear') {
      if (isDawn) return 'from-[#FF512F] via-[#F09819] to-[#48ADE0]'; // Dawn
      if (isDay) return 'from-[#48ADE0] via-[#5FBBE8] to-[#FFB75E]'; // Midday
      if (isDusk) return 'from-[#2C3E50] via-[#FD746C] to-[#FF8235]'; // Sunset
      return 'from-[#000428] via-[#004e92] to-[#1a2a6c]'; // Night
    }

    // Weather-based gradients with subtle time shifts
    switch (condition) {
      case 'Rainy': 
        return isNight 
          ? 'from-[#0F2027] via-[#203A43] to-[#2C5364]' 
          : 'from-[#1a2a6c] via-[#2a5298] to-[#1e3c72] opacity-90';
      case 'Thunderstorm': 
        return 'from-[#0F2027] via-[#203A43] to-[#2C5364]';
      case 'Snow': 
        return isNight ? 'from-[#1a1c2c] to-[#4a5d7c]' : 'from-[#E0EAFC] to-[#CFDEF3]';
      case 'Cloudy': 
        return isNight ? 'from-[#141E30] to-[#243B55]' : 'from-[#3E5151] to-[#DECBA4]';
      case 'Fog': 
        return 'from-[#606c88] to-[#3f4c6b]';
      default: 
        return 'from-[#171B1D] to-[#23292E]';
    }
  }, [condition, hour]);

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden bg-background perspective-[2000px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${condition}-${Math.floor(hour/3)}`} // Re-animate slightly every few hours
          initial={{ opacity: 0, scale: 1.2 }}
          animate={{ opacity: 1, scale: 1.05 }}
          exit={{ opacity: 0, scale: 1.1 }}
          style={{ 
            x: translateX, 
            y: translateY,
            rotateX: rotateX,
            rotateY: rotateY
          }}
          transition={{ duration: 5, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute -inset-[15%] bg-gradient-to-br ${gradient} blur-[2px] transition-all duration-[3000ms]`}
        />
      </AnimatePresence>

      <div className="absolute inset-0 bg-black/30 pointer-events-none mix-blend-overlay" />
      
      {/* Dynamic light bloom that follows pointer slightly differently */}
      <motion.div 
        style={{ 
          x: useTransform(smoothX, [-500, 500], [-100, 100]), 
          y: useTransform(smoothY, [-500, 500], [-100, 100]) 
        }}
        className="absolute top-1/3 left-1/3 w-[1000px] h-[1000px] bg-white/5 blur-[200px] rounded-full pointer-events-none"
      />
    </div>
  );
};