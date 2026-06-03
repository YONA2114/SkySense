"use client"

import React, { useState, useEffect } from 'react';
import { smartOutfitAdvisor, SmartOutfitAdvisorOutput } from '@/ai/flows/smart-outfit-advisor';
import { WeatherData } from '../lib/weather-types';
import { GlassCard } from './GlassCard';
import { Sparkles, Shirt, Activity, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const SmartAdvisor: React.FC<{ weather: WeatherData }> = ({ weather }) => {
  const [advice, setAdvice] = useState<SmartOutfitAdvisorOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    async function getAdvice() {
      setLoading(true);
      setError(false);
      try {
        const result = await smartOutfitAdvisor({
          temperature: weather.temperature,
          feelsLikeTemperature: weather.feelsLike,
          weatherCondition: weather.condition,
          humidity: weather.humidity,
          windSpeed: weather.windSpeed,
          uvIndex: weather.uvIndex,
          rainProbability: weather.rainProbability,
          location: weather.city,
        });
        setAdvice(result);
      } catch (err) {
        console.error("Failed to get AI advice:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    getAdvice();
  }, [weather]);

  return (
    <GlassCard className={`min-h-[220px] transition-colors duration-700 ${advice?.isLimited ? 'border-orange-500/20 bg-orange-500/5' : 'border-primary/20 bg-primary/5'}`} delay={0.4}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          {advice?.isLimited ? (
            <AlertCircle className="h-5 w-5 text-orange-400" />
          ) : (
            <Sparkles className="h-5 w-5 text-accent animate-pulse" />
          )}
          {advice?.isLimited ? "Atmospheric Advisor (Limited)" : "AI Smart Advisor"}
        </h3>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center h-32 gap-3"
          >
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <p className="text-xs text-white/40 uppercase tracking-widest">Reasoning...</p>
          </motion.div>
        ) : error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-32 gap-2 text-center"
          >
            <AlertCircle className="h-8 w-8 text-red-400/50" />
            <p className="text-sm text-white/40">Advisor is temporarily offline. Core metrics still active.</p>
          </motion.div>
        ) : advice ? (
          <motion.div 
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-accent text-sm font-bold uppercase tracking-tighter">
                <Shirt className="h-4 w-4" /> Outfit Recommendation
              </div>
              <p className="text-sm text-white/80 leading-relaxed italic">
                "{advice.clothingRecommendation}"
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary text-sm font-bold uppercase tracking-tighter">
                <Activity className="h-4 w-4" /> Activity Warning
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                {advice.activityWarning}
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="flex items-center justify-center h-32 text-white/40 text-sm">
            Analysis unavailable at this moment.
          </div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
};
