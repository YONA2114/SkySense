"use client"

import React, { useState, useEffect } from 'react';
import { useWeather } from '@/app/hooks/use-weather';
import { AtmosphericBackground } from './AtmosphericBackground';
import { CurrentWeather } from './CurrentWeather';
import { Forecasts } from './Forecasts';
import { MetricsGrid } from './MetricsGrid';
import { SmartAdvisor } from './SmartAdvisor';
import { SkyAssistant } from './SkyAssistant';
import { Search, MapPin, Loader2, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export const WeatherDashboard: React.FC = () => {
  const { data, loading, error, searchCity, searchLocation } = useWeather();
  const [searchValue, setSearchValue] = useState('');
  const [greeting, setGreeting] = useState<string>('Hello');

  useEffect(() => {
    if (data?.timezone) {
      const updateGreeting = () => {
        const hour = parseInt(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: data.timezone }).format(new Date()));
        if (hour < 12) setGreeting("Good Morning");
        else if (hour < 17) setGreeting("Good Afternoon");
        else if (hour < 21) setGreeting("Good Evening");
        else setGreeting("Good Night");
      };
      updateGreeting();
      const interval = setInterval(updateGreeting, 60000);
      return () => clearInterval(interval);
    }
  }, [data?.timezone]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      searchCity(searchValue.trim());
      setSearchValue('');
    }
  };

  if (!data && loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#0A0C10]">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-6">
          <Loader2 className="h-12 w-12 text-primary animate-spin" />
          <p className="text-white/20 font-bold tracking-[0.5em] uppercase text-[10px]">Calibrating Atmosphere</p>
        </motion.div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="relative min-h-screen w-full p-4 md:p-10 lg:p-16">
      <AtmosphericBackground weather={data} />

      <header className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-16 z-20 relative">
        <motion.div 
          initial={{ opacity: 0, x: -30 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-full"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="text-primary font-bold text-2xl tracking-tighter">SkySense</span>
            <Sparkles className="h-4 w-4 text-accent animate-pulse" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight leading-tight flex flex-wrap items-baseline">
            <span className="mr-4 whitespace-nowrap">{greeting},</span>
            <span className="text-glow text-white/90 break-words">{data.city}</span>
          </h1>
        </motion.div>

        <div className="flex items-center gap-4 w-full lg:w-auto">
          <form onSubmit={handleSearch} className="relative flex-1 lg:w-80">
            <Input 
              placeholder="Search horizon..." 
              className="glass border-none h-12 pl-12 text-white placeholder:text-white/20 rounded-full"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/20" />
          </form>
          <Button 
            onClick={searchLocation} 
            size="icon" 
            className="h-12 w-12 rounded-full glass hover:bg-white/20" 
            disabled={loading}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <MapPin className="h-5 w-5 text-white" />}
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 relative">
        <div className="lg:col-span-8 space-y-8">
          <CurrentWeather data={data} loading={loading} />
          <Forecasts data={data} />
        </div>
        <div className="lg:col-span-4 space-y-8">
          <SmartAdvisor weather={data} />
          <MetricsGrid data={data} />
        </div>
      </main>

      <SkyAssistant currentCity={data.city} />
      
      <footer className="max-w-7xl mx-auto mt-20 py-10 border-t border-white/5 text-white/20 text-[10px] font-bold tracking-widest uppercase text-center md:text-left">
        <p>&copy; 2024 SkySense Oracle. Stable Atmospheric Intelligence.</p>
      </footer>
    </div>
  );
};
