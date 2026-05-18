import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { 
  Apple, Bath, Brain, Dumbbell, Moon, Compass, 
  BriefcaseMedical, RotateCcw, Sprout, Pickaxe, 
  User, Droplets, Zap, Coins, Clock
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

const evolutionStages: Record<number, { title: string; face: string; aura: string }> = {
  1: { title: "SEED", face: "•_•", aura: "shadow-[0_0_20px_rgba(6,182,212,0.4)]" },
  2: { title: "SCOUT", face: "◉_◉", aura: "shadow-[0_0_20px_rgba(34,197,94,0.4)]" },
  3: { title: "HUNTER", face: "▲_▲", aura: "shadow-[0_0_20px_rgba(234,179,8,0.4)]" },
  4: { title: "SENTINEL", face: "◆_◆", aura: "shadow-[0_0_20px_rgba(168,85,247,0.4)]" },
  5: { title: "ASCENDED", face: "✦_✦", aura: "shadow-[0_0_20px_rgba(236,72,153,0.4)]" }
};

const passportSystems = [
  ["Identity Layer", "Passport / Citizen Record"],
  ["Biometric Layer", "Health + mutation scanning"],
  ["AI Officer Layer", "Survival risk analysis"],
  ["Timeline System", "Creature memory + history"],
  ["Travel Stamp System", "Exploration world tracking"],
  ["Reputation System", "Behavior reputation"],
  ["Inventory Layer", "Items + survival resources"],
  ["License System", "Ability unlocks"],
  ["Citizen Rights Layer", "Access permissions"],
  ["AI Memory Layer", "Persistent emotional memory"],
  ["World Event Layer", "Storms / danger / alerts"],
  ["DNA Mutation Layer", "Evolution engine"],
  ["Exploration Layer", "Map discovery"],
  ["Emergency System", "Rescue + sickness mode"],
  ["NFT Identity Layer", "Wallet-linked creature identity"],
  ["Wallet Layer", "Economy + trading"],
  ["Housing System", "Shelter bonuses"],
  ["Companion System", "Relationships + bonding"],
  ["Mission System", "Quest progression"],
  ["Scan Mode", "Deep creature analysis"]
];

const defaultPet = {
  name: "Osiris",
  stage: 1,
  age: 0,
  hunger: 78,
  hygiene: 74,
  smarts: 45,
  active: 52,
  energy: 70,
  happy: 68,
  health: 88,
  sick: false,
  alive: true,
  inventory: { food: 2, medicine: 1, scrap: 50 }, // Scrap used as "Coins"
  log: ["System online.", "Osiris protocol active."],
};

interface Tile {
  type: 'grass' | 'dirt' | 'crop';
  growth: number;
  ripe: boolean;
}

function FarmWorld({ pet, onAction, autopilot }: { pet: typeof defaultPet; onAction: (type: string) => void; autopilot?: boolean }) {
  const [player, setPlayer] = useState({ x: 4, y: 4, dir: 'down' });
  const [grid, setGrid] = useState<Tile[][]>(() => 
    Array(9).fill(null).map(() => 
      Array(9).fill(null).map(() => ({ type: 'grass', growth: 0, ripe: false }))
    )
  );
  const [selectedTool, setSelectedTool] = useState(1); 
  const containerRef = useRef<HTMLDivElement>(null);

  // Growth loop
  useEffect(() => {
    const timer = setInterval(() => {
      setGrid(prev => prev.map(row => row.map(tile => {
        if (tile.type === 'crop' && !tile.ripe) {
          const nextGrowth = tile.growth + 10;
          return { ...tile, growth: nextGrowth, ripe: nextGrowth >= 100 };
        }
        return tile;
      })));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleInteract = useCallback((autoTool?: number) => {
    if (!pet.alive) return;
    const { x, y } = player;
    const tool = autoTool || selectedTool;

    setGrid(prev => {
      const newGrid = [...prev.map(r => [...r])];
      const tile = newGrid[y][x];

      if (tool === 2) { // HOE
        if (tile.type === 'grass') {
          newGrid[y][x] = { ...tile, type: 'dirt' };
          onAction("clean"); 
        }
      } else if (tool === 1) { // SEEDS
        if (tile.type === 'dirt' && pet.inventory.food > 0) {
          newGrid[y][x] = { ...tile, type: 'crop', growth: 0, ripe: false };
          onAction("feed_consume"); 
        }
      } else if (tool === 3) { // WATER
        if (tile.type === 'crop' && !tile.ripe) {
          const nextGrowth = Math.min(100, tile.growth + 30);
          newGrid[y][x] = { ...tile, growth: nextGrowth, ripe: nextGrowth >= 100 };
          onAction("clean"); 
        }
      } else if (tool === 4) { // HARVEST
        if (tile.type === 'crop' && tile.ripe) {
          newGrid[y][x] = { ...tile, type: 'grass', growth: 0, ripe: false };
          onAction("feed_benefit"); 
        }
      }
      return newGrid;
    });
  }, [player, selectedTool, pet, onAction]);

  // Autopilot Logic: Goal-seeking algorithm
  useEffect(() => {
    if (!autopilot || !pet.alive) return;

    const autoTick = setInterval(() => {
      let target: { x: number, y: number, tool: number } | null = null;

      // Scan for goals in priority order
      // 1. Harvest ripe crops
      // 2. Water thirsty crops
      // 3. Plant in empty soil
      // 4. Till grass
      for (let y = 0; y < 9; y++) {
        for (let x = 0; x < 9; x++) {
          const tile = grid[y][x];
          if (tile.type === 'crop' && tile.ripe) {
            target = { x, y, tool: 4 };
            break;
          }
          if (!target && tile.type === 'crop' && !tile.ripe && tile.growth < 50) {
             target = { x, y, tool: 3 };
          }
          if (!target && tile.type === 'dirt' && pet.inventory.food > 0) {
             target = { x, y, tool: 1 };
          }
          if (!target && tile.type === 'grass' && Math.random() < 0.2) {
             target = { x, y, tool: 2 };
          }
        }
        if (target?.tool === 4) break; // Prioritize harvesting
      }

      if (target) {
        if (player.x === target.x && player.y === target.y) {
          handleInteract(target.tool);
        } else {
          // Move towards target
          setPlayer(p => {
             let nx = p.x;
             let ny = p.y;
             if (nx < target!.x) nx++;
             else if (nx > target!.x) nx--;
             else if (ny < target!.y) ny++;
             else if (ny > target!.y) ny--;
             return { x: nx, y: ny, dir: 'down' };
          });
        }
      }
    }, 400);

    return () => clearInterval(autoTick);
  }, [autopilot, grid, player, pet.inventory.food, handleInteract]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      
      let { x, y, dir } = player;
      if (e.key === 'w' || e.key === 'ArrowUp') { y = Math.max(0, y - 1); dir = 'up'; }
      if (e.key === 's' || e.key === 'ArrowDown') { y = Math.min(8, y + 1); dir = 'down'; }
      if (e.key === 'a' || e.key === 'ArrowLeft') { x = Math.max(0, x - 1); dir = 'left'; }
      if (e.key === 'd' || e.key === 'ArrowRight') { x = Math.min(8, x + 1); dir = 'right'; }
      
      if (e.key === ' ' || e.key === 'e' || e.key === 'x') {
        handleInteract();
      }

      if (['1','2','3','4','5'].includes(e.key)) {
        setSelectedTool(parseInt(e.key));
      }

      setPlayer({ x, y, dir });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [player, handleInteract]);

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative h-[480px] bg-[#1a1c1e] overflow-hidden flex flex-col transition-all duration-700",
        !pet.alive && "grayscale contrast-125"
      )}
    >
      {/* Background World */}
      <div className="absolute inset-0 grid grid-cols-9 grid-rows-9 gap-px p-2 bg-black/40">
        {grid.map((row, y) => row.map((tile, x) => (
          <div 
            key={`${x}-${y}`}
            className={cn(
              "w-full h-full transition-colors duration-500 flex items-center justify-center relative",
              tile.type === 'grass' ? "bg-emerald-950/40" : 
              tile.type === 'dirt' ? "bg-amber-950/60" : "bg-black/40"
            )}
          >
            {tile.type === 'crop' && (
              <motion.div 
                animate={{ scale: tile.ripe ? [1, 1.2, 1] : 1 }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                {tile.ripe ? (
                  <div className="w-3 h-3 bg-red-600 rounded-full shadow-[0_0_10px_rgba(220,38,38,0.4)]" />
                ) : (
                  <Sprout className="w-4 h-4 text-emerald-600/60" />
                )}
              </motion.div>
            )}
            
            {/* Cell Highlight / Tactical Reticle */}
            {player.x === x && player.y === y && (
              <div className="absolute inset-0 z-10 pointer-events-none">
                {/* Corner Brackets */}
                <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-ai-cyan" />
                <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-ai-cyan" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-ai-cyan" />
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-ai-cyan" />
                
                {/* Target Dot */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-1 h-1 bg-ai-cyan rounded-full animate-pulse shadow-[0_0_8px_cyan]" />
                </div>

                {/* Scan Text */}
                <div className="absolute -top-3 left-0 text-[6px] font-black tracking-widest text-ai-cyan opacity-40 uppercase">Lock_Coord: {x},{y}</div>
              </div>
            )}
          </div>
        )))}
      </div>

      {/* Character */}
      <motion.div 
        animate={{ 
          x: player.x * (480 / 9) + 4, 
          y: player.y * (480 / 9) + 4 
        }}
        className="absolute w-10 h-10 flex items-center justify-center z-20"
      >
        <div className="relative">
          {/* Neural Aura */}
          {autopilot && (
            <div className="absolute inset-0 scale-[2.5] opacity-20 bg-ai-cyan blur-3xl rounded-full -z-10 animate-pulse" />
          )}

          {/* Main Body - Bolder Survival Look */}
          <div className={cn(
            "w-10 h-10 rounded-xl border-3 border-black flex flex-col items-center justify-center relative overflow-hidden transition-all duration-500",
            pet.alive ? "bg-zinc-900 shadow-[0_0_30px_rgba(34,211,238,0.2)]" : "bg-zinc-800 shadow-none grayscale",
            autopilot && "ring-2 ring-cyan-400 ring-offset-1 ring-offset-black scale-110"
          )}>
            {/* Structural Beams (Aesthetics) */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[size:4px_4px]" />
            <div className="absolute top-0 left-0 right-0 h-1 bg-black/40" />
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/40" />

            {/* Neural Reactor Core */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <motion.div 
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.2, 0.5, 0.2]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className={cn(
                  "w-6 h-6 rounded-full blur-xl",
                  pet.sick ? "bg-red-500" : "bg-ai-cyan"
                )}
              />
              <div className={cn(
                "w-2 h-2 rounded-full border border-white/20 z-20 shadow-[0_0_10px_rgba(255,255,255,0.5)]",
                pet.sick ? "bg-red-400" : "bg-white"
              )} />
            </div>

            {/* High Contrast Eyes */}
            <div className="flex gap-2 mb-1.5 relative z-10">
               <div className={cn(
                 "w-3 h-3 bg-ai-cyan rounded-sm flex items-center justify-center shadow-[0_0_10px_cyan]",
                 !pet.alive && "bg-zinc-700 shadow-none"
               )}>
                 <div className="w-1 h-1 bg-black rounded-full" />
               </div>
               <div className={cn(
                 "w-3 h-3 bg-ai-cyan rounded-sm flex items-center justify-center shadow-[0_0_10px_cyan]",
                 !pet.alive && "bg-zinc-700 shadow-none"
               )}>
                 <div className="w-1 h-1 bg-black rounded-full" />
               </div>
            </div>
            
            {/* Command Display (Mouth) */}
            <div className={cn(
              "w-4 h-1 bg-ai-cyan/60 rounded-full blur-[1px] relative",
              !pet.alive && "bg-transparent border border-white/5"
            )} />

            {/* Scanner Beam (Autopilot Only) */}
            {autopilot && (
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="absolute inset-x-0 h-1 bg-white/60 blur-[1px] z-30"
              />
            )}
          </div>

          {/* External Modules (Stage Based) */}
          {pet.stage >= 2 && (
            <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-4 bg-black rounded-l-full border-l border-white/20" />
          )}
          {pet.stage >= 2 && (
            <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-4 bg-black rounded-r-full border-r border-white/20" />
          )}

          {/* Tool Visualizer */}
          <div className="absolute -top-3 -right-3 bg-black border border-white/20 rounded p-1 shadow-xl z-30">
             {selectedTool === 1 && <Sprout className="w-2.5 h-2.5 text-emerald-400" />}
             {selectedTool === 2 && <Pickaxe className="w-2.5 h-2.5 text-amber-500" />}
             {selectedTool === 3 && <Droplets className="w-2.5 h-2.5 text-blue-400" />}
             {selectedTool === 4 && <Brain className="w-2.5 h-2.5 text-purple-400" />}
          </div>
        </div>
      </motion.div>

      {/* World HUD - Clean Overlay */}
      <div className="absolute bottom-4 right-4 z-30 flex flex-col items-end gap-2">
         <div className="bg-black/80 text-white px-3 py-1 rounded border border-white/10 text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
            <Zap className="w-3 h-3 text-ai-cyan" />
            <div className="w-20 h-1 bg-white/10 rounded-full overflow-hidden">
               <motion.div 
                 animate={{ width: `${pet.energy}%` }}
                 className="h-full bg-ai-cyan"
               />
            </div>
         </div>
      </div>

      {/* Toolbox - Sleeker */}
      <div className="absolute bottom-4 left-4 flex gap-1 z-30">
        {[
          { id: 1, icon: Sprout, color: 'text-emerald-400' },
          { id: 2, icon: Pickaxe, color: 'text-amber-500' },
          { id: 3, icon: Droplets, color: 'text-blue-400' },
          { id: 4, icon: Brain, color: 'text-purple-400' },
          { id: 5, icon: BriefcaseMedical, color: 'text-blue-500' }
        ].map((tool) => (
          <button
            key={tool.id}
            onClick={() => setSelectedTool(tool.id)}
            className={cn(
              "w-9 h-9 rounded transition-all flex items-center justify-center border",
              selectedTool === tool.id 
                ? "bg-white text-black border-white shadow-lg scale-110" 
                : "bg-black/60 text-white/40 border-white/10 hover:border-white/40"
            )}
          >
            <tool.icon className="w-4 h-4" />
          </button>
        ))}
      </div>
    </div>
  );
}

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-end">
        <span className="text-[8px] tracking-[0.15em] font-black uppercase opacity-60">{label}</span>
        <span className="text-[9px] font-bold">{value}%</span>
      </div>
      <div className="h-1.5 bg-black/10 rounded-full overflow-hidden relative border border-black/5">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          className={cn(
            "h-full bg-black transition-all",
            value < 20 && "bg-red-700 animate-pulse"
          )} 
        />
      </div>
    </div>
  );
}

export default function SurvivalPet({ onStateUpdate, externalAction, onActionProcessed }: any) {
  const [pet, setPet] = useState(() => {
    try { 
      const saved = localStorage.getItem("survival-pet-v1");
      return saved ? JSON.parse(saved) : defaultPet; 
    } catch { 
      return defaultPet; 
    }
  });

  const [autopilot, setAutopilot] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(["SYSTEM_READY", "OSIRIS_BIOS_ONLINE"]);

  useEffect(() => {
    onStateUpdate?.(pet);
  }, [pet, onStateUpdate]);

  const updatePet = (fn: (p: typeof defaultPet) => typeof defaultPet) => setPet((p: typeof defaultPet) => {
    const next = fn(p);
    localStorage.setItem("survival-pet-v1", JSON.stringify(next));
    return next;
  });

  const act = (type: string) => updatePet((p) => {
    if (!p.alive && type !== "reset") return p;
    let n = { ...p, inventory: { ...p.inventory } };
    
    switch (type) {
      case "feed_benefit":
        n.inventory.food += 1;
        n.inventory.scrap += 10;
        n.happy = clamp(n.happy + 5);
        n.log = ["Harvest success. Resource cached.", ...n.log].slice(0, 15);
        break;
      case "feed_consume":
        n.inventory.food = Math.max(0, n.inventory.food - 1);
        n.hunger = clamp(n.hunger + 15);
        break;
      case "clean":
        n.hygiene = clamp(n.hygiene + 5);
        n.active = clamp(n.active + 2);
        n.energy = clamp(n.energy - 1);
        break;
      case "heal":
        if (n.inventory.medicine > 0) {
          n.inventory.medicine--;
          n.sick = false;
          n.health = clamp(n.health + 30);
          n.log = ["Medicine administered. Sickness purged.", ...n.log].slice(0, 15);
        }
        break;
      case "reset":
        return defaultPet;
    }
    return n;
  });

  // Background aging - Slowed down for less "survival pressure"
  useEffect(() => {
    const timer = setInterval(() => {
      updatePet(p => {
        if (!p.alive) return p;
        let n = { ...p };
        n.age += 1;
        n.energy = clamp(n.energy - 0.5);
        n.hunger = clamp(n.hunger - 0.2);
        n.hygiene = clamp(n.hygiene - 0.1);
        
        if (n.hygiene < 20 && Math.random() < 0.05) {
          if (!n.sick) {
            n.sick = true;
            n.log = ["Bio-alert: Contamination.", ...n.log].slice(0, 15);
          }
        }
        
        if (n.sick) n.health = clamp(n.health - 1);
        if (n.health <= 0) {
          n.alive = false;
          n.log = ["TERMINAL_FAILURE.", ...n.log].slice(0, 15);
        }

        return n;
      });
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-full w-full bg-[#1a1c1e] p-2 md:p-6 overflow-auto font-mono flex flex-col items-center">
      <Card className="w-full max-w-5xl bg-[#8f9b86] border-4 border-black rounded-[1.5rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        <CardContent className="p-0 space-y-0 text-black flex flex-col h-full">
          {/* OS Header - Refined Status Bar */}
          <div className="bg-black/5 border-b-2 border-black/10 px-6 py-3 flex justify-between items-center text-[10px] font-black tracking-widest">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4].map(i => <div key={i} className={cn("w-0.5 h-3 bg-black", i > 3 && "opacity-20")} />)}
                </div>
                <span>CONN:STABLE</span>
              </div>
              <div className="flex items-center gap-2">
                 <Clock className="w-3 h-3" />
                 <span>SPRING // DAY {Math.floor(pet.age / 10) + 1}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2 text-ai-cyan font-bold bg-black/80 text-white px-2 py-0.5 rounded">
                  <div className={cn("w-1.5 h-1.5 rounded-full", pet.alive ? (pet.sick ? "bg-red-500 animate-pulse" : "bg-cyan-400") : "bg-red-800")} />
                  <span>{pet.alive ? (pet.sick ? "CAUTION" : "NOMINAL") : "OFFLINE"}</span>
               </div>
               <span>17:24</span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Stat Dashboard Block */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 bg-black/5 p-4 rounded-xl border border-black/10">
              <StatBar label="Hunger" value={pet.hunger} />
              <StatBar label="Hygiene" value={pet.hygiene} />
              <StatBar label="Smarts" value={pet.smarts} />
              <StatBar label="Active" value={pet.active} />
              <StatBar label="Energy" value={pet.energy} />
              <StatBar label="Happy" value={pet.happy} />
              <StatBar label="Health" value={pet.health} />
            </div>

            {/* Inventory Quick Access */}
            <div className="grid grid-cols-3 gap-4">
               <div className="bg-black/80 text-white p-3 rounded-lg flex justify-between items-center border border-white/10">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-ai-cyan" />
                    <span className="text-[10px] font-black opacity-60">CREDITS</span>
                  </div>
                  <span className="text-sm font-black">{pet.inventory.scrap}</span>
               </div>
               <div className="bg-black/80 text-white p-3 rounded-lg flex justify-between items-center border border-white/10">
                  <div className="flex items-center gap-2">
                    <Apple className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black opacity-60">FOOD</span>
                  </div>
                  <span className="text-sm font-black">{pet.inventory.food}</span>
               </div>
               <div className="bg-black/80 text-white p-3 rounded-lg flex justify-between items-center border border-white/10">
                  <div className="flex items-center gap-2">
                    <BriefcaseMedical className="w-4 h-4 text-blue-400" />
                    <span className="text-[10px] font-black opacity-60">MEDS</span>
                  </div>
                  <span className="text-sm font-black">{pet.inventory.medicine}</span>
               </div>
            </div>

            {/* Main Visual Display */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-black">
              <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
                <Button 
                  onClick={() => setAutopilot(!autopilot)}
                  className={cn(
                    "h-8 text-[9px] font-black tracking-widest border-2 border-black px-4 transition-all",
                    autopilot ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.5)]" : "bg-black text-white hover:bg-black/80"
                  )}
                >
                  {autopilot ? "NEURAL_AUTOPILOT_ON" : "SYSTEM_MANUAL"}
                </Button>
              </div>
              <FarmWorld pet={pet} onAction={act} autopilot={autopilot} />
            </div>

            {/* Retro Terminal - Embedded look */}
            <div className="grid lg:grid-cols-2 gap-4">
              <div className="h-32 bg-black/95 rounded-xl border-2 border-black flex flex-col p-4 shadow-inner">
                 <div className="flex-1 overflow-auto text-[10px] space-y-1 mb-2 scrollbar-hide">
                   {terminalLogs.concat(pet.log.slice(0, 4)).map((log, i) => (
                     <div key={i} className="flex gap-3">
                       <span className="text-white/20">[{new Date().toLocaleTimeString([], { hour12: false, second: '2-digit' })}]</span>
                       <span className={cn(i < 2 ? "text-ai-cyan font-bold" : "text-[#7f8b75]")}>{log}</span>
                     </div>
                   ))}
                   {autopilot && <div className="text-ai-cyan animate-pulse">» RUNNING_AUTOMATION_SCRIPT...</div>}
                 </div>
                 <div className="flex items-center gap-2 border-t border-white/5 pt-2">
                   <span className="text-ai-cyan font-black animate-pulse">_</span>
                   <div className="text-[9px] text-white/40 uppercase tracking-widest">Awaiting interaction protocol...</div>
                 </div>
              </div>

              {/* Actions Bar - Compact */}
              <div className="bg-black/5 p-4 rounded-xl border border-black/10 grid grid-cols-4 gap-2">
                <Button onClick={() => act("reset")} title="Reset System" className="bg-[#aeb9a5] hover:bg-[#c2ccb8] text-black border border-black font-black text-[10px] h-10 px-0 shadow-[2px_2px_0px_#000]">
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button onClick={() => act("clean")} title="Purge Waste" className="bg-[#aeb9a5] hover:bg-[#c2ccb8] text-black border border-black font-black text-[10px] h-10 px-0 shadow-[2px_2px_0px_#000]">
                  <Bath className="h-4 w-4" />
                </Button>
                <Button onClick={() => act("heal")} title="Administer Meds" className="bg-[#aeb9a5] hover:bg-[#c2ccb8] text-black border border-black font-black text-[10px] h-10 px-0 shadow-[2px_2px_0px_#000]">
                  <BriefcaseMedical className="h-4 w-4" />
                </Button>
                <div className="bg-black text-[#8f9b86] rounded border border-black flex flex-col items-center justify-center font-black text-[8px] uppercase leading-none">
                  <span>AGE</span>
                  <span className="text-[12px]">{pet.age}</span>
                </div>
              </div>
            </div>

            {/* Evolution & Perks Sections */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-black/5 p-4 rounded-xl border border-black/10">
                <div className="font-black mb-4 tracking-[0.2em] uppercase border-b border-black/10 pb-1 flex justify-between">
                  <span>Evolution Path</span>
                  <span className="text-ai-cyan">STAGE {pet.stage}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl border-2 border-black bg-ai-cyan flex items-center justify-center shadow-lg">
                    <span className="text-2xl font-bold">{evolutionStages[pet.stage]?.face}</span>
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="font-bold text-sm uppercase">{evolutionStages[pet.stage]?.title}</div>
                    <p className="text-[10px] opacity-60 leading-tight">Osiris current biological complexity level. Sustaining health unlocks new neural layers.</p>
                  </div>
                </div>
              </div>

              <div className="bg-black/5 p-4 rounded-xl border border-black/10">
                 <div className="font-black mb-4 tracking-[0.2em] uppercase border-b border-black/10 pb-1">System Diagnostic</div>
                 <div className="h-20 overflow-auto scrollbar-hide text-[9px] space-y-1.5 opacity-70">
                    {passportSystems.slice(0, 6).map(([system, status], i) => (
                      <div key={i} className="flex justify-between border-b border-black/5 pb-1">
                        <span className="font-bold">{system}</span>
                        <span className="text-black/50">ACTIVE</span>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Footer Meta */}
      <div className="mt-8 text-[10px] uppercase tracking-[0.4em] opacity-20 font-black text-white">
        Cybernetic Survival OS v2.0.48 // Source: AI_BIOS
      </div>
    </div>
  );
}

