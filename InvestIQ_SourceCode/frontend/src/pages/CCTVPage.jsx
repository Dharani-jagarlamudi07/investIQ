import React, { useState, useRef } from "react";
import { 
  Video, Upload, AlertCircle, Clock, CheckCircle, AlertTriangle, 
  Car, User, Search, ShieldAlert, Map, FileText, Activity, Layers, Crosshair, 
  Navigation, Eye, EyeOff, Signal, MapPin, Phone, Zap, PawPrint
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { generateCctvAnalysis } from "../services/mockCctvData";
import { useVideo } from "../context/VideoContext";
import { Trash2, Download } from "lucide-react";
import jsPDF from "jspdf";
import "jspdf-autotable";

// --- Sub-component: Advanced Evidence Map ---
const EvidenceMap = ({ results }) => {
  const [activeLayers, setActiveLayers] = useState({
    cctv: true,
    mobile: true,
    gps: true,
    comms: true
  });

  if (!results || !results.timeline) return null;

  const toggleLayer = (layer) => {
    setActiveLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  // Helper to get marker color
  const getMarkerColor = (type) => {
    switch(type) {
      case 'cctv': return '#ff003c';
      case 'mobile': return '#3b82f6';
      case 'gps': return '#10b981';
      case 'comms': return '#f59e0b';
      default: return '#ff003c';
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-white/5 relative h-[600px] overflow-hidden bg-[#0a0a0a] shadow-2xl">
      {/* Map Header */}
      <div className="flex items-center justify-between mb-6 border-b border-[#171717] pb-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Navigation className="w-5 h-5 text-[#ff003c]" /> Spatial Evidence Correlation
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">Multi-Source Intelligence Hub</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-bold text-[#ff003c] uppercase mb-1">Inference Accuracy</div>
          <div className="text-2xl font-bold text-white font-mono">{results.correlationConfidence}%</div>
        </div>
      </div>

      <div className="relative w-full h-[460px] bg-[#050505] rounded-xl border border-[#171717] overflow-hidden">
        {/* Stylized Site Plan Background */}
        <div className="absolute inset-0 opacity-10 pointer-events-none p-12">
          <div className="w-full h-full border-2 border-white/20 rounded-3xl relative">
            <div className="absolute top-0 left-1/3 w-0.5 h-full bg-white/20" />
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/20" />
            <div className="absolute top-1/4 right-0 w-1/4 h-0.5 bg-white/20" />
            <div className="absolute top-4 left-4 text-[8px] font-mono text-white/40">ZONE_A: PERIMETER</div>
            <div className="absolute bottom-4 right-4 text-[8px] font-mono text-white/40">ZONE_B: SECURE_STORAGE</div>
          </div>
        </div>

        {/* Dynamic HUD Overlays */}
        <div className="absolute top-4 right-4 flex flex-col items-end gap-2 pointer-events-none z-30 opacity-50">
           <div className="flex items-center gap-2 text-[8px] font-mono text-white">
             <Crosshair className="w-3 h-3 text-[#ff003c]" /> COORDS: 40.7°N | 74.0°W
           </div>
           <div className="text-[7px] font-mono text-slate-500">SYSTEM_ID: MAP_v5.2</div>
        </div>

        {/* SVG Path Layer */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          {/* Correlation Links (Glow Lines) */}
          {results.timeline.map((p1, i) => {
            return results.timeline.slice(i + 1).map((p2, j) => {
              // Logic to draw correlation link (e.g. within 5 mins or near location)
              const isRelated = p1.type !== p2.type && (p1.risk === 'CRITICAL' || p2.risk === 'CRITICAL' || Math.abs(p1.x - p2.x) < 20);
              if (!isRelated || !activeLayers[p1.type] || !activeLayers[p2.type]) return null;

              return (
                <motion.line
                  key={`link-${i}-${j}`}
                  x1={`${p1.x}%`} y1={`${p1.y}%`}
                  x2={`${p2.x}%`} y2={`${p2.y}%`}
                  stroke="white"
                  strokeWidth="0.5"
                  strokeDasharray="2,2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.15 }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                />
              );
            });
          })}

          {['cctv', 'mobile', 'gps'].map(type => {
            if (!activeLayers[type]) return null;
            const points = results.timeline.filter(p => p.type === type);
            if (points.length < 2) return null;
            
            return (
              <motion.path
                key={`path-${type}`}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.3 }}
                transition={{ duration: 2 }}
                d={`M ${points.map(p => `${p.x}%,${p.y}%`).join(' L ')}`}
                fill="none"
                stroke={getMarkerColor(type)}
                strokeWidth="1.5"
                strokeDasharray="4,4"
              />
            );
          })}
        </svg>

        {/* Evidence Markers */}
        {results.timeline.map((point, i) => {
          if (!activeLayers[point.type] && point.type !== 'gap') return null;
          const color = getMarkerColor(point.type);
          
          return (
            <motion.div
              key={`marker-${i}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 cursor-pointer"
            >
              {/* Pulse Effect for High Risk */}
              {point.risk === 'CRITICAL' && (
                <div className="absolute inset-0 w-8 h-8 -translate-x-[6px] -translate-y-[6px] bg-rose-500/20 rounded-full animate-ping" />
              )}
              
              <div 
                className={`w-5 h-5 rounded-full border-2 border-black flex items-center justify-center transition-all group-hover:scale-125 shadow-xl bg-black/80`}
                style={{ borderColor: color }}
              >
                {point.type === 'mobile' ? <Signal className="w-2.5 h-2.5" style={{ color }} /> :
                 point.type === 'gps' ? <MapPin className="w-2.5 h-2.5" style={{ color }} /> :
                 point.type === 'comms' ? <Phone className="w-2.5 h-2.5" style={{ color }} /> :
                 <Video className="w-2.5 h-2.5" style={{ color }} />}
              </div>

              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-40 min-w-[200px]">
                <div className="bg-black/95 border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-md">
                   <div className="flex justify-between items-start mb-2">
                     <span className="text-[9px] font-bold text-white uppercase tracking-tighter">{point.type} EVENT</span>
                     <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: color }} />
                   </div>
                   <p className="text-[11px] font-bold text-white mb-1 leading-tight">{point.location}</p>
                   <p className="text-[10px] text-slate-400 mb-2 leading-relaxed">{point.event}</p>
                   <div className="flex justify-between items-center pt-2 border-t border-white/5">
                      <span className="text-[9px] font-mono text-[#ff003c]">{point.time}</span>
                      <span className={`text-[8px] font-mono font-bold px-1.5 rounded bg-black border ${point.risk === 'CRITICAL' ? 'text-rose-400 border-rose-500/30' : 'text-slate-500 border-white/5'}`}>{point.risk} RISK</span>
                   </div>
                </div>
                <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-black/95 mx-auto" />
              </div>
            </motion.div>
          );
        })}

        {/* Legend Overlay */}
        <div className="absolute bottom-4 left-4 p-3 bg-black/80 backdrop-blur-lg rounded-xl border border-white/5 space-y-2 z-30 min-w-[140px]">
           {[
             { id: 'cctv', label: 'CCTV SIGHTING', color: '#ff003c' },
             { id: 'mobile', label: 'TOWER PING', color: '#3b82f6' },
             { id: 'gps', label: 'GPS TRACK', color: '#10b981' },
             { id: 'comms', label: 'PHONE LOG', color: '#f59e0b' }
           ].map(item => (
             <button 
               key={item.id}
               onClick={() => toggleLayer(item.id)}
               className={`flex items-center gap-2 w-full transition-all ${activeLayers[item.id] ? 'opacity-100' : 'opacity-30 grayscale'}`}
             >
               <div className="w-2 h-2 rounded-full shadow-[0_0_5px_rgba(255,255,255,0.3)]" style={{ backgroundColor: item.color }} />
               <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{item.label}</span>
               <div className="flex-1" />
               {activeLayers[item.id] ? <Eye className="w-2.5 h-2.5 text-slate-500" /> : <EyeOff className="w-2.5 h-2.5 text-slate-700" />}
             </button>
           ))}
        </div>
      </div>

      {/* Accuracy Bar */}
      <div className="mt-4 p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10 flex items-center gap-3">
        <ShieldAlert className="w-4 h-4 text-emerald-400" />
        <p className="text-[9px] text-slate-400 leading-relaxed italic">
          Multi-source correlation engine v6.2: High-fidelity spatial matching complete. Temporal variance synchronized within <span className="text-white">0.02s</span> threshold.
        </p>
      </div>
    </div>
  );
};

export default function CCTVPage() {
  const [inputType, setInputType] = useState("logs"); // logs, media
  const [inputText, setInputText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const fileInputRef = useRef(null);
  const { globalVideoUrl, updateGlobalVideo, clearGlobalData, updateCctvReport } = useVideo();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("video/")) {
      const url = URL.createObjectURL(file);
      updateGlobalVideo(url, file.name);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setResults(null);
    try {
      const data = await generateCctvAnalysis(inputText);
      setResults(data);
      updateCctvReport(data);
    } catch (err) {
      console.error(err);
    }
    setAnalyzing(false);
  };

  const handleExportPDF = () => {
    if (!results) return;

    const doc = new jsPDF();
    const timestamp = new Date().toLocaleString();

    // 1. Header
    doc.setFillColor(255, 0, 60); // InvestIQ Red
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("InvestIQ FORENSIC REPORT", 15, 20);
    doc.setFontSize(10);
    doc.text(`Generated: ${timestamp}`, 15, 30);
    doc.text(`Subject ID: ${results.subject.id}`, 150, 30);

    // 2. Subject Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text("Subject Identification", 15, 55);
    doc.setFontSize(10);
    doc.text(`Name: ${results.subject.name}`, 15, 65);
    doc.text(`Type: ${results.subject.type || 'HUMAN'}`, 15, 72);
    doc.text(`Confidence: ${results.subject.confidence}%`, 15, 79);
    
    const descLines = doc.splitTextToSize(`Description: ${results.subject.description}`, 180);
    doc.text(descLines, 15, 86);

    // 3. Vehicle Section (if applicable)
    let nextY = 86 + (descLines.length * 5) + 10;
    if (results.vehicle.detected) {
      doc.setFontSize(14);
      doc.text("Vehicle Identification", 15, nextY);
      doc.setFontSize(10);
      doc.text(`Type/Color: ${results.vehicle.color} ${results.vehicle.type}`, 15, nextY + 10);
      doc.text(`License Plate: ${results.vehicle.licensePlate}`, 15, nextY + 17);
      doc.text(`Direction: ${results.vehicle.direction}`, 15, nextY + 24);
      nextY += 35;
    }

    // 4. Timeline Table
    doc.setFontSize(14);
    doc.text("Evidence Timeline (Sequential)", 15, nextY);
    
    const tableData = results.timeline.map(row => [
      row.time,
      row.location,
      row.event,
      row.risk
    ]);

    doc.autoTable({
      startY: nextY + 5,
      head: [['Time', 'Location', 'Event / Activity', 'Risk Level']],
      body: tableData,
      headStyles: { fillStyle: [255, 0, 60] },
      theme: 'grid'
    });

    // 5. Investigative Leads
    const finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.text("Investigative Leads", 15, finalY);
    doc.setFontSize(10);
    results.investigativeLeads.forEach((lead, i) => {
      doc.text(`${i + 1}. ${lead}`, 15, finalY + 10 + (i * 7));
    });

    // 6. Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("CONFIDENTIAL FORENSIC DOCUMENT - InvestIQ Digital Intelligence System", 105, 285, null, null, "center");

    doc.save(`InvestIQ_Report_${results.subject.id}.pdf`);
  };

  const handleLoadSample = () => {
    setInputText("[23:10:15] Cam 02 - Dark Sedan enters perimeter.\n[23:11:05] Tower 47B - Mobile ping detected.\n[23:15:42] Cam 04 - Unknown male exits vehicle.\n[23:20:12] Comms - Encrypted call initiated.\n[23:42:10] Cam 12 - Male spotted in stairwell.\n[23:57:30] Cam 02 - Sedan leaves perimeter.");
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case "CRITICAL": return "text-rose-500 bg-rose-500/10 border-rose-500/30";
      case "HIGH": return "text-amber-500 bg-amber-500/10 border-amber-500/30";
      case "MEDIUM": return "text-blue-400 bg-blue-500/10 border-blue-500/30";
      case "LOW": return "text-slate-400 bg-slate-500/10 border-slate-500/30";
      default: return "text-slate-400 bg-slate-800 border-slate-700";
    }
  };

  const getTimelineIcon = (iconStr) => {
    switch(iconStr) {
      case "car": return <Car className="w-4 h-4" />;
      case "user": return <User className="w-4 h-4" />;
      case "alert": return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case "clock": return <Clock className="w-4 h-4 text-rose-400" />;
      case "signal": return <Signal className="w-4 h-4 text-blue-400" />;
      case "map-pin": return <MapPin className="w-4 h-4 text-emerald-400" />;
      case "phone": return <Phone className="w-4 h-4 text-amber-400" />;
      case "paw": return <PawPrint className="w-4 h-4 text-blue-400" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide flex items-center gap-3">
            <Video className="w-6 h-6 text-[#ff003c]" /> 
            Forensic Vision & Logs Engine
          </h2>
          <p className="text-sm text-slate-400 mt-1">Multi-modal AI correlation of CCTV, Mobile Metadata, GPS, and Comms Logs.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2 text-[10px] font-mono px-3 py-1.5 rounded-full border bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
            <Activity className="w-3 h-3" /> NEURAL CORRELATOR ONLINE
          </span>
        </div>
      </div>

      {/* Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="glass-panel p-5 rounded-xl border border-white/5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#ff003c]" /> Data Ingestion
            </h3>
            
            <div className="flex rounded-lg overflow-hidden border border-[#262626] mb-4">
              <button 
                onClick={() => setInputType("logs")}
                className={`flex-1 py-2 text-xs font-bold transition-all ${inputType === "logs" ? "bg-[#ff003c]/20 text-[#ff003c]" : "bg-[#171717] text-slate-400 hover:bg-[#262626]"}`}
              >
                Text / Logs
              </button>
              <button 
                onClick={() => setInputType("media")}
                className={`flex-1 py-2 text-xs font-bold transition-all ${inputType === "media" ? "bg-[#ff003c]/20 text-[#ff003c]" : "bg-[#171717] text-slate-400 hover:bg-[#262626]"}`}
              >
                Media Files
              </button>
            </div>

            {inputType === "logs" ? (
              <div className="space-y-3">
                <textarea 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste observation logs, timestamps, or CSV data here..."
                  className="w-full h-40 bg-[#0a0a0a] border border-[#262626] rounded-lg p-3 text-sm text-slate-300 font-mono resize-none focus:border-[#ff003c]/50 focus:ring-1 focus:ring-[#ff003c]/50 outline-none transition-all"
                />
                <button onClick={handleLoadSample} className="text-xs text-[#ff003c] hover:underline flex items-center gap-1 font-mono">
                  <FileText className="w-3 h-3" /> Load Sample Logs
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {globalVideoUrl ? (
                  <div className="relative group">
                    <div className="aspect-video bg-black rounded-lg overflow-hidden border border-[#ff003c]/30 shadow-[0_0_15px_rgba(255,0,60,0.1)]">
                      <video src={globalVideoUrl} className="w-full h-full object-cover" muted />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={clearGlobalData}
                          className="p-2 bg-rose-600 rounded-full text-white hover:bg-rose-700 transition-all shadow-xl"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                       <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                         <CheckCircle className="w-3 h-3" /> MEDIA_READY
                       </span>
                       <button onClick={() => fileInputRef.current?.click()} className="text-[10px] text-slate-500 hover:text-white uppercase font-bold tracking-tighter">
                         Replace
                       </button>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-[#262626] rounded-lg p-8 flex flex-col items-center justify-center text-center hover:border-[#ff003c]/50 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="w-8 h-8 text-slate-500 mb-3" />
                    <p className="text-sm text-slate-300 font-bold mb-1">Upload Media</p>
                    <p className="text-xs text-slate-500">Drag & drop video frames or log files</p>
                  </div>
                )}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*,.txt,.csv" />
              </div>
            )}

            <button 
              onClick={handleAnalyze}
              disabled={analyzing || (inputType === "logs" && !inputText.trim())}
              className="w-full mt-4 py-3 bg-[#ff003c] text-black font-bold rounded-lg hover:bg-[#ff003c]/80 transition-all disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {analyzing ? <Activity className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              {analyzing ? "Correlating Multi-Source Evidence..." : "Run AI Correlation"}
            </button>
          </div>
        </div>

        {/* Dynamic Analysis Display */}
        <div className="lg:col-span-2 relative min-h-[400px]">
          {!results && !analyzing && (
            <div className="absolute inset-0 glass-panel rounded-xl flex flex-col items-center justify-center text-slate-500 border border-dashed border-[#262626]">
               <ShieldAlert className="w-16 h-16 mb-4 opacity-20" />
               <p className="text-sm font-medium">Awaiting Data Ingestion</p>
               <p className="text-xs mt-2 max-w-md text-center opacity-60">Upload files or paste logs to begin cross-camera correlation, mobile metadata matching, and GPS tracking.</p>
            </div>
          )}

          {analyzing && (
            <div className="absolute inset-0 glass-panel rounded-xl flex flex-col items-center justify-center border border-[#ff003c]/20">
               <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                  <Activity className="w-12 h-12 text-[#ff003c] mb-4" />
               </motion.div>
               <p className="text-sm font-bold text-white tracking-widest uppercase mb-2">Analyzing Evidence Clusters</p>
               <p className="text-xs text-[#ff003c] font-mono">Running Spatial & Temporal Correlation...</p>
               <div className="w-48 h-1 bg-[#171717] rounded-full overflow-hidden mt-4">
                 <motion.div className="h-full bg-[#ff003c]" animate={{ width: ["0%", "100%"] }} transition={{ duration: 2.5, ease: "easeInOut" }} />
               </div>
            </div>
          )}

          {/* Results Dashboard */}
          {results && !analyzing && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              
              {/* Top Row: Subject & Vehicle IDs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Subject Box */}
                <div className={`glass-panel p-5 rounded-xl border ${results.subject.type === 'ANIMAL' ? 'border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent' : 'border-[#ff003c]/20 bg-gradient-to-br from-[#ff003c]/5 to-transparent'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      {results.subject.type === 'ANIMAL' ? <PawPrint className="w-4 h-4 text-blue-400" /> : <User className="w-4 h-4 text-[#ff003c]" />}
                      {results.subject.type === 'ANIMAL' ? "Animal Identification" : "Subject Profile"}
                    </h4>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${results.subject.type === 'ANIMAL' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'}`}>
                      {results.subject.confidence}% MATCH
                    </span>
                  </div>
                  <p className="text-lg font-bold text-white mb-1">{results.subject.name}</p>
                  <p className="text-xs text-slate-400 mb-3 leading-relaxed">{results.subject.description}</p>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                    <Crosshair className="w-3 h-3" /> Tracked across: {results.subject.matchedAcross.join(", ")}
                  </div>
                </div>

                {/* Vehicle Box */}
                {results.vehicle.detected ? (
                  <div className="glass-panel p-5 rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Car className="w-4 h-4 text-blue-400" /> Vehicle Identification
                      </h4>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs text-slate-500">Type/Color</span>
                        <span className="text-xs text-white font-medium">{results.vehicle.color} {results.vehicle.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-slate-500">License Plate</span>
                        <span className="text-xs font-mono text-amber-400 bg-amber-400/10 px-1 rounded">{results.vehicle.licensePlate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-slate-500">Duration</span>
                        <span className="text-xs text-white">{results.vehicle.duration}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                   <div className="glass-panel p-5 rounded-xl border border-white/5 flex items-center justify-center text-slate-600 bg-black/20 italic text-xs">
                      No vehicle detected in this sequence.
                   </div>
                )}
              </div>

              {/* Middle Row: Anomalies & Alibi */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="glass-panel p-5 rounded-xl border border-amber-500/20">
                    <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400" /> Suspicious Behaviors
                    </h4>
                    <ul className="space-y-2">
                      {results.anomalies.map((anom, i) => (
                        <li key={i} className="text-xs text-slate-300 flex gap-2 items-start">
                          <div className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                          {anom}
                        </li>
                      ))}
                    </ul>
                 </div>
                 <div className="glass-panel p-5 rounded-xl border border-rose-500/20">
                    <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-rose-400" /> Alibi Verification
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold">Claimed Statement</span>
                        <p className="text-xs text-slate-300 italic">"{results.alibiVerification.claimed}"</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-rose-400 uppercase font-bold">Actual Evidence</span>
                        <p className="text-xs text-white">{results.alibiVerification.actual}</p>
                      </div>
                      <div className="text-[10px] font-mono text-center py-1 bg-rose-500/20 text-rose-400 rounded border border-rose-500/30">
                        {results.alibiVerification.status.replace("_", " ")}
                      </div>
                    </div>
                 </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Full Width Map and Leads (Shown only if results exist) */}
      {results && !analyzing && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
               <EvidenceMap results={results} />
            </div>

            {/* Investigative Leads */}
            <div className="glass-panel p-6 rounded-xl border border-emerald-500/20 h-fit bg-gradient-to-b from-emerald-500/5 to-transparent">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 border-b border-[#171717] pb-3">
                <CheckCircle className="w-5 h-5 text-emerald-400" /> Investigative Leads
              </h3>
              <p className="text-xs text-slate-400 mb-4">Actionable next steps generated from analysis:</p>
              <div className="space-y-3">
                {results.investigativeLeads.map((lead, i) => (
                  <div key={i} className="flex gap-3 items-start bg-black/40 p-3 rounded-lg border border-emerald-500/10">
                    <div className="mt-0.5 flex-shrink-0 w-5 h-5 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold border border-emerald-500/30">
                      {i + 1}
                    </div>
                    <p className="text-xs text-emerald-100/80 leading-relaxed">{lead}</p>
                  </div>
                ))}
              </div>
              
              <button 
                onClick={handleExportPDF}
                className="w-full mt-6 py-2 bg-[#ff003c] text-black text-xs font-bold rounded-lg hover:bg-[#ff003c]/80 transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" /> Export Full Report (PDF)
              </button>
            </div>
          </div>

        </motion.div>
      )}

    </div>
  );
}
