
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
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.8, 
        delay, 
        ease: [0.16, 1, 0.3, 1] 
      }}
      whileHover={hoverEffect ? { 
        y: -4,
        transition: { duration: 0.3, ease: "easeOut" }
      } : {}}
      style={{ transform: 'translateZ(0)' }} // Force GPU layer
      className={cn(
        "glass rounded-[3rem] p-8 text-white overflow-hidden transition-all duration-300 will-change-transform",
        hoverEffect && "hover:bg-white/[0.12] hover:border-white/30",
        className
      )}
    >
      {children}
    </motion.div>
  );
};
