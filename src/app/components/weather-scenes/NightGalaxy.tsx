"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const NightGalaxy: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#000428] via-[#004e92] to-[#1a2a6c] transition-all duration-2000 ease-in-out">
      {/* Nebula Glows */}
      <motion.div 
        animate={{ 
          opacity: [0.1, 0.2, 0.1],
          scale: [1, 1.1, 1],
          rotate: [0, 10, 0]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-[110vw] h-[110vh] bg-purple-600/10 blur-[280px] rounded-full" 
      />
      <motion.div 
        animate={{ 
          opacity: [0.05, 0.15, 0.05],
          scale: [1, 1.2, 1],
          rotate: [0, -15, 0]
        }}
        transition={{ duration: 35, repeat: Infinity, ease: "easeInOut", delay: 5 }}
        className="absolute bottom-1/4 right-1/4 w-[100vw] h-[100vh] bg-blue-600/10 blur-[280px] rounded-full" 
      />

      {/* Moon Glow */}
      <motion.div 
        animate={{ opacity: [0.1, 0.2, 0.1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 right-20 w-64 h-64 bg-indigo-100/15 blur-[150px] rounded-full" 
      />

      {/* Starfield */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(100)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: `${Math.random() * 100}%`, 
              y: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.4 + 0.1
            }}
            animate={{ 
              opacity: [0.1, 0.8, 0.1],
              scale: [1, 1.4, 1]
            }}
            transition={{ 
              duration: 5 + Math.random() * 10, 
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 12
            }}
            className="absolute w-1 h-1 bg-white rounded-full blur-[0.6px] will-change-transform"
          />
        ))}
      </div>
    </div>
  );
};