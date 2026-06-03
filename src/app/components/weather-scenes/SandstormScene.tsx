"use client"

import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

export const SandstormScene: React.FC<{ x: MotionValue<number>, y: MotionValue<number> }> = ({ x, y }) => {
  const moveX = useTransform(x, [-500, 500], [-40, 40]);

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#8B4513] via-[#D2B48C] to-[#A0522D]">
      <div className="absolute inset-0 bg-orange-900/30" />
      
      {/* Drifting Haze */}
      <motion.div style={{ x: moveX }} className="absolute inset-0">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ x: ["-100%", "200%"] }}
            transition={{ 
              duration: 10 + Math.random() * 10, 
              repeat: Infinity, 
              ease: "linear",
              delay: -Math.random() * 20
            }}
            className="absolute w-[600px] h-[300px] bg-[#CD853F]/40 blur-[100px] rounded-full"
            style={{ top: `${Math.random() * 100}%` }}
          />
        ))}
      </motion.div>

      {/* Dust Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(100)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: "-10%", y: `${Math.random() * 100}%` }}
            animate={{ 
              x: "110%", 
              y: [`${Math.random() * 100}%`, `${Math.random() * 100}%`] 
            }}
            transition={{ 
              duration: 1 + Math.random() * 2, 
              repeat: Infinity, 
              ease: "linear" 
            }}
            className="absolute w-[2px] h-[2px] bg-orange-200/40 rounded-full"
          />
        ))}
      </div>
      
      <div className="absolute inset-0 backdrop-blur-[3px] bg-orange-900/10" />
    </div>
  );
};
