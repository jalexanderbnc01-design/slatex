import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  ShieldCheck, 
  Newspaper, 
  Dna, 
  FileText, 
  Activity, 
  Cpu, 
  Database, 
  Signal, 
  RefreshCw,
  Search,
  Eye,
  Crosshair,
  BarChart3,
  Settings2,
  Terminal,
  CircleDot,
  LayoutGrid
} from 'lucide-react';
import { cn } from './lib/utils';
import { AICore, AIState } from './components/AICore';
import { OrbitalNode } from './components/OrbitalNode';
import { ActivityFeed, MiniGraph } from './components/ActivityFeed';
import { DataFlow } from './components/DataFlow';
import { TacticalReticle } from './components/TacticalReticle';
import { NewsFeed, NewsItem } from './components/NewsFeed';
import { DraggableWindow } from './components/DraggableWindow';
import SurvivalPet from './components/SurvivalPet';
import { AIOverseer } from './components/AIOverseer';
import { Shield, ShieldAlert } from 'lucide-react';

// --- Types ---
interface Task {
  id: string;
  label: string;
  status: 'PENDING' | 'LOADING' | 'DONE' | 'ERROR';
}

interface OverseerLog {
  id: string;
  type: 'SCAN' | 'DECISION' | 'ACTION';
  message: string;
  timestamp: string;
}

// --- Mock Data Helpers ---
const generateMiniData = () => 
  [...Array(20)].map((_, i) => ({ value: 40 + Math.random() * 20 + Math.sin(i / 2) * 10 }));

const INITIAL_LOGS: any[] = [
  { id: '1', timestamp: '11:00:21', type: 'SCAN', message: 'Initializing tactical HUD...' },
  { id: '2', timestamp: '11:00:22', type: 'DNA', message: 'Neural weights calibrated.' },
  { id: '3', timestamp: '11:00:23', type: 'SCAN', message: 'System healthy. Awaiting input.' },
];

const INITIAL_NEWS: NewsItem[] = [
  { id: '1', source: 'REUTERS_AI', category: 'MARKET', content: 'Aggressive institutional accumulation detected in tech sector. Volatility clustering at key levels.', impact: 'HIGH', timestamp: '11:15' },
  { id: '2', source: 'BLOOMBERG_OS', category: 'GEO', content: 'Trade corridor expansion in Asian markets. Logistics AI signals positive growth.', impact: 'MED', timestamp: '11:10' },
  { id: '3', source: 'AETHER_INFRA', category: 'TECH', content: 'Cluster 4 deployment complete. Compute capacity increased by 22%.', impact: 'LOW', timestamp: '11:05' },
];

