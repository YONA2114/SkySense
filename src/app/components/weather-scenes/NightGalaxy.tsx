
"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const NightGalaxy: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#000428] via-[#004e92] to-[#1a2a6c] transition-all duration-2000 ease-in-out">
      {/* Nebula Glows - Optimized static backgrounds with slight pulse */}
      <motion.div 
        animate={{ 
          opacity: [0.1, 0.15, 0.1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-[110vw] h-[110vh] bg-purple-600/5 blur-[250px] rounded-full pointer-events-none" 
      />

      {/* Starfield */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(60)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: `${Math.random() * 100}%`, 
              y: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.3 + 0.1
            }}
            animate={{ 
              opacity: [0.1, 0.6, 0.1],
            }}
            transition={{ 
              duration: 4 + Math.random() * 6, 
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 10
            }}
            className="absolute w-0.5 h-0.5 bg-white rounded-full will-change-transform pointer-events-none"
          />
        ))}
      </div>
    </div>
  );
};
