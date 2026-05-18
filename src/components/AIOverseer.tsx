import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Zap, ShieldAlert, Cpu } from 'lucide-react';
import { cn } from '../lib/utils';

interface OverseerLog {
  id: string;
  type: 'SCAN' | 'DECISION' | 'ACTION';
  message: string;
  timestamp: string;
}

interface AIOverseerProps {
  logs: OverseerLog[];
  isActive: boolean;
  onToggle: () => void;
  currentAction?: string | null;
  priority: number;
  onPriorityChange: (val: number) => void;
  aiLevel: number;
  learningProgress: number;
}

const protocols = [
  { id: 'feed', name: 'AUTONOMOUS_FEED', priority: 'HIGH' },
  { id: 'medicine', name: 'EMERGENCY_MEDICINE', priority: 'CRITICAL' },
  { id: 'sleep', name: 'ENERGY_RESTORE', priority: 'MEDIUM' },
  { id: 'explore', name: 'RESOURCE_ACQUISITION', priority: 'HIGH' },
  { id: 'study', name: 'NEURAL_OPTIMIZATION', priority: 'LOW' },
];

export const AIOverseer: React.FC<AIOverseerProps> = ({ 
  logs, 
  isActive, 
  onToggle, 
  currentAction,
  priority,
  onPriorityChange,
  aiLevel,
  learningProgress
}) => {
  return (
    <div className="h-full flex flex-col bg-black/40 border border-ai-cyan/20 rounded-lg overflow-hidden font-mono text-[10px]">
      <div className="flex items-center justify-between p-3 bg-ai-cyan/10 border-b border-ai-cyan/20">
        <div className="flex items-center space-x-2">
          <Bot className={cn("w-4 h-4", isActive ? "text-ai-cyan animate-pulse" : "text-ai-muted")} />
          <div className="flex flex-col">
            <span className="text-ai-cyan font-bold tracking-widest uppercase">Guardian Protocol v4.2</span>
            <span className="text-[7px] text-ai-cyan/60 -mt-0.5">LEARNING_CORE_OS_LVL_{aiLevel.toString().padStart(2, '0')}</span>
          </div>
        </div>
        <button 
          onClick={onToggle}
          className={cn(
            "px-2 py-0.5 rounded border transition-all font-bold",
            isActive ? "bg-ai-cyan text-black border-ai-cyan shadow-[0_0_10px_rgba(34,211,238,0.5)]" : "bg-transparent text-ai-muted border-ai-muted hover:border-ai-cyan hover:text-ai-cyan"
          )}
        >
          {isActive ? 'ACTIVE' : 'STANDBY'}
        </button>
      </div>

      {/* Neural Adaptation Bar */}
      <div className="px-3 py-2 border-b border-white/5 bg-ai-cyan/5">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[7px] text-ai-cyan font-bold uppercase tracking-widest">Neural_Adaptation_Progress</span>
          <span className="text-[7px] text-ai-cyan/80">{learningProgress}%</span>
        </div>
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${learningProgress}%` }}
            className="h-full bg-ai-cyan shadow-[0_0_8px_rgba(34,211,238,1)]"
          />
        </div>
      </div>

      {/* Protocol Dashboard */}
      <div className="p-3 border-b border-white/5 bg-black/20">
        <div className="flex items-center justify-between mb-3 bg-black/40 border border-white/10 p-2 rounded">
          <div className="flex flex-col">
            <span className="text-[8px] text-ai-muted uppercase tracking-[0.2em] mb-1">Intervention_Aggression</span>
            <div className="flex items-center space-x-2">
              <span className={cn("text-[10px] font-bold", priority > 75 ? "text-ai-red" : priority > 40 ? "text-ai-gold" : "text-ai-cyan")}>
                {priority}% {priority > 75 ? 'MAX_DEFENSE' : priority > 40 ? 'OPTIMIZED' : 'CONSERVATIVE'}
              </span>
            </div>
          </div>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={priority} 
            onChange={(e) => onPriorityChange(parseInt(e.target.value))}
            className="w-24 accent-ai-cyan cursor-pointer"
          />
        </div>

        <div className="text-[8px] text-ai-muted mb-2 flex justify-between items-center px-1">
          <span>ACTIVE_TACTICAL_DIRECTIVES</span>
          {currentAction && <span className="text-ai-cyan animate-pulse">● LIVE_FEED</span>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {protocols.map((p) => {
            const isProcessing = currentAction === p.id;
            return (
              <div 
                key={p.id}
                className={cn(
                  "p-1.5 border rounded flex flex-col transition-all",
                  isProcessing ? "border-ai-cyan bg-ai-cyan/10" : "border-white/5 bg-white/5 opacity-50"
                )}
              >
                <div className="flex justify-between items-center mb-0.5">
                  <span className={cn("font-bold", isProcessing ? "text-ai-cyan" : "text-ai-muted")}>{p.name}</span>
                  {isProcessing && <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 bg-ai-cyan rounded-full" />}
                </div>
                <div className="flex justify-between text-[8px]">
                  <span className="text-white/40">PRIORITY: {p.priority}</span>
                  <span className={isProcessing ? "text-ai-cyan" : "text-white/20"}>{isProcessing ? 'PROCESSING...' : 'IDLE'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide">
        <AnimatePresence initial={false}>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex space-x-2"
            >
              <span className="text-ai-muted whitespace-nowrap">[{log.timestamp}]</span>
              <span className={cn(
                "font-bold",
                log.type === 'ACTION' ? "text-ai-cyan" : 
                log.type === 'DECISION' ? "text-ai-gold" : "text-slate-500"
              )}>
                [{log.type}]
              </span>
              <span className="text-slate-300">{log.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {!logs.length && (
          <div className="h-full flex flex-col items-center justify-center opacity-20 space-y-2 py-12">
            <Cpu className="w-8 h-8" />
            <span className="tracking-[0.3em]">AWAITING DATA LINK</span>
          </div>
        )}
      </div>

      <div className="p-3 bg-black/60 border-t border-white/5">
        <div className="flex items-center justify-between text-ai-muted mb-2">
          <span className="flex items-center space-x-1">
            <Zap className="w-3 h-3 text-ai-gold" />
            <span>AI CORE LOAD: 12%</span>
          </span>
          <span className="flex items-center space-x-1">
            <ShieldAlert className="w-3 h-3 text-ai-cyan" />
            <span>INTEGRITY: 100%</span>
          </span>
        </div>
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            animate={{ width: isActive ? '100%' : '0%' }}
            className="h-full bg-ai-cyan"
          />
        </div>
      </div>
    </div>
  );
};
