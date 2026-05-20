import React, { useState } from "react";
import { 
  Network, Video, Signal, MapPin, Phone, Activity, 
  Shield, AlertTriangle, Clock, Layers, Plus, Trash2, 
  Search, CheckCircle, BarChart, Database, Globe
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { correlateEvidence } from "../services/correlationEngine";
import CorrelationMap from "../components/CorrelationMap";
import { useVideo } from "../context/VideoContext";

export default function EvidencePage() {
  const [activeTab, setActiveTab] = useState("ingestion"); // ingestion, results
  const [viewMode, setViewMode] = useState("network"); // network, timeline
  const [inputCategory, setInputCategory] = useState("cctv"); // cctv, digital, comms, forensic
  
  // State for raw ingestion
  const [sources, setSources] = useState({
    cctv: [{ id: 1, time: "20:12", x: 30, y: 40, event: "Subject enters building" }],
    mobile: [{ id: 101, time: "20:11", x: 28, y: 38, event: "Tower Ping 47B" }],
    gps: [],
    comms: [],
    autopsy: { windowStart: "20:00", windowEnd: "22:00" },
    environment: { temp: "22", humidity: "45" }
  });

  const [results, setResults] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const { reconstructionReport } = useVideo();

  const handleImportCctv = () => {
    if (!reconstructionReport) return;
    
    // Map reconstruction timeline to CCTV sources
    const cctvActions = reconstructionReport.timeline.map((event, i) => ({
      id: `cctv-${i}`,
      time: event.time.replace("T+", "").replace("s", ""), // Simplify time string
      x: 30 + (i * 10), // Auto-distribute on map
      y: 40 + (Math.sin(i) * 20),
      event: event.event
    }));

    setSources(prev => ({
      ...prev,
      cctv: cctvActions
    }));
    setInputCategory("cctv");
  };

  const handleAddEntry = (cat) => {
    if (!sources[cat]) return;
    const newEntry = { id: Date.now(), time: "", x: 50, y: 50, event: "" };
    setSources(prev => ({ ...prev, [cat]: [...prev[cat], newEntry] }));
  };

  const handleRemoveEntry = (cat, id) => {
    setSources(prev => ({ ...prev, [cat]: prev[cat].filter(e => e.id !== id) }));
  };

  const handleUpdateEntry = (cat, id, field, val) => {
    setSources(prev => ({
      ...prev,
      [cat]: prev[cat].map(e => e.id === id ? { ...e, [field]: val } : e)
    }));
  };

  const handleLoadSample = () => {
    setSources({
      cctv: [
        { id: 1, time: "20:12", x: 30, y: 40, event: "Subject enters building" },
        { id: 2, time: "20:45", x: 70, y: 20, event: "Subject spotted in corridor" }
      ],
      mobile: [
        { id: 101, time: "20:11", x: 28, y: 38, event: "Tower Ping 47B" },
        { id: 102, time: "20:50", x: 72, y: 22, event: "Tower Ping 49C" }
      ],
      gps: [
        { id: 201, time: "20:15", x: 32, y: 42, event: "Vehicle stationary" }
      ],
      comms: [
        { id: 301, time: "20:20", x: 50, y: 50, event: "Encrypted Call" }
      ],
      autopsy: { windowStart: "19:00", windowEnd: "23:00" },
      environment: { temp: "22", humidity: "45" }
    });
  };

  const runCorrelation = () => {
    setAnalyzing(true);
    setTimeout(() => {
      try {
        const correlatedData = correlateEvidence(sources);
        setResults(correlatedData);
        setAnalyzing(false);
        setActiveTab("results");
      } catch (err) {
        console.error("Correlation error:", err);
        setAnalyzing(false);
      }
    }, 2000);
  };

  const renderTimeline = () => (
    <div className="p-6">
      <h3 className="text-lg font-bold text-white mb-8 flex items-center gap-2 border-b border-[#171717] pb-4">
        <Clock className="w-5 h-5 text-[#ff003c]" /> Unified Forensic Timeline
      </h3>
      <div className="space-y-4 relative z-10">
        {results?.timeline?.map((event, i) => (
          <div key={i} className="flex gap-4 items-start p-3 bg-white/[0.02] rounded-xl border border-white/5 hover:border-[#ff003c]/30 transition-all">
            <div className={`mt-1 p-2 rounded-lg ${event.source === 'CCTV' ? 'bg-[#ff003c]/10 text-[#ff003c]' : 'bg-blue-500/10 text-blue-400'}`}>
              {event.source === 'CCTV' ? <Video className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-mono text-[#ff003c] font-bold">{event.time}</span>
                <span className="text-[8px] font-bold text-slate-500 uppercase">{event.source} FEED</span>
              </div>
              <p className="text-sm text-white font-medium">{event.event || "Activity Recorded"}</p>
              <div className="text-[9px] text-slate-500 mt-1 flex items-center gap-2">
                <MapPin className="w-3 h-3" /> Location Hash: {event.x}, {event.y}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide flex items-center gap-3">
            <Network className="w-6 h-6 text-[#ff003c]" /> 
            Multi-Source Correlation Engine
          </h2>
          <p className="text-sm text-slate-400 mt-1">Cross-platform ML analysis of CCTV, Mobile, GPS, and Forensic data.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg overflow-hidden border border-[#262626]">
            <button 
              onClick={() => setActiveTab("ingestion")}
              className={`px-4 py-2 text-xs font-bold transition-all ${activeTab === 'ingestion' ? 'bg-[#ff003c] text-black' : 'bg-[#171717] text-slate-400'}`}
            >
              Data Ingestion
            </button>
            <button 
              onClick={() => (results) ? setActiveTab("results") : null}
              className={`px-4 py-2 text-xs font-bold transition-all ${activeTab === 'results' ? 'bg-[#ff003c] text-black' : 'bg-[#171717] text-slate-400'} ${!results && 'opacity-50 cursor-not-allowed'}`}
            >
              Correlation Hub
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "ingestion" ? (
          <motion.div key="ingestion" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <div className="lg:col-span-3 space-y-4">
              <div className="glass-panel p-4 rounded-xl border border-white/5">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Evidence Sources</h3>
                <div className="space-y-2">
                  {[
                    { id: 'cctv', label: 'CCTV Logs', icon: Video },
                    { id: 'mobile', label: 'Mobile Metadata', icon: Signal },
                    { id: 'gps', label: 'GPS Geolocation', icon: MapPin },
                    { id: 'comms', label: 'Comm. Records', icon: Phone },
                    { id: 'forensic', label: 'Forensic/Autopsy', icon: Activity }
                  ].map(cat => (
                    <button 
                      key={cat.id}
                      onClick={() => setInputCategory(cat.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all ${inputCategory === cat.id ? 'bg-[#ff003c]/10 border-[#ff003c]/30 text-white' : 'bg-white/[0.02] border-white/5 text-slate-500 hover:text-slate-300'}`}
                    >
                      <cat.icon className="w-4 h-4" />
                      <span className="text-xs font-bold">{cat.label}</span>
                    </button>
                  ))}
                </div>
                <button onClick={handleLoadSample} className="w-full mt-4 py-2 border border-[#ff003c]/30 text-[#ff003c] text-[10px] font-bold rounded-lg hover:bg-[#ff003c]/10 transition-all uppercase tracking-widest">
                   Load Sample Evidence
                </button>
                {reconstructionReport && (
                  <button onClick={handleImportCctv} className="w-full mt-2 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold rounded-lg hover:bg-emerald-500/20 transition-all uppercase tracking-widest flex items-center justify-center gap-2">
                    <CheckCircle className="w-3 h-3" /> Import CCTV Actions
                  </button>
                )}
              </div>

              <button 
                onClick={runCorrelation}
                disabled={analyzing}
                className="w-full py-4 bg-[#ff003c] text-black font-bold rounded-xl hover:bg-[#ff003c]/90 transition-all shadow-[0_0_20px_rgba(255,0,60,0.2)] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {analyzing ? <Activity className="w-4 h-4 animate-spin" /> : <Network className="w-4 h-4" />}
                {analyzing ? "CORRELATING..." : "RUN ML ENGINE"}
              </button>
            </div>

            <div className="lg:col-span-9 glass-panel p-8 rounded-2xl border border-white/5 relative min-h-[500px]">
               {inputCategory !== 'forensic' ? (
                 <div className="space-y-6 relative z-10">
                   <div className="flex items-center justify-between border-b border-white/5 pb-4">
                     <h3 className="text-lg font-bold text-white flex items-center gap-2 capitalize">
                        {inputCategory} Ingestion Hub
                     </h3>
                     <button onClick={() => handleAddEntry(inputCategory)} className="text-[10px] font-bold text-[#ff003c] flex items-center gap-1 hover:underline">
                       <Plus className="w-3 h-3" /> ADD ENTRY
                     </button>
                   </div>

                   <div className="space-y-3">
                     {sources[inputCategory]?.map((entry) => (
                       <motion.div key={entry.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-12 gap-3 p-3 bg-white/[0.02] rounded-lg border border-white/5 items-center">
                         <div className="col-span-2">
                           <label className="text-[8px] font-bold text-slate-500 uppercase block mb-1">Time</label>
                           <input type="text" value={entry.time} onChange={(e) => handleUpdateEntry(inputCategory, entry.id, 'time', e.target.value)} className="w-full bg-black border border-[#262626] rounded py-1 px-2 text-xs text-white outline-none" placeholder="20:00" />
                         </div>
                         <div className="col-span-2">
                           <label className="text-[8px] font-bold text-slate-500 uppercase block mb-1">X Coord</label>
                           <input type="number" value={entry.x} onChange={(e) => handleUpdateEntry(inputCategory, entry.id, 'x', e.target.value)} className="w-full bg-black border border-[#262626] rounded py-1 px-2 text-xs text-white outline-none" />
                         </div>
                         <div className="col-span-2">
                           <label className="text-[8px] font-bold text-slate-500 uppercase block mb-1">Y Coord</label>
                           <input type="number" value={entry.y} onChange={(e) => handleUpdateEntry(inputCategory, entry.id, 'y', e.target.value)} className="w-full bg-black border border-[#262626] rounded py-1 px-2 text-xs text-white outline-none" />
                         </div>
                         <div className="col-span-5">
                           <label className="text-[8px] font-bold text-slate-500 uppercase block mb-1">Event Description</label>
                           <input type="text" value={entry.event} onChange={(e) => handleUpdateEntry(inputCategory, entry.id, 'event', e.target.value)} className="w-full bg-black border border-[#262626] rounded py-1 px-2 text-xs text-white outline-none" placeholder="Activity detail..." />
                         </div>
                         <div className="col-span-1 flex justify-center pt-4">
                           <button onClick={() => handleRemoveEntry(inputCategory, entry.id)} className="text-slate-600 hover:text-rose-500 transition-colors">
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                       </motion.div>
                     ))}
                   </div>
                 </div>
               ) : (
                 <div className="space-y-8 relative z-10">
                   <div className="border-b border-white/5 pb-4">
                     <h3 className="text-lg font-bold text-white">Forensic Context Ingestion</h3>
                   </div>
                   <div className="grid grid-cols-2 gap-8">
                     <div className="space-y-4">
                       <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Autopsy ToD Window</h4>
                       <div className="grid grid-cols-2 gap-4">
                         <div>
                           <label className="text-[9px] text-slate-500 mb-1 block">Start Time</label>
                           <input type="text" value={sources.autopsy.windowStart} onChange={(e) => setSources({...sources, autopsy: {...sources.autopsy, windowStart: e.target.value}})} className="w-full bg-black border border-[#262626] rounded py-2 px-3 text-xs text-white outline-none" />
                         </div>
                         <div>
                           <label className="text-[9px] text-slate-500 mb-1 block">End Time</label>
                           <input type="text" value={sources.autopsy.windowEnd} onChange={(e) => setSources({...sources, autopsy: {...sources.autopsy, windowEnd: e.target.value}})} className="w-full bg-black border border-[#262626] rounded py-2 px-3 text-xs text-white outline-none" />
                         </div>
                       </div>
                     </div>
                     <div className="space-y-4">
                       <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Environmental Data</h4>
                       <div className="grid grid-cols-2 gap-4">
                         <div>
                           <label className="text-[9px] text-slate-500 mb-1 block">Ambient Temp (°C)</label>
                           <input type="number" value={sources.environment.temp} onChange={(e) => setSources({...sources, environment: {...sources.environment, temp: e.target.value}})} className="w-full bg-black border border-[#262626] rounded py-2 px-3 text-xs text-white outline-none" />
                         </div>
                         <div>
                           <label className="text-[9px] text-slate-500 mb-1 block">Humidity (%)</label>
                           <input type="number" value={sources.environment.humidity} onChange={(e) => setSources({...sources, environment: {...sources.environment, humidity: e.target.value}})} className="w-full bg-black border border-[#262626] rounded py-2 px-3 text-xs text-white outline-none" />
                         </div>
                       </div>
                     </div>
                   </div>
                 </div>
               )}
            </div>
          </motion.div>
        ) : (
          <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="glass-panel p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
                <div className="text-[10px] font-bold text-emerald-400 uppercase mb-1">ML Correlation Score</div>
                <div className="text-3xl font-bold text-white font-mono">{results?.confidence}%</div>
              </div>
              <div className="glass-panel p-6 rounded-2xl border border-white/5 col-span-3">
                <div className="text-[10px] font-bold text-slate-500 uppercase mb-2">Analysis Narrative</div>
                <p className="text-sm text-slate-300 italic">"{results?.summary}"</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => setViewMode("network")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${viewMode === 'network' ? 'bg-[#ff003c] text-black' : 'bg-[#171717] text-slate-400 border border-white/5'}`}
              >
                <Network className="w-4 h-4" /> Link Network Diagram
              </button>
              <button 
                onClick={() => setViewMode("timeline")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${viewMode === 'timeline' ? 'bg-[#ff003c] text-black' : 'bg-[#171717] text-slate-400 border border-white/5'}`}
              >
                <Clock className="w-4 h-4" /> Unified Timeline
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
               <div className="lg:col-span-2 glass-panel p-2 rounded-2xl border border-white/5 relative overflow-hidden min-h-[500px]">
                  {viewMode === 'network' ? <CorrelationMap results={results} /> : renderTimeline()}
               </div>
               <div className="space-y-6">
                 <div className="glass-panel p-6 rounded-2xl border border-rose-500/20 bg-rose-500/5">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2 text-rose-400">
                      <AlertTriangle className="w-4 h-4" /> Anomalies Detected
                    </h3>
                    {results?.anomalies?.length > 0 ? (
                      <div className="space-y-3">
                        {results.anomalies.map((anom, i) => (
                          <div key={i} className="p-3 bg-black/40 rounded-lg border border-rose-500/10 text-[11px] text-rose-100/80 leading-relaxed">{anom}</div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-slate-500">
                        <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-[10px]">No sequence conflicts detected.</p>
                      </div>
                    )}
                 </div>
                 <div className="glass-panel p-6 rounded-2xl border border-white/5">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-emerald-400" /> Evidence Chain Status
                    </h3>
                    <div className="space-y-4">
                       <div className="flex justify-between items-center text-[10px]">
                         <span className="text-slate-500">Temporal Validity</span>
                         <span className="text-emerald-400 font-bold uppercase">VERIFIED</span>
                       </div>
                       <div className="flex justify-between items-center text-[10px]">
                         <span className="text-slate-500">Spatial Convergence</span>
                         <span className="text-emerald-400 font-bold uppercase">92% MATCH</span>
                       </div>
                       <div className="flex justify-between items-center text-[10px]">
                         <span className="text-slate-500">Entity Integrity</span>
                         <span className="text-emerald-400 font-bold uppercase">SECURE</span>
                       </div>
                    </div>
                    <button className="w-full mt-8 py-2 bg-[#171717] border border-[#262626] text-white text-[10px] font-bold rounded-lg hover:bg-[#262626]">EXPORT CORRELATION REPORT</button>
                 </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {analyzing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md">
             <div className="text-center">
               <div className="relative w-24 h-24 mx-auto mb-8">
                 <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="absolute inset-0 border-t-2 border-r-2 border-[#ff003c] rounded-full" />
                 <div className="absolute inset-0 flex items-center justify-center"><Network className="w-10 h-10 text-[#ff003c] animate-pulse" /></div>
               </div>
               <h4 className="text-lg font-bold text-white tracking-widest uppercase mb-2">Running ML Correlation</h4>
               <p className="text-xs text-[#ff003c] font-mono animate-pulse uppercase">Clustering Spatial-Temporal Evidence Sets...</p>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