export default function App() {
  const [state, setState] = useState<AIState>('IDLE');
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [news, setNews] = useState<NewsItem[]>(INITIAL_NEWS);
  const [confidence, setConfidence] = useState(84);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [coordinatorResponse, setCoordinatorResponse] = useState('SYSTEM READY. AWAITING TACTICAL QUERY.');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', label: 'MARKET_SCAN', status: 'DONE' },
    { id: '2', label: 'DNA_CALIBRATION', status: 'DONE' },
    { id: '3', label: 'RISK_PROJECTION', status: 'PENDING' },
  ]);
  const [isScreenShaking, setIsScreenShaking] = useState(false);
  const [isPetWindowOpen, setIsPetWindowOpen] = useState(true);

  // Guardian Protocol State
  const [isGuardianActive, setIsGuardianActive] = useState(false);
  const [petStats, setPetStats] = useState<any>(null);
  const petStatsRef = React.useRef<any>(null);
  const [overseerLogs, setOverseerLogs] = useState<OverseerLog[]>([]);
  const [pendingPetAction, setPendingPetAction] = useState<string | null>(null);
  const [guardianPriority, setGuardianPriority] = useState(50);
  const [aiXP, setAiXP] = useState(0);
  const [prevStage, setPrevStage] = useState(1);

  // Sync ref with state
  useEffect(() => {
    petStatsRef.current = petStats;
    if (petStats && petStats.alive) {
      if (petStats.stage > prevStage) {
        setAiXP(prev => prev + 100);
        setPrevStage(petStats.stage);
        addOverseerLog('ACTION', `Neural extraction successful. Stage ${petStats.stage} reached. +100 AXP`);
      }
    }
  }, [petStats, prevStage]);

  // AI Learning Loop
  useEffect(() => {
    const xpTimer = setInterval(() => {
      if (petStatsRef.current && petStatsRef.current.alive && isGuardianActive) {
        setAiXP(prev => prev + 1);
      }
    }, 8000);
    return () => clearInterval(xpTimer);
  }, [isGuardianActive]);

  const aiLevel = Math.floor(aiXP / 100) + 1;
  const learningProgress = aiXP % 100;

  const addOverseerLog = (type: OverseerLog['type'], message: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    setOverseerLogs(prev => [{ id: Math.random().toString(), type, message, timestamp }, ...prev].slice(0, 50));
  };

  // Guardian Protocol Core Logic
  useEffect(() => {
    if (!isGuardianActive) return;

    const guardianInterval = setInterval(() => {
      const stats = petStatsRef.current;
      if (!stats || !stats.alive) return;

      // Intervention Thresholds based on Priority (0-100)
      // Higher priority = higher thresholds (more aggressive intervention)
      const feedThreshold = 25 + (guardianPriority * 0.4); // 25 -> 65
      const hygieneThreshold = 20 + (guardianPriority * 0.3); // 20 -> 50
      const energyThreshold = 15 + (guardianPriority * 0.3); // 15 -> 45
      const criticalHealth = 70 + (guardianPriority * 0.2); // 70 -> 90

      // 1. Critical Survival Layer
      if (stats.sick || stats.health < criticalHealth) {
        if (stats.inventory.medicine > 0) {
          addOverseerLog('ACTION', 'Executing EMERGENCY_MEDICINE protocol.');
          setPendingPetAction('medicine');
        } else {
          addOverseerLog('DECISION', 'Resource shortage: MEDICINE. Forcing EXPEDITION.');
          if (stats.energy > 30) {
            setPendingPetAction('explore');
          } else {
            setPendingPetAction('sleep');
          }
        }
        return;
      }

      if (stats.hunger < feedThreshold) {
        if (stats.inventory.food > 0) {
          addOverseerLog('ACTION', 'Initiating AUTONOMOUS_FEED cycle.');
          setPendingPetAction('feed');
        } else {
          addOverseerLog('DECISION', 'Resource shortage: FOOD. Forcing EXPEDITION.');
          if (stats.energy > 30) {
            setPendingPetAction('explore');
          } else {
            setPendingPetAction('sleep');
          }
        }
        return;
      }

      // 2. Maintenance Layer
      if (stats.hygiene < hygieneThreshold) {
        addOverseerLog('DECISION', 'System contamination detected. Initiating clean.');
        setPendingPetAction('clean');
        return;
      }

      if (stats.energy < energyThreshold) {
        addOverseerLog('DECISION', 'Critical power depletion. Forcing SLEEP.');
        setPendingPetAction('sleep');
        return;
      }

      // 3. Optimization Layer (Only if survival metrics are green)
      if (stats.energy > 70 && stats.hunger > 60 && stats.hygiene > 60) {
        if (stats.smarts < 60) {
          addOverseerLog('ACTION', 'Optimizing Smarts for next evolution stage.');
          setPendingPetAction('study');
        } else if (stats.happy < 60) {
          addOverseerLog('ACTION', 'Maintaining psychological baseline: PLAY.');
          setPendingPetAction('play');
        }
      }
    }, 4000); // Check every 4 seconds for maximum responsiveness

    return () => clearInterval(guardianInterval);
  }, [isGuardianActive]);

  // Auto-rotate orbit
  useEffect(() => {
    const timer = setInterval(() => {
      setOrbitAngle(prev => (prev + 0.2) % 360);
    }, 16);
    return () => clearInterval(timer);
  }, []);

  // Simulate incoming news
  useEffect(() => {
    const interval = setInterval(() => {
      const categories: NewsItem['category'][] = ['MARKET', 'TECH', 'GEO', 'CRYPTO'];
      const sources = ['REUTERS_AI', 'BLOOMBERG_OS', 'AETHER_SCAN', 'NEURAL_NODE'];
      const impacts: NewsItem['impact'][] = ['LOW', 'MED', 'HIGH'];
      
      const newsContent = [
        "Unusual whale transaction detected. Volume: 450M. Target: BTC_PAIR.",
        "Central Bank AI updating interest rate forecast. Impact: Global Equities.",
        "Quantum encryption breach attempt repelled. Firewall integrity at 100%.",
        "New asymmetric edge discovered in derivative markets. Routing liquidity.",
        "Sentiment analysis shift: Bearish sentiment rising in semiconductor sector."
      ];

      const newItem: NewsItem = {
        id: Math.random().toString(),
        source: sources[Math.floor(Math.random() * sources.length)],
        category: categories[Math.floor(Math.random() * categories.length)],
        impact: impacts[Math.floor(Math.random() * impacts.length)],
        content: newsContent[Math.floor(Math.random() * newsContent.length)],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      };

      setNews(prev => [newItem, ...prev.slice(0, 4)]);
      addLog('NEWS', `New intelligence received: ${newItem.category}`);
    }, 12000); // New item every 12 seconds
    return () => clearInterval(interval);
  }, []);

  const addLog = useCallback((type: string, message: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour12: false });
    setLogs(prev => [...prev.slice(-15), { id: Math.random().toString(), timestamp, type, message }]);
  }, []);

  const handleModeChange = (newState: AIState) => {
    setState(newState);
    addLog('SCAN', `Switching protocol to: ${newState}`);
    
    if (newState === 'ALERT') {
      setIsScreenShaking(true);
      setTimeout(() => setIsScreenShaking(false), 500);
    }

    // Simulate confidence flux
    setConfidence(prev => Math.min(100, Math.max(0, prev + (Math.random() * 10 - 5))));
  };

  const handleChat = async (e?: React.FormEvent, directMessage?: string) => {
    if (e) e.preventDefault();
    const query = directMessage || chatInput;
    if (!query.trim() || isChatLoading) return;

    setChatInput('');
    setIsChatLoading(true);
    setState('THINKING');
    addLog('SCAN', `Query processed: ${query}`);
    setCoordinatorResponse('');

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });

      if (!response.ok) throw new Error('Failed to connect to AETHER.OS');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let done = false;
        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          const chunkValue = decoder.decode(value);
          const lines = chunkValue.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                done = true;
              } else {
                try {
                  const parsed = JSON.parse(data);
                  if (parsed.text) {
                    setCoordinatorResponse(prev => prev + parsed.text);
                  }
                } catch (e) {
                  // Ignore partial JSON
                }
              }
            }
          }
        }
      }
    } catch (err: any) {
      addLog('ERROR', `System failure: ${err.message}`);
      setCoordinatorResponse('ERROR: COMMUNICATION_LINK_TERMINATED.');
    } finally {
      setIsChatLoading(false);
      setState('IDLE');
    }
  };

  const startMission = () => {
    setTasks(prev => prev.map(t => ({ ...t, status: 'PENDING' })));
    setState('SCANNING');
    
    const sequence = [
      { id: '1', delay: 1000 },
      { id: '2', delay: 3000 },
      { id: '3', delay: 5000 },
    ];

    sequence.forEach(step => {
      setTimeout(() => {
        setTasks(prev => prev.map(t => t.id === step.id ? { ...t, status: 'LOADING' } : t));
        addLog('DNA', `Processing ${step.id}...`);
        
        setTimeout(() => {
          setTasks(prev => prev.map(t => t.id === step.id ? { ...t, status: 'DONE' } : t));
        }, 1500);
      }, step.delay);
    });

    setTimeout(() => {
      setState('IDLE');
      addLog('REPORT', 'Mission cycle complete.');
    }, 7000);
  };

  const simulateAnalysis = () => {
    setState('THINKING');
    setActiveModule('DNA');
    addLog('DNA', 'Analyzing asymmetric edges...');
    
    setTimeout(() => {
      setState('SCANNING');
      setActiveModule('MARKET');
      addLog('SCAN', 'Volatility spike detected in sector 7.');
      
      setTimeout(() => {
        setState('ALERT');
        setActiveModule('RISK');
        addLog('REPORT', 'Risk threshold exceeded. Calculating defensive posture.');
        setConfidence(72);
        
        setTimeout(() => {
          setState('IDLE');
          setActiveModule(null);
          addLog('SCAN', 'Resuming observer mode.');
        }, 3000);
      }, 2000);
    }, 2000);
  };

  return (
    <div className={cn(
      "min-h-screen bg-ai-bg text-[#e0e0e0] font-sans overflow-hidden flex flex-col relative transition-transform duration-100",
      isScreenShaking && "animate-shake"
    )}>
      <TacticalReticle />
      
      <AnimatePresence>
        {isPetWindowOpen && (
          <DraggableWindow 
            title="SURVIVAL_TAMAGOTCHI // CITIZEN_PASSPORT" 
            onClose={() => setIsPetWindowOpen(false)}
            initialPos={{ x: 380, y: 150 }}
            initialSize={{ width: 640, height: 580 }}
          >
            <SurvivalPet 
              onStateUpdate={setPetStats}
              externalAction={pendingPetAction}
              onActionProcessed={() => setPendingPetAction(null)}
            />
          </DraggableWindow>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isGuardianActive && (
          <DraggableWindow
            title="GUARDIAN_PROTOCOL_MISSION_CONTROL"
            onClose={() => setIsGuardianActive(false)}
            initialPos={{ x: 1050, y: 450 }}
            initialSize={{ width: 400, height: 350 }}
          >
            <AIOverseer 
              logs={overseerLogs} 
              isActive={isGuardianActive} 
              onToggle={() => setIsGuardianActive(!isGuardianActive)} 
              currentAction={pendingPetAction}
              priority={guardianPriority}
              onPriorityChange={setGuardianPriority}
              aiLevel={aiLevel}
              learningProgress={learningProgress}
            />
          </DraggableWindow>
        )}
      </AnimatePresence>

      {/* Tactical Viewport Brackets */}
      <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-ai-cyan/40 z-50 pointer-events-none" />
      <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-ai-cyan/40 z-50 pointer-events-none" />
      <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-ai-cyan/40 z-50 pointer-events-none" />
      <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-ai-cyan/40 z-50 pointer-events-none" />

      {/* --- TOP HEADER --- */}
      <header className="flex items-center justify-between border-b border-white/5 px-8 py-3 z-50 frosted-glass mx-4 mt-4 rounded-2xl">
        <div className="flex items-center space-x-4">
          <div className="text-ai-cyan font-mono font-bold tracking-tighter text-xl">AETHER.OS</div>
          <div className="h-4 w-[1px] bg-white/10" />
          <div className="text-[10px] font-mono text-ai-muted uppercase tracking-widest">Active Intelligence Operating System</div>
        </div>

        <div className="flex items-center space-x-8">
          {/* System Health */}
          <div className="flex space-x-3">
            <HealthIndicator label="API" color="bg-ai-cyan" />
            <HealthIndicator label="MEM" color="bg-ai-cyan" />
            <HealthIndicator label="AI" color="bg-ai-cyan" />
            <HealthIndicator label="DATA" color="bg-ai-gold" />
            <HealthIndicator label="SYNC" color="bg-ai-cyan" />
          </div>

          <div className="text-ai-cyan font-mono text-xs px-3 py-1 border border-ai-cyan/30 rounded">
            LOC-01 // UPTIME: 142:12:09
          </div>

          {/* Mode Selectors */}
          <div className="flex bg-black/40 p-1 rounded-lg border border-ai-border">
            {['OBSERVE', 'SCAN', 'ANALYZE', 'DEFENSE'].map((mode) => (
              <button 
                key={mode}
                onClick={() => handleModeChange(mode as any === 'OBSERVE' ? 'IDLE' : mode as any)}
                className={cn(
                  "px-3 py-1.5 text-[10px] font-mono font-bold tracking-widest rounded transition-all",
                  (state === mode || (state === 'IDLE' && mode === 'OBSERVE')) 
                    ? "bg-ai-cyan text-black" 
                    : "text-ai-muted hover:text-slate-300"
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* --- MAIN GRID --- */}
      <main className="flex-1 grid grid-cols-12 gap-0 relative">
        
        {/* Left Column: Data Modules */}
        <section className="col-span-3 border-r border-white/5 bg-transparent p-6 space-y-6 z-10">
          <ModuleCard
            title="Market Reader"
            icon={BarChart3}
            value="$42,891"
            trend="+1.42%"
            status="LIVE"
            side="left"
            className="frosted-glass !bg-transparent border-white/10"
          >
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-[11px] font-mono text-white">
                <span className="text-ai-muted uppercase tracking-widest">Volatility Index</span>
                <span className="text-ai-cyan">1.42% ▲</span>
              </div>
              <MiniGraph data={generateMiniData()} color="#3ecfcf" />
            </div>
          </ModuleCard>

          <div className="space-y-2">
            <div className="text-[10px] font-mono text-ai-muted uppercase tracking-widest">DNA Analysis</div>
            <div className="grid grid-cols-4 gap-2">
              {[81, 19, 45, 32].map((val, i) => (
                <div key={i} className={cn(
                  "h-12 border rounded-xl flex items-center justify-center text-ai-cyan font-mono text-xs transition-colors frosted-glass",
                  val > 90 ? "border-ai-cyan/40 bg-ai-cyan/10 font-bold" : "border-white/5"
                )}>
                  {val}
                </div>
              ))}
            </div>
          </div>

          <ModuleCard
            title="Risk Officer"
            icon={ShieldCheck}
            value="CAUTION"
            trend="STABLE"
            status="SYNCED"
            side="left"
            className="frosted-glass !bg-transparent border-white/10"
            accent="border-ai-gold/30"
          >
             <div className="mt-4 space-y-2">
                <div className="text-xs text-ai-gold font-mono uppercase tracking-tighter">EXPOSURE LIMIT: 45M</div>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '75%' }}
                    className="h-full bg-gradient-to-r from-ai-gold to-ai-red shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                  />
                </div>
                <p className="text-[10px] text-ai-muted font-mono uppercase">Asymmetric Edge Found</p>
             </div>
          </ModuleCard>
        </section>

        {/* Center Section: AI Core & Visualization */}
        <section className="col-span-6 relative bg-ai-bg flex flex-col items-center justify-center overflow-hidden">
          <DataFlow active={state === 'SCANNING' || state === 'THINKING'} />
          
          {/* Visual Decor from theme */}
          <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
            <div className="w-[600px] h-[600px] rounded-full border border-dashed border-ai-cyan" />
            <div className="w-[800px] h-[800px] absolute rounded-full border border-ai-cyan/30" />
            <div className="absolute w-[1024px] h-[768px] border-4 border-ai-border rounded-lg" />
          </div>

          <AICore state={state} />

          {/* Coordinator Says Panel */}
          <div className="absolute inset-x-12 top-1/2 translate-y-32 flex flex-col items-center pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={coordinatorResponse}
              className="w-full max-w-lg bg-black/60 border border-ai-cyan/20 p-4 rounded-lg backdrop-blur-md pointer-events-auto"
            >
              <div className="flex items-center space-x-2 mb-2">
                <CircleDot className="w-3 h-3 text-ai-cyan animate-pulse" />
                <span className="text-[10px] font-mono text-ai-cyan tracking-[0.2em] font-bold uppercase">Coordinator Says</span>
              </div>
              <div className="text-[12px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
                {coordinatorResponse || "PROCESSING..."}
                {isChatLoading && <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity }} className="inline-block w-2 h-4 bg-ai-cyan ml-1 align-middle" />}
              </div>
            </motion.div>
          </div>
          
          {/* Orbital Nodes */}
          <OrbitalNode label="MARKET" angle={orbitAngle} distance={160} isActive={activeModule === 'MARKET'} color="var(--color-ai-cyan)" />
          <OrbitalNode label="RISK" angle={orbitAngle + 72} distance={160} isActive={activeModule === 'RISK'} color="var(--color-ai-gold)" />
          <OrbitalNode label="NEWS" angle={orbitAngle + 144} distance={160} isActive={activeModule === 'NEWS'} color="var(--color-ai-cyan)" />
          <OrbitalNode label="DNA" angle={orbitAngle + 216} distance={160} isActive={activeModule === 'DNA'} color="var(--color-ai-blue)" />
          <OrbitalNode label="REPORT" angle={orbitAngle + 288} distance={160} isActive={activeModule === 'REPORT'} color="var(--color-ai-cyan)" />

          {/* Trigger Interaction */}
          <div className="absolute bottom-8 flex space-x-4">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startMission}
              className="px-6 py-2 bg-ai-cyan text-black text-[10px] font-bold uppercase tracking-widest rounded shadow-[0_0_20px_rgba(62,207,207,0.3)] transition-all"
            >
              Start Mission Cycle
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={simulateAnalysis}
              className="px-6 py-2 bg-ai-surface border border-ai-border text-[#666] text-[10px] font-bold uppercase tracking-widest rounded hover:bg-ai-border transition-all"
            >
              Simulate Risk Event
            </motion.button>
          </div>
        </section>

        {/* Right Column: AI Modules & Logs */}
        <section className="col-span-3 border-l border-white/5 bg-transparent p-6 flex flex-col space-y-6 z-10 overflow-hidden">
          <ModuleCard
            title="Decision Engine"
            icon={Zap}
            value="ACTIVE"
            trend="READY"
            status="READY"
            side="right"
            className="frosted-glass !bg-transparent border-white/10"
          >
            <div className="mt-4 flex flex-col gap-2">
              <div className="bg-ai-cyan/10 px-3 py-2 border border-ai-cyan/30 rounded-xl text-ai-cyan text-[11px] font-mono">
                EXECUTE BUY // BTC_PAIR
              </div>
              <div className="bg-white/5 px-3 py-2 border border-white/5 rounded-xl text-ai-muted text-[11px] font-mono">
                HEDGE REBALANCING // IDLE
              </div>
            </div>
          </ModuleCard>

          <div className="flex-1 opacity-80 scale-95 origin-top">
             <NewsFeed items={news} />
          </div>

          <div className="h-48 flex flex-col bg-transparent border border-white/5 rounded-2xl p-3 frosted-glass">
            <div className="text-[10px] font-mono text-ai-muted uppercase tracking-widest mb-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <LayoutGrid className="w-3 h-3 text-ai-cyan" />
                <span className="text-white">Active Systems</span>
              </div>
              <div className="flex space-x-1">
                <div className="w-1 h-1 rounded-full bg-ai-cyan" />
                <div className="w-1 h-1 rounded-full bg-ai-cyan/40" />
              </div>
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
              {tasks.map(task => (
                <div key={task.id} className="flex items-center justify-between bg-black/40 border border-ai-border/40 p-2 rounded transition-colors hover:border-ai-cyan/30">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-tighter">{task.label}</span>
                  <div className="flex items-center space-x-2">
                    <span className={cn(
                      "text-[9px] font-mono font-bold",
                      task.status === 'DONE' ? "text-ai-cyan" : "text-amber-500"
                    )}>{task.status}</span>
                    {task.status === 'LOADING' && <RefreshCw className="w-2.5 h-2.5 text-ai-cyan animate-spin" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* --- BOTTOM FEED & CHAT --- */}
      <footer className="h-28 bg-transparent border-t border-white/5 px-8 flex flex-col justify-center relative z-50 frosted-glass mx-4 mb-4 rounded-2xl">
        {/* Suggestion Chips */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-[80%] scrollbar-hide px-4 pb-4">
          {['Osiris Status', 'Biometric Scan', 'Guardian Reset', 'Risk Analysis', 'Resource Forecast'].map((s) => (
            <button
              key={s}
              onClick={() => handleChat(undefined, s)}
              className="whitespace-nowrap px-4 py-1.5 bg-black/40 border border-ai-cyan/30 rounded-full text-[10px] font-mono font-bold text-ai-cyan hover:bg-ai-cyan hover:text-black transition-all uppercase tracking-tighter shimmer-bg"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between w-full mt-2">
          <div className="w-1/4 h-16 bg-black/20 rounded-xl border border-white/5 p-3 overflow-hidden font-mono text-[10px] text-ai-cyan/80">
            <div className="opacity-40 uppercase tracking-tighter">[14:42:01] Scanning market volatility elevated...</div>
            <div className="opacity-60 uppercase tracking-tighter">[14:42:03] News interpreter detected earnings event...</div>
            <div className="text-ai-cyan font-bold uppercase tracking-tighter animate-pulse">[14:42:06] Preparing tactical execution summary...</div>
          </div>

          <form onSubmit={handleChat} className="flex-1 mx-8 relative">
             <input 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={isChatLoading}
              type="text" 
              placeholder="TYPE TACTICAL QUERY // ASK AI ABOUT RISK..." 
              className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-sm font-mono text-white focus:outline-none focus:border-ai-cyan shadow-xl placeholder:text-ai-muted"
            />
            <button 
              type="submit"
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-ai-cyan hover:text-white transition-colors"
            >
              <Terminal className="w-5 h-5" />
            </button>
          </form>
          
          <div className="flex gap-3">
          <button 
            onClick={() => {
              const next = !isGuardianActive;
              setIsGuardianActive(next);
              addLog('ADMIN', next ? 'Guardian Protocol manually initialized.' : 'Guardian Protocol deactivated.');
            }}
            className={cn(
              "px-5 py-2 text-[10px] font-bold uppercase tracking-widest rounded shadow-lg transition-all",
              isGuardianActive ? "bg-ai-gold text-black shadow-ai-gold/20" : "bg-ai-surface border border-ai-gold/30 text-ai-gold hover:bg-ai-gold/10"
            )}
          >
            {isGuardianActive ? 'Guardian Active' : 'Guardian Mode'}
          </button>
          <button 
            onClick={() => setIsPetWindowOpen(true)}
            className={cn(
              "px-5 py-2 text-[10px] font-bold uppercase tracking-widest rounded shadow-lg transition-all",
              isPetWindowOpen ? "bg-ai-cyan text-black" : "bg-ai-surface border border-ai-cyan/30 text-ai-cyan hover:bg-ai-cyan/10"
            )}
          >
            Survival Pet
          </button>
          <button className="px-5 py-2 bg-ai-cyan text-black text-[10px] font-bold uppercase tracking-widest rounded shadow-lg shadow-ai-cyan/20">Observe</button>
          <button className="px-5 py-2 bg-ai-border text-ai-muted text-[10px] font-bold uppercase tracking-widest rounded border border-white/5 hover:text-white transition-colors">Analyze</button>
          <button className="px-5 py-2 bg-ai-border text-ai-muted text-[10px] font-bold uppercase tracking-widest rounded border border-white/5 hover:text-white transition-colors">Simulate</button>
          <button className="px-5 py-2 bg-red-900/30 text-red-500 text-[10px] font-bold uppercase tracking-widest rounded border border-red-500/30 hover:bg-red-900/50 transition-all">Defense_61</button>
        </div>
      </div>
    </footer>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function HealthIndicator({ label, color }: any) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[8px] font-mono text-ai-muted">{label}</span>
      <div className={cn("w-8 h-1", color)} />
    </div>
  );
}

function ModuleCard({ title, icon: Icon, value, trend, status, children, className, accent, side }: any) {
  return (
    <motion.div 
      initial={{ x: side === 'left' ? -20 : 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className={cn(
        "bg-ai-module p-5 flex flex-col rounded-md shadow-2xl relative",
        side === 'left' ? "border-l-2 border-ai-cyan" : "border-r-2 border-ai-cyan/40",
        accent && `border-${accent.split('-')[1]}-500`,
        className
      )}
    >
      <div className={cn("flex justify-between items-start mb-4", side === 'right' && "flex-row-reverse text-right")}>
        <h3 className="text-[10px] font-mono text-ai-muted uppercase tracking-widest">{title}</h3>
        <span className="text-[10px] text-ai-cyan font-mono animate-pulse">{status}</span>
      </div>
      
      <div className={cn("flex items-baseline justify-between", side === 'right' && "flex-row-reverse")}>
        <span className="text-xl font-display font-bold text-white tracking-tight">{value}</span>
        <span className={cn("text-[10px] font-mono font-bold", trend.startsWith('+') ? "text-ai-cyan" : "text-ai-gold")}>
          {trend}
        </span>
      </div>
      
      {children}
    </motion.div>
  );
}

function ModuleIndicator({ label, status, color }: any) {
  return (
    <div className="flex items-center justify-between text-[10px] font-mono">
      <span className="text-slate-400 uppercase tracking-tighter">{label}</span>
      <div className="flex items-center space-x-2">
        <span className={cn("font-bold uppercase", color)}>{status}</span>
        <div className={cn("w-1 h-1 rounded-full", color.replace('text-', 'bg-'))} />
      </div>
    </div>
  );
}

