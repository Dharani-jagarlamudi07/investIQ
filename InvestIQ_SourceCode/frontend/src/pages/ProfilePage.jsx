import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, Shield, Award, Edit3, Save, BadgeCheck, 
  MapPin, Briefcase, Fingerprint, Star, Clock, Download
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DEFAULT_PROFILE = {
  name: "Agent 47",
  rank: "Lead Forensic Investigator",
  badge: "IQ-4721",
  division: "Alpha Forensics Unit",
  email: "agent47@investiq.gov",
  specialization: "Digital Forensics & Biometrics",
  location: "Northern Division Headquarters",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
  casesResolved: 124,
  experience: "12 Years",
  clearance: "Level 5 (Top Secret)"
};

export default function ProfilePage() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check Local Storage first
    const local = localStorage.getItem("investiq_profile");
    if (local) {
      const parsed = JSON.parse(local);
      setProfile(parsed);
      setFormData(parsed);
    }

    // 2. Fetch from Backend
    fetch(`${API_URL}/api/user/profile`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.name) {
          setProfile(data);
          setFormData(data);
        }
      })
      .catch((err) => console.error("Profile fetch failed:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    const updated = { ...formData };
    setProfile(updated);
    localStorage.setItem("investiq_profile", JSON.stringify(updated));
    setIsEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);

    try {
      await fetch(`${API_URL}/api/user/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.error("Profile update failed:", err);
    }
  };

  if (loading && !profile.name) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ff003c]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Profile Header */}
      <div className="relative glass-panel rounded-3xl overflow-hidden border border-white/5">
        <div className="h-48 bg-gradient-to-r from-[#ff003c]/20 to-blue-900/20 relative">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
        </div>
        
        <div className="px-8 pb-8 flex flex-col md:flex-row items-end gap-6 -mt-20 relative z-10">
          <div className="relative group">
            <div className="w-40 h-40 rounded-2xl border-4 border-[#0a0a0a] shadow-2xl overflow-hidden bg-black">
              <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-emerald-500 p-2 rounded-lg border-2 border-[#0a0a0a]">
              <BadgeCheck className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="flex-1 pb-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-white tracking-tight">{profile.name}</h2>
                <p className="text-[#ff003c] font-mono text-sm uppercase tracking-widest flex items-center gap-2 mt-1">
                  <Shield className="w-4 h-4" /> {profile.rank}
                </p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center gap-2 px-4 py-2 bg-[#171717] border border-[#262626] text-white text-xs font-bold rounded-lg hover:bg-[#262626] transition-all"
                >
                  {isEditing ? "Cancel" : <><Edit3 className="w-4 h-4" /> Edit Profile</>}
                </button>
                {isEditing && (
                  <button 
                    onClick={handleSave}
                    className="flex items-center gap-2 px-4 py-2 bg-[#ff003c] text-black text-xs font-bold rounded-lg hover:bg-[#ff003c]/80 transition-all shadow-[0_0_15px_rgba(255,0,60,0.3)]"
                  >
                    <Save className="w-4 h-4" /> Save Changes
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar Info */}
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/5 pb-3">Identification</h3>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#ff003c]/10 flex items-center justify-center flex-shrink-0">
                  <Fingerprint className="w-4 h-4 text-[#ff003c]" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Badge Number</p>
                  <p className="text-sm text-white font-mono">{profile.badge}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Division</p>
                  <p className="text-sm text-white">{profile.division}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Encrypted Email</p>
                  <p className="text-sm text-white">{profile.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Location</p>
                  <p className="text-sm text-white">{profile.location}</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6 rounded-2xl border border-white/5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/5 pb-3 mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#ff003c]" /> Performance
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                <p className="text-xl font-bold text-white font-mono">{profile.casesResolved}</p>
                <p className="text-[9px] text-slate-500 uppercase">Cases Resolved</p>
              </div>
              <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                <p className="text-xl font-bold text-white font-mono">{profile.experience}</p>
                <p className="text-[9px] text-slate-500 uppercase">Active Duty</p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/5">
              <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Clearance Level</p>
              <div className="h-1.5 w-full bg-black rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-[#ff003c] w-[85%]"></div>
              </div>
              <p className="text-[10px] text-white mt-2 text-right font-mono">{profile.clearance}</p>
            </div>
          </motion.div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="glass-panel p-8 rounded-2xl border border-[#ff003c]/20">
                <h3 className="text-lg font-bold text-white mb-6">Modify Agent Dossier</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">Full Name</label>
                      <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-4 text-sm text-white focus:border-[#ff003c]/50 outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">Rank / Designation</label>
                      <input type="text" value={formData.rank} onChange={e => setFormData({...formData, rank: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-4 text-sm text-white focus:border-[#ff003c]/50 outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">Email Address</label>
                      <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-4 text-sm text-white focus:border-[#ff003c]/50 outline-none" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">Specialization</label>
                      <input type="text" value={formData.specialization} onChange={e => setFormData({...formData, specialization: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-4 text-sm text-white focus:border-[#ff003c]/50 outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">Division Location</label>
                      <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-4 text-sm text-white focus:border-[#ff003c]/50 outline-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 block">Badge ID</label>
                      <input type="text" value={formData.badge} onChange={e => setFormData({...formData, badge: e.target.value})} className="w-full bg-black border border-[#262626] rounded-lg py-2 px-4 text-sm text-white focus:border-[#ff003c]/50 outline-none" />
                    </div>
                  </div>
                </div>
                <div className="mt-8 flex justify-end gap-3">
                  <button onClick={() => setIsEditing(false)} className="px-6 py-2 bg-[#171717] text-slate-400 font-bold rounded-lg hover:text-white">Cancel</button>
                  <button onClick={handleSave} className="px-6 py-2 bg-[#ff003c] text-black font-bold rounded-lg hover:bg-[#ff003c]/80 transition-all">Apply Changes</button>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-6">
                {/* Specialization & Bio */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-8 rounded-2xl border border-white/5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400" /> Professional Specialization
                  </h3>
                  <p className="text-2xl font-bold text-white mb-4">{profile.specialization}</p>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Senior agent assigned to the InvestIQ platform development and deployment. Expert in high-speed biological decay estimation, cross-camera suspect correlation, and on-device neural network inference for real-time forensic reconstruction.
                  </p>
                </motion.div>

                {/* Certifications / Skills */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-panel p-6 rounded-2xl border border-white/5">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Core Competencies</h3>
                    <div className="flex flex-wrap gap-2">
                      {["Neural Vision", "Path Reconstruction", "Biometric ID", "DNA Sequencing", "Digital Trails"].map(skill => (
                        <span key={skill} className="px-3 py-1 bg-white/5 border border-white/5 rounded-full text-[10px] text-white font-mono">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">System Access</h3>
                      <p className="text-xs text-white flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-emerald-400" /> All modules fully authorized
                      </p>
                    </div>
                    <button className="mt-4 flex items-center justify-center gap-2 w-full py-2 bg-[#171717] border border-[#262626] text-white text-[10px] font-bold rounded-lg hover:bg-[#262626]">
                      <Download className="w-3 h-3" /> Download Agent Dossier
                    </button>
                  </div>
                </div>

                {/* Activity Feed */}
                <div className="glass-panel p-6 rounded-2xl border border-white/5">
                   <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                     <Clock className="w-3 h-3" /> Recent Forensic Activity
                   </h3>
                   <div className="space-y-4">
                     {[
                       { act: "Completed Scene Reconstruction (Case #92-A)", time: "2 hours ago" },
                       { act: "Updated AI ToD Parameters", time: "5 hours ago" },
                       { act: "Authorized cross-camera tracking for Sector 7", time: "Yesterday" }
                     ].map((item, i) => (
                       <div key={i} className="flex justify-between items-center text-[10px] border-b border-white/5 pb-2">
                         <span className="text-slate-300">{item.act}</span>
                         <span className="text-slate-500 font-mono italic">{item.time}</span>
                       </div>
                     ))}
                   </div>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Save Success Toast */}
      <AnimatePresence>
        {saved && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="fixed bottom-8 right-8 bg-emerald-500 text-black px-6 py-3 rounded-xl font-bold shadow-2xl flex items-center gap-3 z-50">
            <BadgeCheck className="w-5 h-5" /> Agent Dossier Updated Successfully
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple internal CheckCircle component to avoid import issues
const CheckCircle = ({ className }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
);