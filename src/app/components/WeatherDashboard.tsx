"use client"

import React, { useState, useEffect } from 'react';
import { useWeather } from '@/app/hooks/use-weather';
import { AtmosphericBackground } from './AtmosphericBackground';
import { CurrentWeather } from './CurrentWeather';
import { Forecasts } from './Forecasts';
import { MetricsGrid } from './MetricsGrid';
import { SmartAdvisor } from './SmartAdvisor';
import { SkyAssistant } from './SkyAssistant';
import { Search, MapPin, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

export const WeatherDashboard: React.FC = () => {
  const { data, loading, error, searchCity } = useWeather();
  const [searchValue, setSearchValue] = useState('');
  const [greeting, setGreeting] = useState<string>('Hello');
  const [localHour, setLocalHour] = useState<number>(new Date().getHours());
  const { toast } = useToast();

  useEffect(() => {
    if (data?.timezone) {
      const updateTimeAndGreeting = () => {
        const now = new Date();
        const hourStr = new Intl.DateTimeFormat('en-US', {
          hour: 'numeric',
          hour12: false,
          timeZone: data.timezone
        }).format(now);
        
        const hour = parseInt(hourStr);
        setLocalHour(hour);

        if (hour < 12) setGreeting("Good Morning");
        else if (hour < 17) setGreeting("Good Afternoon");
        else if (hour < 21) setGreeting("Good Evening");
        else setGreeting("Good Night");
      };

      updateTimeAndGreeting();
      const interval = setInterval(updateTimeAndGreeting, 60000); // Check every minute
      return () => clearInterval(interval);
    }
  }, [data?.timezone]);

  useEffect(() => {
    if (error && data) {
      toast({
        variant: "destructive",
        title: "Search Error",
        description: error,
      });
    }
  }, [error, data, toast]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const city = searchValue.trim();
    if (city) {
      searchCity(city);
      setSearchValue('');
    }
  };

  const handleLocate = () => {
    toast({
      title: "Locating...",
      description: "Detecting atmospheric position.",
    });
    // In a real app, we'd use navigator.geolocation
    const nextCity = data?.city === 'London' ? 'Mumbai' : 'London';
    searchCity(nextCity);
  };

  if (!data && loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#171B1D]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="relative">
            <Loader2 className="h-16 w-16 text-primary animate-spin" />
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
          </div>
          <p className="text-white/40 font-bold tracking-[0.4em] uppercase text-xs">SkySense Calibrating</p>
        </motion.div>
      </div>
    );
  }

  if (!data && error) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#171B1D] p-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full glass p-12 rounded-[3rem] border-red-500/20 shadow-2xl"
        >
          <div className="bg-red-500/10 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-8">
            <AlertCircle className="h-10 w-10 text-red-500" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Horizon Obscured</h2>
          <p className="text-white/50 mb-10 leading-relaxed text-lg">{error}</p>
          <form onSubmit={handleSearch} className="relative w-full">
            <Input 
              placeholder="Search another city..." 
              className="glass border-none h-16 pl-14 text-lg text-white placeholder:text-white/30 rounded-full"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              autoFocus
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-white/30" />
          </form>
          <Button 
            variant="link" 
            className="mt-8 text-primary font-bold tracking-widest uppercase text-xs"
            onClick={() => searchCity('Mumbai')}
          >
            Reset to Primary Location
          </Button>
        </motion.div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="relative min-h-screen w-full p-4 md:p-10 lg:p-16 transition-all duration-1000">
      <AtmosphericBackground condition={data.condition} hour={localHour} />

      <header className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-16">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-2"
        >
          <div className="flex items-center gap-3">
            <span className="text-primary font-bold text-3xl tracking-tighter">SkySense</span>
            <Sparkles className="h-5 w-5 text-accent animate-pulse" />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-none">
            {greeting}, <span className="text-glow text-white/90">{data.city}</span>
          </h1>
        </motion.div>

        <div className="flex items-center gap-4 w-full lg:w-auto">
          <form onSubmit={handleSearch} className="relative flex-1 lg:w-96">
            <Input 
              placeholder="Search horizon..." 
              className="glass border-none h-14 pl-14 text-lg text-white placeholder:text-white/30 rounded-full focus-visible:ring-primary/50"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
            <Button 
              type="submit" 
              variant="ghost" 
              size="icon" 
              className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 text-white/30 hover:text-white hover:bg-transparent"
            >
              <Search className="h-6 w-6" />
            </Button>
          </form>
          <Button 
            onClick={handleLocate}
            size="icon" 
            className="h-14 w-14 rounded-full glass hover:bg-white/20 transition-all active:scale-90"
          >
            <MapPin className="h-6 w-6 text-white" />
          </Button>
        </div>
      </header>

      <main className={`max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 transition-all duration-1000 ${loading ? 'opacity-30 blur-[4px] pointer-events-none' : 'opacity-100 blur-0'}`}>
        <div className="lg:col-span-8 space-y-10">
          <CurrentWeather data={data} loading={loading} />
          <Forecasts data={data} />
        </div>

        <div className="lg:col-span-4 space-y-10">
          <SmartAdvisor weather={data} />
          <MetricsGrid data={data} />
        </div>
      </main>

      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/10 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-14 w-14 text-primary animate-spin" />
              <p className="text-xs font-bold text-primary uppercase tracking-[0.5em] animate-pulse">Syncing Atmosphere</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SkyAssistant currentCity={data.city} />

      <footer className="max-w-7xl mx-auto mt-20 py-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-white/30 text-xs font-bold tracking-widest uppercase">
        <p>&copy; 2024 SkySense Oracle. Atmospheric Processing Stable.</p>
        <div className="flex gap-10">
          <a href="#" className="hover:text-primary transition-colors">Interface</a>
          <a href="#" className="hover:text-primary transition-colors">Atmosphere</a>
          <a href="#" className="hover:text-primary transition-colors">Intelligence</a>
        </div>
      </footer>
    </div>
  );
};