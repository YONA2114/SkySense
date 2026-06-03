"use client"

import React, { useState, useEffect } from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

export const ThunderstormScene: React.FC<{ x: MotionValue<number>, y: MotionValue<number> }> = ({ x, y }) => {
  const [flash, setFlash] = useState(false);
  const moveX = useTransform(x, [-500, 500], [-40, 40]);

  useEffect(() => {
    const triggerFlash = () => {
      setFlash(true);
      setTimeout(() => setFlash(false), 50 + Math.random() * 150);
      
      const nextFlash = Math.random() * 6000 + 2000;
      setTimeout(triggerFlash, nextFlash);
    };
    const timer = setTimeout(triggerFlash, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="absolute inset-0 bg-[#0A0C10]">
      {/* Lightning Flash Overlay */}
      <motion.div 
        animate={{ opacity: flash ? [0, 0.8, 0.4, 1, 0] : 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-blue-100/30 z-10 pointer-events-none"
      />

      {/* Dark Heavy Clouds */}
      <motion.div style={{ x: moveX }} className="absolute inset-0">
        {[...Array(10)].map((_, i) => (
          <div 
            key={i}
            className="absolute w-[1000px] h-[600px] bg-black/60 blur-[150px] rounded-full"
            style={{ 
              left: `${Math.random() * 100 - 20}%`, 
              top: `${Math.random() * 50 - 20}%`,
              transform: `scale(${1.2 + Math.random()})`
            }}
          />
        ))}
      </motion.div>

      {/* Heavy Rain */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(150)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: "-10vh", x: `${Math.random() * 120 - 10}%` }}
            animate={{ y: "110vh" }}
            transition={{ duration: 0.5, repeat: Infinity, ease: "linear", delay: Math.random() * 1 }}
            className="absolute w-[1.5px] h-[40px] bg-white/15 rotate-[20deg]"
          />
        ))}
      </div>
    </div>
  );
};
