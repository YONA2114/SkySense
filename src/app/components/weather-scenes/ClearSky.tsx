"use client"

import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

export const ClearSky: React.FC<{ x: MotionValue<number>, y: MotionValue<number>, cloudCover: number }> = ({ x, y, cloudCover }) => {
  const moveX = useTransform(x, [-500, 500], [-50, 50]);
  const moveY = useTransform(y, [-500, 500], [-30, 30]);
  const sunX = useTransform(x, [-500, 500], [20, -20]);

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#48ADE0] via-[#5FBBE8] to-[#FFB75E]">
      {/* Dynamic Sunlight */}
      <motion.div 
        style={{ x: sunX }}
        className="absolute -top-20 -right-20 w-[600px] h-[600px] bg-white/30 blur-[150px] rounded-full"
      />

      {/* Drifting Clouds */}
      <motion.div style={{ x: moveX, y: moveY }} className="absolute inset-0">
        {[...Array(Math.max(2, Math.floor(cloudCover / 15)))].map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: `${Math.random() * 100}%`, y: `${Math.random() * 60}%`, opacity: 0 }}
            animate={{ 
              x: ["-20%", "120%"],
              opacity: [0, 0.6, 0.6, 0]
            }}
            transition={{ 
              duration: 80 + Math.random() * 40, 
              repeat: Infinity, 
              ease: "linear",
              delay: -Math.random() * 80
            }}
            className="absolute w-[800px] h-[400px] bg-white/20 blur-[100px] rounded-full"
            style={{ scale: 0.5 + Math.random() }}
          />
        ))}
      </motion.div>
    </div>
  );
};
