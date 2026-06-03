
"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const ClearSky: React.FC<{ cloudCover: number }> = ({ cloudCover }) => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#48ADE0] via-[#5FBBE8] to-[#FFB75E] transition-all duration-2000 ease-in-out">
      {/* Sunlight Glow - Static to improve performance during transitions */}
      <div className="absolute -top-40 -right-40 w-[1000px] h-[1000px] bg-white/10 blur-[200px] rounded-full pointer-events-none opacity-40" />

      {/* Drifting Clouds */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(Math.max(3, Math.floor(cloudCover / 20)))].map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: `${Math.random() * 100}%`, y: `${Math.random() * 60}%`, opacity: 0 }}
            animate={{ 
              x: ["-40%", "140%"],
              opacity: [0, 0.3, 0.3, 0]
            }}
            transition={{ 
              duration: 150 + Math.random() * 100, 
              repeat: Infinity, 
              ease: "linear",
              delay: -Math.random() * 200
            }}
            className="absolute w-[1200px] h-[600px] bg-white/5 blur-[120px] rounded-full will-change-transform pointer-events-none"
            style={{ scale: 0.8 + Math.random() * 1.2 }}
          />
        ))}
      </div>
    </div>
  );
};
