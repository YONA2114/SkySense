
"use client"

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className, 
  delay = 0,
  hoverEffect = true 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.8, 
        delay, 
        ease: [0.16, 1, 0.3, 1] 
      }}
      className={cn(
        "glass rounded-[3rem] p-8 text-white relative",
        hoverEffect && "transition-all duration-400 ease-out hover:scale-105 hover:bg-white/15 hover:border-white/40 hover:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] hover:z-30 hover:-translate-y-2 cursor-pointer",
        className
      )}
    >
      {children}
    </motion.div>
  );
};
