"use client"

import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

export const RainStorm: React.FC<{ x: MotionValue<number>, y: MotionValue<number>, precipitation: number }> = ({ x, y, precipitation }) => {
  const moveX = useTransform(x, [-500, 500], [-30, 30]);
  const moveY = useTransform(y, [-500, 500], [-20, 20]);

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#0F2027] via-[#203A43] to-[#2C5364]">
      {/* Storm Clouds */}
      <div className="absolute inset-0 bg-black/40" />
      <motion.div style={{ x: moveX }} className="absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <div 
            key={i}
            className="absolute w-[900px] h-[500px] bg-slate-900/40 blur-[120px] rounded-full"
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 40 - 10}%`,
              transform: `scale(${1 + Math.random()})`
            }}
          />
        ))}
      </motion.div>

      {/* Rain Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(Math.min(100, Math.floor(precipitation * 20 + 40)))].map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: "-10vh", x: `${Math.random() * 110}%` }}
            animate={{ y: "110vh" }}
            transition={{ 
              duration: 0.6 + Math.random() * 0.4, 
              repeat: Infinity, 
              ease: "linear",
              delay: Math.random() * 1
            }}
            className="absolute w-[1px] h-[30px] bg-white/20 rotate-[15deg]"
          />
        ))}
      </div>

      {/* Atmospheric Fog */}
      <div className="absolute inset-0 bg-slate-500/10 backdrop-blur-[2px]" />
    </div>
  );
};
