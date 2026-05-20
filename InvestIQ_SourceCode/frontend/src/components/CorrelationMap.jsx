import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, Smartphone, PhoneCall, AlertTriangle, Fingerprint, 
  Activity, ShieldAlert, Cpu, Video, Signal, Globe, Zap, Network, Layers,
  Compass, Navigation, Eye
} from "lucide-react";

export default function CorrelationMap({ results: propResults, compact = false }) {
  // Mock results for when the component is shown in the dashboard or without active data
  const mockResults = {
    timeline: [
      { id: 'm1', source: 'CCTV', x: 20, y: 30, time: '22:00', event: 'Initial Sight' },
      { id: 'm2', source: 'Mobile', x: 50, y: 50, time: '22:15', event: 'Tower Handover' },
      { id: 'm3', source: 'GPS', x: 80, y: 70, time: '22:30', event: 'Speeding Alert' }
    ],
    links: [
      { source: 'm1', target: 'm2' },
      { source: 'm2', target: 'm3' }
    ]
  };

  const results = propResults || mockResults;

  // Defensive check for nodes generation empty state
  if (!results || !results.timeline || results.timeline.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[600px] w-full text-slate-600 bg-[#050505] rounded-2xl border border-dashed border-[#171717]">
        <Compass className="w-16 h-16 mb-4 opacity-10 animate-spin-slow" />
        <p className="text-xs uppercase tracking-widest font-bold opacity-30">Generating Spatial Evidence Map</p>
      </div>
    );
  }

  // Use raw X,Y coordinates from the evidence for spatial mapping
  const nodes = useMemo(() => {
    return results.timeline.map((event, i) => {
      const source = event.source || event.type || 'CCTV';
      const isCctv = source.toLowerCase().includes('cctv');
      const isMobile = source.toLowerCase().includes('mobile') || source.toLowerCase().includes('signal');
      const isGps = source.toLowerCase().includes('gps');
      const isComms = source.toLowerCase().includes('comms') || source.toLowerCase().includes('phone');
      const isHuman = source === 'HUMAN';
      const isAnimal = source === 'ANIMAL';

      let icon = Globe;
      let color = '#f59e0b';

      if (isCctv || isHuman) { icon = Video; color = '#ff003c'; }
      else if (isMobile) { icon = Signal; color = '#3b82f6'; }
      else if (isGps) { icon = Navigation; color = '#10b981'; }
      else if (isComms) { icon = PhoneCall; color = '#f59e0b'; }
      else if (isAnimal) { icon = Fingerprint; color = '#3b82f6'; }

      return {
        id: event.id || `e${i}`,
        label: event.event || event.desc || "Evidence Item",
        source: source.toUpperCase(),
        time: event.time,
        // Map raw coordinates to 10-90% range to keep them within the map bounds
        x: event.x !== undefined ? 10 + (event.x / 1.2) : (20 + (i * 15) % 60), 
        y: event.y !== undefined ? 10 + (event.y / 1.2) : (20 + (i * 25) % 60),
        icon,
        color
      };
    });
  }, [results]); // Dependency on the whole results object, with internal safety check

  const links = results.links || [];

  return (
    <div className={`relative w-full ${compact ? 'h-[300px]' : 'h-[600px]'} flex items-center justify-center overflow-hidden bg-[#0a0a0a] rounded-2xl border border-white/5 shadow-2xl`}>
      
      {/* Stylized Site Plan Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none p-12">
        <div className="w-full h-full border-2 border-white/20 rounded-3xl relative overflow-hidden">
          {/* Internal Walls / Zones */}
          <div className="absolute top-0 left-1/3 w-0.5 h-full bg-white/20" />
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/20" />
          <div className="absolute top-1/4 right-0 w-1/4 h-0.5 bg-white/20" />
          <div className="absolute top-0 left-[66%] w-0.5 h-1/2 bg-white/20" />
          
          <div className="absolute top-4 left-4 text-[10px] font-mono text-white/20">ZONE_A: ENTRY</div>
          <div className="absolute bottom-4 left-4 text-[10px] font-mono text-white/20">ZONE_B: PARKING</div>
          <div className="absolute top-4 right-4 text-[10px] font-mono text-white/20">ZONE_C: CORRIDOR</div>
        </div>
      </div>

      {/* Map Components */}
      <div className="relative w-full h-full z-10">
        
        {/* Dynamic Compass / Grid HUD */}
        <div className="absolute top-6 right-6 flex flex-col items-end gap-2 pointer-events-none opacity-40">
           <div className="flex items-center gap-2 text-[10px] font-mono text-white">
             <Navigation className="w-4 h-4 text-[#ff003c]" /> 40.7128° N, 74.0060° W
           </div>
           <div className="text-[8px] font-mono text-slate-500">REF_ID: CORE_MAP_V2</div>
        </div>

        {/* Connection Path (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#333" />
            </marker>
          </defs>
          
          {/* Sequential Movement Paths (Same source) */}
          {['CCTV', 'Mobile', 'GPS'].map(sourceType => {
            const sourceNodes = nodes.filter(n => n.source === sourceType);
            return sourceNodes.map((node, i) => {
              if (i === 0) return null;
              const prev = sourceNodes[i-1];
              return (
                <motion.line
                  key={`path-${sourceType}-${i}`}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.3 }}
                  x1={`${prev.x}%`} y1={`${prev.y}%`}
                  x2={`${node.x}%`} y2={`${node.y}%`}
                  stroke={node.color}
                  strokeWidth="1.5"
                  strokeDasharray="4,4"
                />
              );
            });
          })}

          {/* Correlation Links (Across sources) */}
          <AnimatePresence>
            {links.map((link, i) => {
              const sNode = nodes.find(n => String(n.id) === String(link.source));
              const tNode = nodes.find(n => String(n.id) === String(link.target));
              if (!sNode || !tNode) return null;

              return (
                <g key={`link-group-${i}`}>
                  <motion.line
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.8 }}
                    transition={{ duration: 1.5, delay: 1 }}
                    x1={`${sNode.x}%`} y1={`${sNode.y}%`}
                    x2={`${tNode.x}%`} y2={`${tNode.y}%`}
                    stroke="#ff003c"
                    strokeWidth="2"
                    className="filter drop-shadow-[0_0_8px_rgba(255,0,60,0.6)]"
                  />
                  {/* Correlation Strength Pulse */}
                  <motion.circle
                    animate={{ r: [2, 6, 2], opacity: [0.8, 0, 0.8] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    cx={`${(sNode.x + tNode.x) / 2}%`}
                    cy={`${(sNode.y + tNode.y) / 2}%`}
                    fill="#ff003c"
                  />
                </g>
              );
            })}
          </AnimatePresence>
        </svg>

        {/* Spatial Markers (Nodes) */}
        {nodes.map((node, i) => (
          <motion.div
            key={`node-${node.id}`}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20, delay: i * 0.1 }}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer"
          >
            {/* Marker Pulse */}
            <div className="absolute inset-0 rounded-full scale-150 opacity-20 group-hover:animate-ping" style={{ backgroundColor: node.color }} />
            
            {/* Main Icon Marker */}
            <div 
              className="w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all group-hover:scale-125 shadow-2xl relative bg-black/80"
              style={{ borderColor: node.color }}
            >
              <node.icon className="w-5 h-5" style={{ color: node.color }} />
              
              {/* Mini Source Tag */}
              <div className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-black border border-white/20">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: node.color }} />
              </div>
            </div>
            
            {/* Advanced Map Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-30">
              <div className="bg-black/95 border border-white/10 p-3 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-md w-48">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-white uppercase tracking-tighter">{node.source} SIGHTING</span>
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: node.color }} />
                </div>
                <p className="text-[11px] font-medium text-slate-300 leading-tight mb-2">{node.label}</p>
                <div className="flex justify-between items-center pt-2 border-t border-white/5">
                   <span className="text-[10px] font-mono text-[#ff003c]">{node.time}</span>
                   <span className="text-[8px] text-slate-500">X:{node.x.toFixed(0)} Y:{node.y.toFixed(0)}</span>
                </div>
              </div>
              {/* Tooltip Arrow */}
              <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-black/95 mx-auto" />
            </div>
          </motion.div>
        ))}

        {!compact && (
          <div className="absolute bottom-6 left-6 p-5 glass-panel rounded-2xl border border-white/5 space-y-3 z-40 bg-black/60 backdrop-blur-xl min-w-[200px]">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
              <Layers className="w-4 h-4 text-[#ff003c]" /> Map Intelligence
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-md bg-[#ff003c] shadow-[0_0_8px_#ff003c]" /> 
                <span className="text-[10px] text-slate-400 font-bold">CCTV OPTICS</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-md bg-[#3b82f6] shadow-[0_0_8px_#3b82f6]" /> 
                <span className="text-[10px] text-slate-400 font-bold">MOBILE SIGNAL</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-md bg-[#10b981] shadow-[0_0_8px_#10b981]" /> 
                <span className="text-[10px] text-slate-400 font-bold">GPS TELEMETRY</span>
              </div>
              <div className="pt-3 mt-3 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-0.5 bg-[#ff003c]" /> 
                  <span className="text-[10px] text-[#ff003c] font-black uppercase italic">Correlation Link</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
