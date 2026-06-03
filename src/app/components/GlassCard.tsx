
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
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ 
        duration: 0.8, 
        delay, 
        ease: [0.16, 1, 0.3, 1] 
      }}
      style={{ transform: 'translateZ(0)' }}
      className={cn(
        "glass rounded-[3rem] p-8 text-white overflow-hidden will-change-[transform,opacity]",
        hoverEffect && "transition-all duration-500 ease-out hover:bg-white/[0.12] hover:border-white/30 hover:-translate-y-2 hover:scale-[1.03] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]",
        className
      )}
    >
      {children}
    </motion.div>
  );
};
