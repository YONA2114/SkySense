
"use client"

import React, { useState, useEffect } from 'react';
import { useWeather } from '@/app/hooks/use-weather';
import { AtmosphericBackground } from './AtmosphericBackground';
import { CurrentWeather } from './CurrentWeather';
import { Forecasts } from './Forecasts';
import { MetricsGrid } from './MetricsGrid';
import { SmartAdvisor } from './SmartAdvisor';
import { SkyAssistant } from './SkyAssistant';
import { Search, MapPin, Loader2, Sparkles, Heart, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

export const WeatherDashboard: React.FC = () => {
  const { data, loading, error, searchCity } = useWeather();
  const [searchValue, setSearchValue] = useState('');
  const [greeting, setGreeting] = useState<string>('Hello');
  const { toast } = useToast();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else if (hour < 21) setGreeting("Good Evening");
    else setGreeting("Good Night");
  }, []);

  // Handle errors from the weather hook with a toast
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
      description: "Detecting your current location.",
    });
    // Toggle between popular cities for demo
    const nextCity = data?.city === 'London' ? 'New York' : 'London';
    searchCity(nextCity);
  };

  const handleFavorite = () => {
    if (data) {
      toast({
        title: "Added to Favorites",
        description: `${data.city} has been added to your favorites.`,
      });
    }
  };

  // If we have no data yet and we are loading, show the initial splash
  if (!data && loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#171B1D]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
          </div>
          <p className="text-white/60 font-medium tracking-widest uppercase text-xs">SkySense Syncing...</p>
        </motion.div>
      </div>
    );
  }

  // Error screen if no data is available (initial load failure or city not found when no data existed)
  if (!data && error) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#171B1D] p-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full glass p-10 rounded-[2.5rem] border-red-500/20"
        >
          <div className="bg-red-500/10 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Location Not Found</h2>
          <p className="text-white/60 mb-8 leading-relaxed">{error}</p>
          <form onSubmit={handleSearch} className="relative w-full">
            <Input 
              placeholder="Try another city (e.g., Tokyo, Paris)..." 
              className="glass border-none h-14 pl-12 text-white placeholder:text-white/40 focus-visible:ring-1 focus-visible:ring-primary rounded-full"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              autoFocus
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
          </form>
          <Button 
            variant="link" 
            className="mt-6 text-primary hover:text-primary/80"
            onClick={() => searchCity('Mumbai')}
          >
            Back to default location
          </Button>
        </motion.div>
      </div>
    );
  }

  // Default state if data is missing but no specific error (should rarely happen)
  if (!data) return null;

  return (
    <div className="relative min-h-screen w-full p-4 md:p-8 lg:p-12 transition-all duration-1000">
      <AtmosphericBackground condition={data.condition} />

      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-2">
            <span className="text-primary font-bold text-2xl tracking-tighter">SkySense</span>
            <Sparkles className="h-4 w-4 text-accent" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            {greeting}, <span className="text-glow">{data.city}</span>
          </h1>
        </motion.div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <form onSubmit={handleSearch} className="relative flex-1 md:w-80">
            <Input 
              placeholder="Search any city..." 
              className="glass border-none h-12 pl-12 text-white placeholder:text-white/40 focus-visible:ring-1 focus-visible:ring-primary rounded-full"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
            <Button 
              type="submit" 
              variant="ghost" 
              size="icon" 
              className="absolute left-1 top-1/2 -translate-y-1/2 h-10 w-10 text-white/40 hover:text-white hover:bg-transparent"
            >
              <Search className="h-5 w-5" />
            </Button>
          </form>
          <Button 
            onClick={handleLocate}
            size="icon" 
            className="h-12 w-12 rounded-full glass hover:bg-white/20"
          >
            <MapPin className="h-5 w-5 text-white" />
          </Button>
          <Button 
            onClick={handleFavorite}
            size="icon" 
            className="h-12 w-12 rounded-full glass hover:bg-white/20"
          >
            <Heart className="h-5 w-5 text-white" />
          </Button>
        </div>
      </header>

      <main className={`max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 transition-all duration-500 ${loading ? 'opacity-50 blur-[2px] pointer-events-none' : 'opacity-100 blur-0'}`}>
        <div className="lg:col-span-8 space-y-6">
          <CurrentWeather data={data} loading={loading} />
          <Forecasts data={data} />
        </div>

        <div className="lg:col-span-4 space-y-6">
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
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-2"
          >
            <Loader2 className="h-12 w-12 text-primary animate-spin shadow-primary/20" />
            <p className="text-xs font-bold text-primary uppercase tracking-widest">Updating...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <SkyAssistant currentCity={data.city} />

      <footer className="max-w-7xl mx-auto mt-12 py-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-white/40 text-sm">
        <p>&copy; 2024 SkySense. Atmospheric Data Oracle.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <a href="#" className="hover:text-white transition-colors">API Docs</a>
        </div>
      </footer>
    </div>
  );
};
