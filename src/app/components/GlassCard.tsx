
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
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 1, 
        delay, 
        ease: [0.16, 1, 0.3, 1] 
      }}
      whileHover={hoverEffect ? { 
        y: -4, 
        scale: 1.01,
        backgroundColor: "rgba(255, 255, 255, 0.12)",
        transition: { 
          type: "spring",
          stiffness: 100,
          damping: 20
        }
      } : {}}
      className={cn(
        "glass rounded-[3rem] p-8 text-white overflow-hidden transition-all duration-500 will-change-transform",
        className
      )}
    >
      {children}
    </motion.div>
  );
};
