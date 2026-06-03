"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const ClearSky: React.FC<{ cloudCover: number }> = ({ cloudCover }) => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#48ADE0] via-[#5FBBE8] to-[#FFB75E] transition-all duration-[3000ms] ease-in-out">
      {/* Sunlight Glow */}
      <div className="absolute -top-40 -right-40 w-[800px] h-[800px] bg-white/20 blur-[200px] rounded-full" />

      {/* Drifting Clouds */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(Math.max(3, Math.floor(cloudCover / 12)))].map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: `${Math.random() * 100}%`, y: `${Math.random() * 60}%`, opacity: 0 }}
            animate={{ 
              x: ["-30%", "130%"],
              opacity: [0, 0.5, 0.5, 0]
            }}
            transition={{ 
              duration: 100 + Math.random() * 60, 
              repeat: Infinity, 
              ease: "linear",
              delay: -Math.random() * 100
            }}
            className="absolute w-[1000px] h-[500px] bg-white/10 blur-[120px] rounded-full will-change-transform"
            style={{ scale: 0.6 + Math.random() }}
          />
        ))}
      </div>
    </div>
  );
};
