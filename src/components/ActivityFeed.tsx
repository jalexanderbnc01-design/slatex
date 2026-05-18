import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LogEntry {
  id: string;
  timestamp: string;
  type: 'SCAN' | 'NEWS' | 'DNA' | 'REPORT' | 'ERROR';
  message: string;
}

interface ActivityFeedProps {
  entries: LogEntry[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ entries }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <div className="flex flex-col h-full bg-slate-900/40 border border-slate-800/60 rounded-lg overflow-hidden backdrop-blur-md">
      <div className="px-4 py-2 bg-slate-800/40 border-b border-slate-700/50 flex items-center justify-between">
        <span className="text-[10px] font-mono tracking-widest text-ai-cyan/70 uppercase">AI Activity Feed</span>
        <div className="flex space-x-1">
          <div className="w-1.5 h-1.5 rounded-full bg-ai-cyan animate-pulse" />
          <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="flex-1 p-3 overflow-y-auto font-mono text-[11px] space-y-2 scrollbar-hide"
      >
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex space-x-3 group"
            >
              <span className="text-slate-600 shrink-0">[{entry.timestamp}]</span>
              <span className={entry.type === 'ERROR' ? 'text-ai-red' : 'text-ai-cyan/90 shrink-0'}>
                {entry.type}
              </span>
              <span className="text-slate-400 group-hover:text-slate-200 transition-colors">
                {entry.message}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

export const MiniGraph: React.FC<{ data: any[]; color?: string }> = ({ data, color = '#00f2ff' }) => {
  return (
    <div className="h-10 w-full opacity-60">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke={color} 
            strokeWidth={1.5} 
            dot={false}
            isAnimationActive={false}
          />
          <YAxis hide domain={['dataMin - 10', 'dataMax + 10']} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
