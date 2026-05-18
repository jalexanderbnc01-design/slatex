import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export const TacticalReticle: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <motion.div
      animate={{ 
        x: mousePos.x - 40,
        y: mousePos.y - 40,
      }}
      transition={{ type: 'spring', stiffness: 200, damping: 30 }}
      className="fixed z-[100] w-20 h-20 pointer-events-none opacity-40 mix-blend-screen"
    >
      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-ai-cyan" />
      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-ai-cyan" />
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-ai-cyan" />
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-ai-cyan" />
      
      {/* Target Crosshair */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-1 h-[1px] bg-ai-cyan/50" />
        <div className="w-[1px] h-1 bg-ai-cyan/50" />
      </div>

      <div className="absolute -top-4 left-0 text-[8px] font-mono text-ai-cyan/60 uppercase">
        LOCK_COORD: {Math.floor(mousePos.x)},{Math.floor(mousePos.y)}
      </div>
    </motion.div>
  );
};
