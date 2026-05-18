import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface OrbitalNodeProps {
  label: string;
  angle: number; // in degrees
  distance: number; // in pixels
  isActive?: boolean;
  color?: string;
}

export const OrbitalNode: React.FC<OrbitalNodeProps> = ({ label, angle, distance, isActive, color = 'var(--color-ai-cyan)' }) => {
  // Convert polar coordinates to Cartesian
  const rad = (angle * Math.PI) / 180;
  const x = Math.cos(rad) * distance;
  const y = Math.sin(rad) * distance;

  return (
    <motion.div
      initial={false}
      animate={{
        x,
        y,
        scale: isActive ? 1.1 : 1,
      }}
      transition={{ type: 'spring', stiffness: 50, damping: 20 }}
      className="absolute z-20 pointer-events-none"
    >
      <div className="relative group pointer-events-auto cursor-crosshair">
        {/* Connection Line to Center (Flowing Pulse) */}
        <div 
          className="absolute origin-left h-px opacity-20"
          style={{ 
            width: distance, 
            left: 0, 
            top: '50%', 
            transform: `rotate(${angle + 180}deg)`,
            background: `linear-gradient(to left, ${color}, transparent)`
          }}
        >
          <motion.div
            animate={{ x: [0, distance] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="h-full w-4 bg-white/40 blur-[2px]"
          />
        </div>

        {/* Node Bulb */}
        <motion.div
          animate={isActive ? {
            boxShadow: [`0 0 5px ${color}`, `0 0 20px ${color}`, `0 0 5px ${color}`]
          } : {}}
          transition={{ duration: 1, repeat: Infinity }}
          className={cn(
            "w-3 h-3 rounded-full border border-ai-bg shadow-xl",
            isActive ? "bg-white" : "bg-slate-700"
          )}
          style={isActive ? { backgroundColor: color, borderColor: color } : {}}
        />

        {/* Label */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap">
          <div className={cn(
            "text-[10px] font-mono tracking-tighter transition-all duration-300",
            isActive ? "text-white opacity-100" : "text-slate-500 opacity-60"
          )}>
            {label}
          </div>
        </div>

        {/* Pulse Effect when active */}
        {isActive && (
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 2.5, opacity: 0 }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="absolute inset-0 rounded-full border"
            style={{ borderColor: color }}
          />
        )}
      </div>
    </motion.div>
  );
};
