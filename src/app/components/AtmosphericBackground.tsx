"use client"

import React, { useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { WeatherCondition } from '../lib/weather-types';

interface AtmosphericBackgroundProps {
  condition: WeatherCondition;
}

export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({ condition }) => {
  // Mouse tracking for interactive background
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for fluid movement
  const springConfig = { stiffness: 40, damping: 30, mass: 1 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Parallax transforms
  const translateX = useTransform(smoothX, [-500, 500], [-30, 30]);
  const translateY = useTransform(smoothY, [-500, 500], [-30, 30]);
  const rotateX = useTransform(smoothY, [-500, 500], [2, -2]);
  const rotateY = useTransform(smoothX, [-500, 500], [-2, 2]);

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
    switch (condition) {
      case 'Sunny': return 'from-[#48ADE0] via-[#5FBBE8] to-[#FFB75E]';
      case 'Rainy': return 'from-[#1a2a6c] via-[#b21f1f] to-[#fdbb2d] opacity-80 mix-blend-multiply'; 
      case 'Thunderstorm': return 'from-[#0F2027] via-[#203A43] to-[#2C5364]';
      case 'Snow': return 'from-[#E0EAFC] to-[#CFDEF3]';
      case 'Cloudy': return 'from-[#3E5151] to-[#DECBA4]';
      case 'Night Clear': return 'from-[#000428] to-[#004e92]';
      case 'Fog': return 'from-[#606c88] to-[#3f4c6b]';
      default: return 'from-[#48ADE0] to-[#171B1D]';
    }
  }, [condition]);

  const Particles = () => {
    if (condition === 'Rainy' || condition === 'Thunderstorm') {
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(50)].map((_, i) => (
            <div 
              key={i} 
              className="rain-drop" 
              style={{ 
                left: `${Math.random() * 100}%`, 
                animationDelay: `${Math.random() * 2}s`,
                opacity: Math.random() * 0.5 + 0.2
              }} 
            />
          ))}
        </div>
      );
    }
    if (condition === 'Snow') {
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(40)].map((_, i) => (
            <div 
              key={i} 
              className="snow-flake" 
              style={{ 
                left: `${Math.random() * 100}%`, 
                width: `${Math.random() * 6 + 2}px`,
                height: `${Math.random() * 6 + 2}px`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${Math.random() * 5 + 5}s`,
                opacity: Math.random() * 0.8
              }} 
            />
          ))}
        </div>
      );
    }
    if (condition === 'Night Clear') {
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(100)].map((_, i) => (
            <div 
              key={i} 
              className="absolute bg-white rounded-full animate-pulse-slow" 
              style={{ 
                left: `${Math.random() * 100}%`, 
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 2 + 1}px`,
                height: `${Math.random() * 2 + 1}px`,
                animationDelay: `${Math.random() * 4}s`,
              }} 
            />
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden bg-background perspective-1000">
      <AnimatePresence mode="wait">
        <motion.div
          key={condition}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          style={{ 
            x: translateX, 
            y: translateY,
            rotateX: rotateX,
            rotateY: rotateY
          }}
          transition={{ duration: 3.5, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute -inset-[10%] bg-gradient-to-br ${gradient}`}
        />
      </AnimatePresence>

      <div className="absolute inset-0 bg-black/20 pointer-events-none" />
      
      {condition === 'Sunny' && (
        <motion.div 
          animate={{ rotate: 360 }}
          style={{ x: translateX, y: translateY }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 w-[600px] h-[600px] bg-yellow-400/20 blur-[120px] rounded-full" 
        />
      )}

      {condition === 'Thunderstorm' && (
        <motion.div
          animate={{ opacity: [0, 0.8, 0, 0.4, 0] }}
          transition={{ duration: 4, repeat: Infinity, times: [0, 0.1, 0.2, 0.3, 1], ease: "easeInOut" }}
          className="absolute inset-0 bg-white/10 pointer-events-none"
        />
      )}

      {condition === 'Fog' && (
        <div className="absolute inset-0 backdrop-blur-md pointer-events-none bg-white/10" />
      )}

      <Particles />

      <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-background to-transparent opacity-60" />
    </div>
  );
};