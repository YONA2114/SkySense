
"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const SnowScene: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#E0EAFC] to-[#CFDEF3]">
      <div className="absolute inset-0 bg-blue-900/5" />

      {/* Frosted Air Layers - Static to preserve frame rate */}
      <div className="absolute inset-0 overflow-hidden opacity-30">
        {[...Array(3)].map((_, i) => (
          <div 
            key={i}
            className="absolute w-[800px] h-[500px] bg-white/20 blur-[100px] rounded-full"
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              scale: 0.8 + Math.random()
            }}
          />
        ))}
      </div>

      {/* Falling Snowflakes - Simplified particle count */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(80)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: "-5vh", x: `${Math.random() * 100}%` }}
            animate={{ 
              y: "105vh",
            }}
            transition={{ 
              duration: 8 + Math.random() * 10, 
              repeat: Infinity, 
              ease: "linear",
              delay: Math.random() * 10
            }}
            className="absolute w-1 h-1 bg-white/50 rounded-full will-change-transform"
            style={{ scale: 0.5 + Math.random() }}
          />
        ))}
      </div>
    </div>
  );
};
