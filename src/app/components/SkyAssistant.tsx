"use client"

import React, { useState, useRef, useEffect } from 'react';
import { skyAssistant } from '@/ai/flows/sky-assistant-flow';
import { GlassCard } from './GlassCard';
import { MessageSquare, Send, X, Bot, User, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const SkyAssistant: React.FC<{ currentCity?: string }> = ({ currentCity }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLimitedMode, setIsLimitedMode] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I'm your SkySense assistant. How can I help you with the weather today?" }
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
        context: currentCity ? `The user is currently looking at weather for ${currentCity}.` : undefined
      });
      setMessages(prev => [...prev, { role: 'assistant', content: result.reply }]);
      setIsLimitedMode(result.isLimited);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm sorry, I'm currently experiencing high demand and couldn't process that. Please try again in a moment." 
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
          className="h-16 w-16 rounded-full glass shadow-2xl border-primary/20 hover:bg-white/20 transition-all duration-300 hover:scale-125 active:scale-95"
          size="icon"
        >
          {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
        </Button>
      </motion.div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
            exit={{ opacity: 0, y: 100, scale: 0.8, x: 20 }}
            className="fixed bottom-28 right-8 z-50 w-[90vw] md:w-[400px] h-[500px]"
          >
            <GlassCard className="h-full flex flex-col p-0 overflow-hidden border-primary/30" hoverEffect={false}>
              {/* Header */}
              <div className={`p-4 border-b border-white/10 flex items-center justify-between transition-colors duration-500 ${isLimitedMode ? 'bg-orange-500/10' : 'bg-primary/10'}`}>
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center border ${isLimitedMode ? 'bg-orange-500/20 border-orange-500/40' : 'bg-primary/20 border-primary/40'}`}>
                    {isLimitedMode ? <AlertCircle className="h-5 w-5 text-orange-400" /> : <Sparkles className="h-5 w-5 text-primary" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight">SkySense Assistant</h3>
                    <p className={`text-[10px] uppercase tracking-widest font-bold ${isLimitedMode ? 'text-orange-400' : 'text-white/40'}`}>
                      {isLimitedMode ? 'Limited Mode' : 'Online'}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white">
                  <X size={18} />
                </Button>
              </div>

              {/* Messages Area */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-accent/20' : 'bg-primary/20'}`}>
                          {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                        </div>
                        <div className={`p-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-accent/20 text-white rounded-tr-none' : 'bg-white/5 text-white/90 rounded-tl-none border border-white/10'}`}>
                          {msg.content}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex gap-2 items-center bg-white/5 p-3 rounded-2xl rounded-tl-none border border-white/10">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-xs text-white/40">Assistant is thinking...</span>
                      </div>
                    </div>
                  )}
                  <div ref={scrollRef} />
                </div>
              </ScrollArea>

              {/* Input Area */}
              <form onSubmit={handleSend} className="p-4 border-t border-white/10 bg-black/20">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask me anything..."
                    className="glass border-none h-11 text-white placeholder:text-white/20 rounded-xl"
                  />
                  <Button type="submit" disabled={isLoading} className="h-11 w-11 rounded-xl bg-primary hover:bg-primary/80 transition-transform active:scale-90">
                    <Send size={18} />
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
