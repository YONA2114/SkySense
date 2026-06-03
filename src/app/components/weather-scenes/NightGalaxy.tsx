"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const NightGalaxy: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#000428] via-[#004e92] to-[#1a2a6c] transition-all duration-[3000ms] ease-in-out">
      {/* Nebula Glows */}
      <div className="absolute top-1/4 left-1/4 w-[90vw] h-[90vh] bg-purple-600/10 blur-[220px] rounded-full animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-[80vw] h-[80vh] bg-blue-600/10 blur-[220px] rounded-full animate-pulse-slow" style={{ animationDelay: '3s' }} />

      {/* Moon Glow */}
      <div className="absolute top-20 right-20 w-48 h-48 bg-indigo-100/15 blur-[120px] rounded-full" />

      {/* Starfield */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(80)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: `${Math.random() * 100}%`, 
              y: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.4 + 0.1
            }}
            animate={{ 
              opacity: [0.1, 0.7, 0.1],
              scale: [1, 1.2, 1]
            }}
            transition={{ 
              duration: 4 + Math.random() * 6, 
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 8
            }}
            className="absolute w-1 h-1 bg-white rounded-full blur-[0.8px] will-change-transform"
          />
        ))}
      </div>
    </div>
  );
};
