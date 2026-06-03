
"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const RainStorm: React.FC<{ precipitation: number }> = ({ precipitation }) => {
  // Reduced particle count for smoother performance on lower-end GPUs
  const particleCount = Math.min(60, Math.floor(precipitation * 10 + 30));
  
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#0F2027] via-[#203A43] to-[#2C5364]">
      {/* Storm Clouds */}
      <div className="absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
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
      </div>

      {/* Rain Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(particleCount)].map((_, i) => (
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
            style={{ willChange: 'transform' }}
            className="absolute w-[1px] h-[30px] bg-white/20 rotate-[15deg]"
          />
        ))}
      </div>

      {/* Atmospheric Fog */}
      <div className="absolute inset-0 bg-slate-500/10 backdrop-blur-[2px]" />
    </div>
  );
};
