import React from 'react';
import { motion } from 'motion/react';

export const DataFlow: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(20)].map((_, i) => (
        <Particle key={i} delay={i * 0.2} />
      ))}
    </div>
  );
};

interface ParticleProps {
  delay: number;
}

const Particle: React.FC<ParticleProps> = ({ delay }) => {
  // Random start positions from sides towards center
  const side = Math.random() > 0.5 ? 'left' : 'right';
  const startY = Math.random() * 100;
  
  return (
    <motion.div
      initial={{ 
        x: side === 'left' ? -20 : '100%', 
        y: `${startY}%`, 
        opacity: 0,
        scale: 0.5
      }}
      animate={{ 
        x: '50%', 
        y: '50%', 
        opacity: [0, 0.8, 0],
        scale: [0.5, 1, 0.2]
      }}
      transition={{ 
        duration: 2 + Math.random(), 
        delay, 
        repeat: Infinity, 
        ease: "linear" 
      }}
      className="absolute w-1 h-1 bg-ai-cyan rounded-full shadow-[0_0_8px_rgba(62,207,207,0.8)]"
    />
  );
};
