import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Newspaper, TrendingUp, AlertTriangle, Globe } from 'lucide-react';
import { cn } from '../lib/utils';

export interface NewsItem {
  id: string;
  source: string;
  category: 'MARKET' | 'TECH' | 'GEO' | 'CRYPTO';
  content: string;
  impact: 'LOW' | 'MED' | 'HIGH';
  timestamp: string;
}

interface NewsFeedProps {
  items: NewsItem[];
}

export const NewsFeed: React.FC<NewsFeedProps> = ({ items }) => {
  return (
    <div className="flex flex-col h-full space-y-3 overflow-hidden">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center space-x-2">
          <Newspaper className="w-3.5 h-3.5 text-ai-cyan" />
          <span className="text-[10px] font-mono text-ai-cyan font-bold tracking-widest uppercase">Tactical Intelligence Feed</span>
        </div>
        <span className="text-[9px] font-mono text-ai-muted animate-pulse font-bold uppercase transition-all">Live Stream</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-hide">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "group relative border-l-2 bg-ai-module/40 backdrop-blur-sm p-3 rounded-r-md transition-all hover:bg-ai-module/80",
                item.impact === 'HIGH' ? "border-ai-red shadow-[0_0_15px_rgba(239,68,68,0.1)]" : 
                item.impact === 'MED' ? "border-ai-gold" : "border-ai-cyan/40"
              )}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2">
                  <span className={cn(
                    "text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border leading-none",
                    item.category === 'MARKET' ? "text-ai-cyan border-ai-cyan/30" :
                    item.category === 'CRYPTO' ? "text-ai-blue border-ai-blue/30" :
                    item.category === 'GEO' ? "text-ai-gold border-ai-gold/30" : "text-slate-400 border-slate-700"
                  )}>
                    {item.category}
                  </span>
                  <span className="text-[9px] font-mono text-ai-muted">/ {item.source}</span>
                </div>
                <span className="text-[8px] font-mono text-slate-600">{item.timestamp}</span>
              </div>

              <p className="text-[11px] text-slate-300 leading-snug group-hover:text-white transition-colors">
                {item.content}
              </p>

              {item.impact === 'HIGH' && (
                <div className="absolute top-2 right-2 flex space-x-1">
                  <AlertTriangle className="w-3 h-3 text-ai-red animate-pulse" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Impact Indicators */}
      <div className="flex items-center justify-center space-x-4 pt-2 border-t border-ai-border/40 opacity-60">
        <ImpactIndicator label="High" color="bg-ai-red" />
        <ImpactIndicator label="Med" color="bg-ai-gold" />
        <ImpactIndicator label="Low" color="bg-ai-cyan" />
      </div>
    </div>
  );
};

const ImpactIndicator = ({ label, color }: { label: string; color: string }) => (
  <div className="flex items-center space-x-2">
    <div className={cn("w-1.5 h-1.5 rounded-full", color)} />
    <span className="text-[8px] font-mono tracking-widest text-ai-muted uppercase">{label}</span>
  </div>
);
