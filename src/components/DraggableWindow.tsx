import React, { useState, useRef, useEffect } from 'react';
import { motion, useDragControls } from 'motion/react';
import { X, GripHorizontal, Maximize2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface DraggableWindowProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  initialPos?: { x: number; y: number };
  initialSize?: { width: number; height: number };
}

export const DraggableWindow: React.FC<DraggableWindowProps> = ({ 
  title, 
  onClose, 
  children,
  initialPos = { x: 100, y: 100 },
  initialSize = { width: 600, height: 500 }
}) => {
  const [size, setSize] = useState(initialSize);
  const dragControls = useDragControls();
  const windowRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing || !windowRef.current) return;
      
      const rect = windowRef.current.getBoundingClientRect();
      const newWidth = Math.max(400, e.clientX - rect.left);
      const newHeight = Math.max(300, e.clientY - rect.top);
      
      setSize({ width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  return (
    <motion.div
      ref={windowRef}
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      initial={{ ...initialPos, opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed z-50 bg-white/5 border border-white/20 rounded-2xl overflow-hidden frosted-glass shadow-2xl flex flex-col"
      style={{ width: size.width, height: size.height }}
    >
      {/* Header / Drag Handle */}
      <div 
        onPointerDown={(e) => dragControls.start(e)}
        className="h-12 border-b border-white/10 flex items-center justify-between px-6 cursor-grab active:cursor-grabbing select-none"
      >
        <div className="flex items-center space-x-3">
          <GripHorizontal className="w-4 h-4 text-white/40" />
          <span className="text-[10px] font-mono text-ai-cyan font-black tracking-[0.2em] uppercase">{title}</span>
        </div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded-md transition-colors"
        >
          <X className="w-4 h-4 text-ai-muted hover:text-ai-red" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative">
        {children}
      </div>

      {/* Resize Handle */}
      <div
        onMouseDown={startResizing}
        className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize flex items-center justify-center group"
      >
        <Maximize2 className="w-3 h-3 text-ai-muted group-hover:text-ai-cyan transition-colors rotate-90" />
      </div>
    </motion.div>
  );
};
