import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export type AIState = 'IDLE' | 'THINKING' | 'SCANNING' | 'ANALYZING' | 'TRACKING' | 'ALERT' | 'LOCKED';

interface AICoreProps {
  state: AIState;
}

const stateConfig: Record<AIState, { color: string; pulseSpeed: number; rotation: number; text: string }> = {
  IDLE: { color: 'var(--color-ai-cyan)', pulseSpeed: 4, rotation: 60, text: 'SYSTEM IDLE' },
  THINKING: { color: 'var(--color-ai-blue)', pulseSpeed: 1.5, rotation: 20, text: 'THINKING' },
  SCANNING: { color: 'var(--color-ai-cyan)', pulseSpeed: 0.8, rotation: 10, text: 'SCANNING' },
  ANALYZING: { color: 'var(--color-ai-gold)', pulseSpeed: 1, rotation: 40, text: 'ANALYZING DATA' },
  TRACKING: { color: 'var(--color-ai-cyan)', pulseSpeed: 2, rotation: 15, text: 'TRACKING ASSETS' },
  ALERT: { color: 'var(--color-ai-red)', pulseSpeed: 0.4, rotation: 5, text: 'RISK DETECTED' },
  LOCKED: { color: 'var(--color-ai-red)', pulseSpeed: 0.2, rotation: 0, text: 'TARGET LOCKED' },
};

export const AICore: React.FC<AICoreProps> = ({ state }) => {
  const config = stateConfig[state];

  return (
    <div className="relative flex flex-col items-center justify-center p-0">
      {/* Background Neural Grid/Circles (Subtle) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-[600px] h-[600px] rounded-full border border-dashed border-ai-cyan/20 animate-[spin_60s_linear_infinite]" />
        <div className="w-[800px] h-[800px] absolute rounded-full border border-ai-cyan/10" />
      </div>

      {/* Main Orb Container */}
      <div className="relative w-[320px] h-[320px] flex items-center justify-center">
        {/* Outer Rings from Theme */}
        <div className="absolute inset-0 border-2 border-ai-cyan/20 rounded-full scale-110" />
        <motion.div
           animate={{ rotate: 45 }}
           className="absolute inset-0 border border-dashed border-ai-cyan/40 rounded-full"
        />

        {/* Tactical Reticle Brackets (Inner) */}
        <div className="absolute inset-12 flex items-center justify-center pointer-events-none">
          <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-ai-cyan/40" />
          <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-ai-cyan/40" />
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-ai-cyan/40" />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-ai-cyan/40" />
        </div>

        {/* The Core Orb (AETHER style) */}
        <motion.div
          animate={{
            boxShadow: [
              `0 0 40px ${config.color}22`,
              `0 0 80px ${config.color}44`,
              `0 0 40px ${config.color}22`
            ]
          }}
          transition={{
            duration: config.pulseSpeed,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={cn(
            "relative z-10 w-48 h-48 rounded-full flex flex-col items-center justify-center border border-ai-cyan/40 shadow-2xl",
            "bg-gradient-to-br from-[#121418] via-[#0d1e21] to-ai-bg transition-colors duration-500"
          )}
        >
          <div className="text-[10px] font-mono text-ai-cyan mb-1 tracking-widest opacity-60">AI STATE</div>
          <div className="text-2xl font-bold tracking-tighter text-white uppercase">{state}</div>
          <div className="mt-3 w-24 h-[1px] bg-ai-cyan/30" />
          <div className="text-[10px] font-mono text-ai-muted mt-2 uppercase tracking-wide">Confidence</div>
          <div className="text-lg font-mono text-ai-gold">84.2%</div>
          
          {/* Waveform Micro-animation */}
          <div className="absolute bottom-6 flex space-x-0.5 opacity-30">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ height: [2, 8, 2] }}
                transition={{ duration: 0.5 + i * 0.1, repeat: Infinity }}
                className="w-0.5 bg-ai-cyan rounded-full"
              />
            ))}
          </div>
        </motion.div>

        {/* Scanning Rings */}
        <AnimatePresence>
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 3, opacity: [0, 0.1, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeOut" }}
            className="absolute z-0 w-32 h-32 border border-ai-cyan/30 rounded-full"
          />
        </AnimatePresence>
      </div>
    </div>
  );
};
