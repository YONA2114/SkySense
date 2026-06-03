"use client"

import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

export const FogScene: React.FC<{ x: MotionValue<number>, y: MotionValue<number> }> = ({ x, y }) => {
  const moveX = useTransform(x, [-500, 500], [-60, 60]);

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#606c88] to-[#3f4c6b]">
      {/* Heavy Volumetric Fog Layers */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-[8px]" />
      
      <motion.div style={{ x: moveX }} className="absolute inset-0">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              x: ["-10%", "10%", "-10%"],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ 
              duration: 20 + i * 5, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="absolute w-[120vw] h-[60vh] bg-white/10 blur-[150px] rounded-full"
            style={{ 
              top: `${i * 15}%`,
              left: "-10%"
            }}
          />
        ))}
      </motion.div>

      <div className="absolute inset-0 bg-slate-900/20 mix-blend-multiply" />
    </div>
  );
};
