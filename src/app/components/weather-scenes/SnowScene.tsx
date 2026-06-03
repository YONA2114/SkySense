"use client"

import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

export const SnowScene: React.FC<{ x: MotionValue<number>, y: MotionValue<number> }> = ({ x, y }) => {
  const moveX = useTransform(x, [-500, 500], [-30, 30]);

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#E0EAFC] to-[#CFDEF3]">
      <div className="absolute inset-0 bg-blue-900/10" />

      {/* Frosted Air Layers */}
      <motion.div style={{ x: moveX }} className="absolute inset-0">
        {[...Array(5)].map((_, i) => (
          <div 
            key={i}
            className="absolute w-[800px] h-[500px] bg-white/30 blur-[120px] rounded-full"
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              scale: 0.8 + Math.random()
            }}
          />
        ))}
      </motion.div>

      {/* Falling Snowflakes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(120)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: "-5vh", x: `${Math.random() * 100}%` }}
            animate={{ 
              y: "105vh",
              x: [`${Math.random() * 100}%`, `${Math.random() * 100 + (Math.random() - 0.5) * 10}%`]
            }}
            transition={{ 
              duration: 5 + Math.random() * 8, 
              repeat: Infinity, 
              ease: "linear",
              delay: Math.random() * 10
            }}
            className="absolute w-1.5 h-1.5 bg-white/60 rounded-full blur-[1px]"
            style={{ scale: 0.5 + Math.random() }}
          />
        ))}
      </div>

      <div className="absolute inset-0 backdrop-blur-[1px]" />
    </div>
  );
};
