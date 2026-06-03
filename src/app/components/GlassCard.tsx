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
      initial={{ opacity: 0, y: 50, scale: 0.98, filter: 'blur(20px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{ 
        duration: 3.0, 
        delay, 
        ease: [0.16, 1, 0.3, 1] 
      }}
      whileHover={hoverEffect ? { 
        y: -10, 
        scale: 1.015,
        backgroundColor: "rgba(255, 255, 255, 0.15)",
        transition: { 
          type: "spring",
          stiffness: 40,
          damping: 30
        }
      } : {}}
      className={cn(
        "glass rounded-[3rem] p-8 text-white overflow-hidden transition-all duration-1000",
        className
      )}
    >
      {children}
    </motion.div>
  );
};
