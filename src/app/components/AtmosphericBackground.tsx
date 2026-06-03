"use client"

import React, { useMemo, useEffect, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { WeatherCondition } from '../lib/weather-types';

interface AtmosphericBackgroundProps {
  condition: WeatherCondition;
  hour: number;
}

export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({ condition, hour }) => {
  const [mounted, setMounted] = useState(false);
  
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
  const rotateX = useTransform(smoothY, [-500, 500], [2, -2]);
  const rotateY = useTransform(smoothX, [-500, 500], [-2, 2]);

  // Light bloom transforms - defined at top level to obey Rules of Hooks
  const bloomX = useTransform(smoothX, [-500, 500], [-80, 80]);
  const bloomY = useTransform(smoothY, [-500, 500], [-80, 80]);

  useEffect(() => {
    setMounted(true);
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

  const timePhase = useMemo(() => {
    const isDawn = hour >= 5 && hour < 8;
    const isDay = hour >= 8 && hour < 17;
    const isDusk = hour >= 17 && hour < 20;
    const isNight = hour >= 20 || hour < 5;
    return { isDawn, isDay, isDusk, isNight };
  }, [hour]);

  const gradient = useMemo(() => {
    const { isDawn, isDay, isDusk, isNight } = timePhase;

    if (condition === 'Sunny' || condition === 'Night Clear') {
      if (isDawn) return 'from-[#FF512F] via-[#F09819] to-[#48ADE0]';
      if (isDay) return 'from-[#48ADE0] via-[#5FBBE8] to-[#FFB75E]';
      if (isDusk) return 'from-[#2C3E50] via-[#FD746C] to-[#FF8235]';
      return 'from-[#000428] via-[#004e92] to-[#1a2a6c]';
    }

    switch (condition) {
      case 'Rainy': 
        return isNight 
          ? 'from-[#0F2027] via-[#203A43] to-[#2C5364]' 
          : 'from-[#1a2a6c] via-[#2a5298] to-[#1e3c72]';
      case 'Thunderstorm': 
        return 'from-[#0F2027] via-[#000428] to-[#2C5364]';
      case 'Snow': 
        return isNight ? 'from-[#1a1c2c] to-[#4a5d7c]' : 'from-[#E0EAFC] to-[#CFDEF3]';
      case 'Cloudy': 
        return isNight ? 'from-[#141E30] to-[#243B55]' : 'from-[#3E5151] to-[#DECBA4]';
      case 'Fog': 
        return 'from-[#606c88] to-[#3f4c6b]';
      default: 
        return 'from-[#171B1D] to-[#23292E]';
    }
  }, [condition, hour, timePhase]);

  if (!mounted) return <div className="fixed inset-0 bg-[#171B1D] -z-10" />;

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden bg-background perspective-[2000px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${condition}-${Math.floor(hour/4)}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ 
            x: translateX, 
            y: translateY,
            rotateX: rotateX,
            rotateY: rotateY
          }}
          transition={{ duration: 4, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute -inset-[20%] bg-gradient-to-br ${gradient} transition-all duration-[4000ms]`}
        />
      </AnimatePresence>

      {/* Night Sky / Galaxy Layer */}
      {timePhase.isNight && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Nebula Clouds */}
          <div className="absolute top-1/4 left-1/4 w-[80vw] h-[80vh] bg-purple-600/10 blur-[150px] rounded-full animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-[70vw] h-[70vh] bg-blue-600/10 blur-[150px] rounded-full animate-pulse-slow" style={{ animationDelay: '2s' }} />
          
          {/* Animated Starfield */}
          <div className="absolute inset-0 opacity-40">
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  x: Math.random() * 100 + "%", 
                  y: Math.random() * 100 + "%",
                  opacity: Math.random() * 0.5 + 0.2
                }}
                animate={{ 
                  opacity: [0.2, 0.8, 0.2],
                  scale: [1, 1.2, 1],
                  x: [null, (Math.random() - 0.5) * 20 + "px"]
                }}
                transition={{ 
                  duration: Math.random() * 5 + 3, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute w-1 h-1 bg-white rounded-full blur-[0.5px]"
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* Day Sky / Clouds Layer */}
      {timePhase.isDay && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          className="absolute inset-0 pointer-events-none"
        >
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ x: "-100%", y: Math.random() * 80 + "%" }}
              animate={{ x: "200%" }}
              transition={{ 
                duration: 60 + Math.random() * 40, 
                repeat: Infinity, 
                ease: "linear",
                delay: -Math.random() * 60
              }}
              className="absolute w-[600px] h-[300px] bg-white/20 blur-[100px] rounded-full"
              style={{ scale: 0.5 + Math.random() }}
            />
          ))}
        </motion.div>
      )}

      <div className="absolute inset-0 bg-black/10 pointer-events-none mix-blend-overlay" />
      
      {/* Light Bloom */}
      <motion.div 
        style={{ 
          x: bloomX, 
          y: bloomY 
        }}
        className="absolute top-1/4 left-1/4 w-[1200px] h-[1200px] bg-white/5 blur-[250px] rounded-full pointer-events-none"
      />
    </div>
  );
};