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
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 1.2, 
        delay, 
        ease: [0.22, 1, 0.36, 1] 
      }}
      whileHover={hoverEffect ? { 
        y: -8, 
        scale: 1.015,
        transition: { duration: 0.4, ease: [0.33, 1, 0.68, 1] }
      } : {}}
      className={cn(
        "glass rounded-[2rem] p-6 text-white overflow-hidden",
        className
      )}
    >
      {children}
    </motion.div>
  );
};
