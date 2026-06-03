"use client"

import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

export const NightGalaxy: React.FC<{ x: MotionValue<number>, y: MotionValue<number> }> = ({ x, y }) => {
  const moveX = useTransform(x, [-500, 500], [-20, 20]);
  const moveY = useTransform(y, [-500, 500], [-20, 20]);

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#000428] via-[#004e92] to-[#1a2a6c]">
      {/* Nebula Glows */}
      <motion.div 
        style={{ x: useTransform(x, [-500, 500], [-40, 40]) }}
        className="absolute top-1/4 left-1/4 w-[80vw] h-[80vh] bg-purple-600/10 blur-[180px] rounded-full animate-pulse-slow" 
      />
      <motion.div 
        style={{ x: useTransform(x, [-500, 500], [40, -40]) }}
        className="absolute bottom-1/4 right-1/4 w-[70vw] h-[70vh] bg-blue-600/10 blur-[180px] rounded-full animate-pulse-slow" 
        style={{ animationDelay: '2s' }}
      />

      {/* Moon Glow */}
      <div className="absolute top-20 right-20 w-32 h-32 bg-indigo-100/20 blur-3xl rounded-full" />

      {/* Interactive Starfield */}
      <motion.div style={{ x: moveX, y: moveY }} className="absolute inset-0">
        {[...Array(60)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: `${Math.random() * 100}%`, 
              y: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.2
            }}
            animate={{ 
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.3, 1]
            }}
            transition={{ 
              duration: 3 + Math.random() * 4, 
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 5
            }}
            className="absolute w-1 h-1 bg-white rounded-full blur-[0.5px]"
          />
        ))}
      </motion.div>
    </div>
  );
};
