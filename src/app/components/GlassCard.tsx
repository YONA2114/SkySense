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
      initial={{ opacity: 0, y: 40, scale: 0.96, filter: 'blur(15px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{ 
        duration: 1.8, 
        delay, 
        ease: [0.16, 1, 0.3, 1] 
      }}
      whileHover={hoverEffect ? { 
        y: -6, 
        scale: 1.01,
        backgroundColor: "rgba(255, 255, 255, 0.12)",
        transition: { 
          type: "spring",
          stiffness: 80,
          damping: 25
        }
      } : {}}
      className={cn(
        "glass rounded-[3rem] p-8 text-white overflow-hidden transition-all duration-700",
        className
      )}
    >
      {children}
    </motion.div>
  );
};