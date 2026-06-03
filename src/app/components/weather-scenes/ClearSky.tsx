"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const ClearSky: React.FC<{ cloudCover: number }> = ({ cloudCover }) => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#48ADE0] via-[#5FBBE8] to-[#FFB75E] transition-all duration-2000 ease-in-out">
      {/* Sunlight Glow */}
      <motion.div 
        animate={{ 
          opacity: [0.15, 0.25, 0.15],
          scale: [1, 1.05, 1]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-40 -right-40 w-[1000px] h-[1000px] bg-white/20 blur-[250px] rounded-full" 
      />

      {/* Drifting Clouds */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(Math.max(4, Math.floor(cloudCover / 10)))].map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: `${Math.random() * 100}%`, y: `${Math.random() * 60}%`, opacity: 0 }}
            animate={{ 
              x: ["-40%", "140%"],
              opacity: [0, 0.4, 0.4, 0]
            }}
            transition={{ 
              duration: 120 + Math.random() * 80, 
              repeat: Infinity, 
              ease: "linear",
              delay: -Math.random() * 150
            }}
            className="absolute w-[1200px] h-[600px] bg-white/10 blur-[150px] rounded-full will-change-transform"
            style={{ scale: 0.5 + Math.random() * 1.5 }}
          />
        ))}
      </div>
    </div>
  );
};