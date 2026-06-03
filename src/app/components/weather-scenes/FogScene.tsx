
"use client"

import React from 'react';
import { motion } from 'framer-motion';

export const FogScene: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#606c88] to-[#3f4c6b]">
      {/* Heavy Volumetric Fog Layers */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-[8px]" />
      
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              x: ["-5%", "5%", "-5%"],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ 
              duration: 20 + i * 5, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="absolute w-[110vw] h-[60vh] bg-white/10 blur-[150px] rounded-full"
            style={{ 
              top: `${i * 15}%`,
              left: "-5%"
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-slate-900/20 mix-blend-multiply" />
    </div>
  );
};
