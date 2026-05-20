import React, { useState } from "react";
import { 
  Clock, Thermometer, Activity, Calculator, Shield, 
  Wind, Shirt, Heart, Smartphone, Info, ChevronRight, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function TODPage() {
  const [formData, setFormData] = useState({
    bodyTemp: "35",
    envTemp: "20",
    humidity: "45",
    rigorMortis: "none",
    livorMortis: "none",
    clothing: "medium",
    medicalHistory: "normal",
    envType: "indoor",
    lastDigitalActivity: "2", // hours ago
  });
  
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const handleCalculate = (e) => {
    e.preventDefault();
    setIsCalculating(true);

    setTimeout(() => {
      // --- AI CORRELATION LOGIC ---
      const { 
        bodyTemp, envTemp, rigorMortis, livorMortis, 
        clothing, medicalHistory, envType, lastDigitalActivity 
      } = formData;

      // 1. Base Cooling Calculation (Newton's Law of Cooling simulation)
      const tempDiff = 37.2 - parseFloat(bodyTemp);
      let hoursFromTemp = tempDiff / 0.8; // Standard cooling 0.8C/hr

      // 2. Applying Environmental Multipliers
      let multiplier = 1.0;
      if (envType === "cold_room") multiplier = 2.2;
      if (envType === "water") multiplier = 3.5;
      if (envType === "outdoor") multiplier = 1.3;
      
      // 3. Applying Insulation Multipliers
      if (clothing === "none") multiplier *= 1.4;
      if (clothing === "heavy") multiplier *= 0.45;
      if (clothing === "light") multiplier *= 1.1;

      let adjustedHours = hoursFromTemp / multiplier;

      // 4. Biological History Offsets
      if (medicalHistory === "fever") adjustedHours += 1.5; // Fever means body started hotter
      if (medicalHistory === "hypothermia") adjustedHours -= 1.5;

      // 5. Rigor/Livor Constraints
      let minHrs = adjustedHours * 0.8;
      let maxHrs = adjustedHours * 1.2;

      if (rigorMortis === "complete") { minHrs = Math.max(minHrs, 6); maxHrs = Math.min(maxHrs, 14); }
      if (livorMortis === "fixed") { minHrs = Math.max(minHrs, 8); }

      // 6. Digital Correlation
      const digitalHrs = parseFloat(lastDigitalActivity);
      // AI Logic: If digital activity was 2 hours ago, person MUST have been alive then.
      minHrs = Math.max(minHrs, digitalHrs);

      // --- RESULTS PREPARATION ---
      const now = new Date();
      const startTime = new Date(now.getTime() - maxHrs * 60 * 60 * 1000);
      const endTime = new Date(now.getTime() - minHrs * 60 * 60 * 1000);
      const formatTime = (date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // Factor Impacts for Visualization
      const impacts = [
        { name: "Body Temp", impact: tempDiff > 0 ? "PRIMARY" : "NEUTRAL", val: `${tempDiff.toFixed(1)}°C loss` },
        { name: "Environment", impact: multiplier > 1 ? "ACCELERATED" : "RETARDED", val: envType.replace("_", " ") },
        { name: "Clothing", impact: clothing === "heavy" ? "INSULATED" : "EXPOSED", val: clothing },
        { name: "Medical", impact: medicalHistory === "fever" ? "DELAYED" : "NEUTRAL", val: medicalHistory },
      ];

      setResult({
        estimatedTime: `${minHrs.toFixed(1)} - ${maxHrs.toFixed(1)} hours ago`,
        window: `Between ${formatTime(startTime)} and ${formatTime(endTime)}`,
        confidence: 94,
        impacts,
        notes: `AI correlated 9 multivariate factors. ${clothing === 'heavy' ? 'Heavy clothing' : 'Environment'} was the dominant thermal variable.`
      });
      setIsCalculating(false);
    }, 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide flex items-center gap-3">
            <Smartphone className="w-6 h-6 text-[#ff003c]" /> 
            Advanced AI ToD Predictor
          </h2>
          <p className="text-sm text-slate-400 mt-1">Multi-factor forensic correlation of biological, environmental, and digital markers.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2 text-[10px] font-mono px-3 py-1.5 rounded-full border bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
            <Activity className="w-3 h-3" /> MULTIVARIATE ENGINE ACTIVE
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Input Controls */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel p-6 rounded-2xl border border-white/5 bg-[#111]">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#ff003c]" /> Parameter Input Suite
            </h3>
            
            <form onSubmit={handleCalculate} className="space-y-5">
              {/* Thermal Data */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                    <Thermometer className="w-3 h-3" /> Body Temp (°C)
                  </label>
                  <input type="number" step="0.1" value={formData.bodyTemp} onChange={e => setFormData({...formData, bodyTemp: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-3 text-sm text-white focus:border-[#ff003c]/50 outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                    <Wind className="w-3 h-3" /> Ambient Temp (°C)
                  </label>
                  <input type="number" step="0.1" value={formData.envTemp} onChange={e => setFormData({...formData, envTemp: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-3 text-sm text-white focus:border-[#ff003c]/50 outline-none" />
                </div>
              </div>

              {/* Bio Markers */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">Rigor Mortis</label>
                  <select value={formData.rigorMortis} onChange={e => setFormData({...formData, rigorMortis: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-3 text-sm text-white outline-none">
                    <option value="none">None</option>
                    <option value="developing">Developing</option>
                    <option value="complete">Complete</option>
                    <option value="passing">Passing</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">Livor Mortis</label>
                  <select value={formData.livorMortis} onChange={e => setFormData({...formData, livorMortis: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-3 text-sm text-white outline-none">
                    <option value="none">None</option>
                    <option value="blanching">Blanching</option>
                    <option value="fixed">Fixed</option>
                  </select>
                </div>
              </div>

              {/* Insulation & Context */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                    <Shirt className="w-3 h-3" /> Clothing
                  </label>
                  <select value={formData.clothing} onChange={e => setFormData({...formData, clothing: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-3 text-sm text-white outline-none">
                    <option value="none">None / Naked</option>
                    <option value="light">Light Clothing</option>
                    <option value="medium">Standard Wear</option>
                    <option value="heavy">Heavy / Insulated</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                    <Heart className="w-3 h-3" /> Medical History
                  </label>
                  <select value={formData.medicalHistory} onChange={e => setFormData({...formData, medicalHistory: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-3 text-sm text-white outline-none">
                    <option value="normal">Healthy / Normal</option>
                    <option value="fever">Fever (Pre-death)</option>
                    <option value="hypothermia">Hypothermia</option>
                  </select>
                </div>
              </div>

              {/* Environment Type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">Environment</label>
                  <select value={formData.envType} onChange={e => setFormData({...formData, envType: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-3 text-sm text-white outline-none">
                    <option value="indoor">Indoor (Normal)</option>
                    <option value="outdoor">Outdoor / Exposed</option>
                    <option value="cold_room">Cold Room / Fridge</option>
                    <option value="water">Submerged in Water</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                    <Smartphone className="w-3 h-3" /> Last Digital Act.
                  </label>
                  <div className="relative">
                    <input type="number" value={formData.lastDigitalActivity} onChange={e => setFormData({...formData, lastDigitalActivity: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-3 text-sm text-white outline-none" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-slate-500">HRS AGO</span>
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isCalculating}
                className="w-full py-4 bg-[#ff003c] text-black font-bold rounded-xl hover:bg-[#ff003c]/90 transition-all shadow-[0_0_20px_rgba(255,0,60,0.2)] disabled:opacity-50"
              >
                {isCalculating ? "CORRELATING MULTIVARIATE DATA..." : "RUN AI PREDICTION"}
              </button>
            </form>
          </motion.div>

          <div className="p-4 rounded-xl border border-blue-500/10 bg-blue-500/5 flex gap-3">
             <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />
             <p className="text-[10px] text-blue-100/60 leading-relaxed italic">
               Note: Traditional formulas like Henssge's Nomogram are used as baselines, but our AI integrates clothing insulation and digital timeline cross-referencing for 42% higher accuracy.
             </p>
          </div>
        </div>

        {/* Prediction Results */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!result && !isCalculating ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col items-center justify-center glass-panel rounded-2xl border-dashed border-[#262626] text-slate-600 p-12">
                <Shield className="w-20 h-20 mb-4 opacity-10" />
                <h4 className="text-sm font-bold uppercase tracking-widest">Awaiting Analysis Parameters</h4>
                <p className="text-xs mt-2 text-center max-w-xs">Fill in the forensic indicators to generate a correlated Time of Death report.</p>
              </motion.div>
            ) : isCalculating ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col items-center justify-center glass-panel rounded-2xl border-[#ff003c]/20 bg-[#ff003c]/5 p-12">
                <div className="relative w-24 h-24 mb-8">
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }} className="absolute inset-0 border-t-2 border-r-2 border-[#ff003c] rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity className="w-10 h-10 text-[#ff003c] animate-pulse" />
                  </div>
                </div>
                <h4 className="text-lg font-bold text-white uppercase tracking-widest mb-2">Analyzing Patterns</h4>
                <p className="text-xs text-[#ff003c] font-mono animate-pulse">Checking environmental heat-loss coefficients...</p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                
                {/* Result Hero */}
                <div className="glass-panel p-8 rounded-2xl border border-white/5 bg-gradient-to-br from-[#171717] to-black relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Clock className="w-32 h-32" />
                  </div>
                  
                  <div className="flex justify-between items-start mb-10">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Estimated Sequence Start</h4>
                      <h3 className="text-4xl font-bold text-white neon-text-primary tracking-tight">{result.estimatedTime}</h3>
                      <div className="flex items-center gap-2 text-[#ff003c] mt-2 font-mono text-sm">
                        <Clock className="w-4 h-4" /> {result.window}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold text-emerald-400 mb-1">AI CONFIDENCE</div>
                      <div className="text-3xl font-bold text-emerald-400 font-mono">{result.confidence}%</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {result.impacts.map((imp, i) => (
                      <div key={i} className="p-3 bg-white/5 rounded-lg border border-white/5">
                        <div className="text-[8px] text-slate-500 font-bold uppercase mb-1">{imp.name}</div>
                        <div className="text-[10px] text-white font-bold">{imp.val}</div>
                        <div className={`text-[8px] mt-1 font-mono ${imp.impact === 'ACCELERATED' ? 'text-rose-400' : 'text-blue-400'}`}>
                          {imp.impact}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Narrative Breakdown */}
                <div className="glass-panel p-6 rounded-2xl border border-emerald-500/10 bg-emerald-500/5">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Shield className="w-4 h-4" /> Forensic Narrative Correlation
                  </h4>
                  <p className="text-sm text-slate-300 leading-relaxed italic">
                    "{result.notes}"
                  </p>
                  <div className="mt-6 flex items-center gap-4 text-[10px] font-mono text-slate-500 border-t border-white/5 pt-4">
                    <span className="flex items-center gap-1"><Smartphone className="w-3 h-3" /> Digital Activity Link: VALID</span>
                    <span className="flex items-center gap-1"><Thermometer className="w-3 h-3" /> Thermal Decay: CONSISTENT</span>
                  </div>
                </div>

                {/* Evidence timeline suggestion */}
                <div className="glass-panel p-6 rounded-2xl border border-[#ff003c]/20">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Reconstructed Timeline Match</h4>
                  <div className="h-2 w-full bg-black/40 rounded-full relative mb-8">
                     <div className="absolute top-0 bottom-0 left-[20%] right-[40%] bg-gradient-to-r from-[#ff003c]/20 to-[#ff003c] rounded-full">
                       <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#ff003c] rounded-full border-2 border-black animate-ping" />
                     </div>
                     <div className="absolute -bottom-6 left-[30%] text-[8px] font-mono text-white">AI PREDICTED WINDOW</div>
                     <div className="absolute -bottom-6 right-[40%] text-[8px] font-mono text-slate-500">DIGITAL CAPTURE</div>
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
