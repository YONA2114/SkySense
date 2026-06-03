"use client"

import React, { useState, useRef, useEffect } from 'react';
import { skyAssistant } from '@/ai/flows/sky-assistant-flow';
import { GlassCard } from './GlassCard';
import { MessageSquare, Send, X, Bot, User, Loader2, Sparkles, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { WeatherData } from '../lib/weather-types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const SkyAssistant: React.FC<{ weather: WeatherData }> = ({ weather }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLimitedMode, setIsLimitedMode] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello. I'm your SkySense assistant. How can I help you with the weather today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const result = await skyAssistant({
        message: userMessage,
        context: `The user is currently looking at weather for ${weather.city}, ${weather.country}.`,
        temperature: weather.temperature,
        humidity: weather.humidity,
        rainProbability: weather.rainProbability,
        uvIndex: weather.uvIndex,
        airQuality: weather.airQuality,
        condition: weather.condition,
      });
      setMessages(prev => [...prev, { role: 'assistant', content: result.reply }]);
      setIsLimitedMode(result.isLimited);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm keeping an eye on the horizon. Systems are stable, though my responses might be brief right now." 
      }]);
      setIsLimitedMode(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.div
        className="fixed bottom-8 right-8 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="h-16 w-16 rounded-full glass shadow-2xl border-white/10 hover:bg-white/20 transition-all duration-300 hover:scale-110 active:scale-95"
          size="icon"
        >
          {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
        </Button>
      </motion.div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className="fixed bottom-28 right-8 z-50 w-[90vw] md:w-[400px] h-[500px]"
          >
            <GlassCard className="h-full flex flex-col p-0 overflow-hidden border-white/10" hoverEffect={false}>
              {/* Header */}
              <div className={`p-5 border-b border-white/10 flex items-center justify-between transition-colors duration-700 ${isLimitedMode ? 'bg-white/5' : 'bg-primary/5'}`}>
                <div className="flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center border transition-colors duration-700 ${isLimitedMode ? 'bg-white/5 border-white/10' : 'bg-primary/10 border-primary/20'}`}>
                    {isLimitedMode ? <ShieldCheck className="h-5 w-5 text-white/40" /> : <Sparkles className="h-5 w-5 text-primary" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight text-white/90">SkySense Assistant</h3>
                    <p className={`text-[10px] uppercase tracking-[0.2em] font-bold ${isLimitedMode ? 'text-white/30' : 'text-primary'}`}>
                      {isLimitedMode ? 'Core Systems Active' : 'Atmospheric AI Online'}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-white/20 hover:text-white hover:bg-white/5">
                  <X size={18} />
                </Button>
              </div>

              {/* Messages Area */}
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-6">
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${msg.role === 'user' ? 'bg-accent/10' : 'bg-white/5 border border-white/10'}`}>
                          {msg.role === 'user' ? <User size={14} className="text-accent" /> : <Bot size={14} className="text-white/60" />}
                        </div>
                        <div className={`p-4 rounded-[1.5rem] text-sm leading-relaxed ${msg.role === 'user' ? 'bg-accent/10 text-white rounded-tr-none' : 'bg-white/5 text-white/80 rounded-tl-none border border-white/5'}`}>
                          {msg.content}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex gap-3 items-center bg-white/5 p-4 rounded-[1.5rem] rounded-tl-none border border-white/5">
                        <Loader2 className="h-4 w-4 animate-spin text-white/20" />
                        <span className="text-xs text-white/30 font-medium tracking-wide">Analyzing atmosphere...</span>
                      </div>
                    </div>
                  )}
                  <div ref={scrollRef} />
                </div>
              </ScrollArea>

              {/* Input Area */}
              <form onSubmit={handleSend} className="p-6 border-t border-white/5 bg-black/10">
                <div className="flex gap-3">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about the horizon..."
                    className="glass border-none h-12 px-5 text-white placeholder:text-white/10 rounded-2xl focus-visible:ring-1 focus-visible:ring-white/10"
                  />
                  <Button type="submit" disabled={isLoading} className="h-12 w-12 rounded-2xl bg-white/10 hover:bg-white/20 transition-all active:scale-90 border border-white/5">
                    <Send size={18} className="text-white/60" />
                  </Button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
