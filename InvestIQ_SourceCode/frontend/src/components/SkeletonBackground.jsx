import React from "react";
import { motion } from "framer-motion";

const SkeletonBackground = () => {
  // Define joints for a humanoid skeleton (Relative to 100x100 viewBox)
  const joints = [
    { id: 'head', cx: 50, cy: 15 },
    { id: 'neck', cx: 50, cy: 22 },
    { id: 'shoulder_l', cx: 40, cy: 25 },
    { id: 'shoulder_r', cx: 60, cy: 25 },
    { id: 'elbow_l', cx: 35, cy: 40 },
    { id: 'elbow_r', cx: 65, cy: 40 },
    { id: 'wrist_l', cx: 30, cy: 55 },
    { id: 'wrist_r', cx: 70, cy: 55 },
    { id: 'hip_l', cx: 45, cy: 55 },
    { id: 'hip_r', cx: 55, cy: 55 },
    { id: 'knee_l', cx: 45, cy: 75 },
    { id: 'knee_r', cx: 55, cy: 75 },
    { id: 'ankle_l', cx: 45, cy: 95 },
    { id: 'ankle_r', cx: 55, cy: 95 },
  ];

  const connections = [
    ['head', 'neck'],
    ['neck', 'shoulder_l'], ['neck', 'shoulder_r'],
    ['shoulder_l', 'elbow_l'], ['elbow_l', 'wrist_l'],
    ['shoulder_r', 'elbow_r'], ['elbow_r', 'wrist_r'],
    ['shoulder_l', 'hip_l'], ['shoulder_r', 'hip_r'],
    ['hip_l', 'hip_r'],
    ['hip_l', 'knee_l'], ['knee_l', 'ankle_l'],
    ['hip_r', 'knee_r'], ['knee_r', 'ankle_r'],
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
        <defs>
          <radialGradient id="jointGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff003c" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ff003c" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Dynamic Scanlines */}
        {connections.map(([j1, j2], i) => {
          const joint1 = joints.find(j => j.id === j1);
          const joint2 = joints.find(j => j.id === j2);
          
          return (
            <motion.line
              key={`conn-${i}`}
              x1={joint1.cx} y1={joint1.cy}
              x2={joint2.cx} y2={joint2.cy}
              stroke="#ff003c"
              strokeWidth="0.3"
              initial={{ opacity: 0.2 }}
              animate={{ 
                opacity: [0.2, 0.6, 0.2],
                x1: [joint1.cx, joint1.cx + (Math.random() - 0.5) * 1.5, joint1.cx],
                y1: [joint1.cy, joint1.cy + (Math.random() - 0.5) * 1.5, joint1.cy],
                x2: [joint2.cx, joint2.cx + (Math.random() - 0.5) * 1.5, joint2.cx],
                y2: [joint2.cy, joint2.cy + (Math.random() - 0.5) * 1.5, joint2.cy],
              }}
              transition={{ 
                duration: 4 + Math.random() * 2, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            />
          );
        })}

        {/* Neural Nodes */}
        {joints.map((joint, i) => (
          <motion.g key={`node-${i}`}>
            <motion.circle
              cx={joint.cx} cy={joint.cy}
              r="1.5"
              fill="url(#jointGlow)"
              animate={{ 
                scale: [1, 2, 1],
                opacity: [0.4, 0.9, 0.4],
                cx: [joint.cx, joint.cx + (Math.random() - 0.5) * 1.5, joint.cx],
                cy: [joint.cy, joint.cy + (Math.random() - 0.5) * 1.5, joint.cy],
              }}
              transition={{ 
                duration: 3 + Math.random() * 2, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            />
            <circle
              cx={joint.cx} cy={joint.cy}
              r="0.4"
              fill="#ff003c"
            />
          </motion.g>
        ))}

        {/* Abstract Data Rain */}
        <motion.text
          x="5" y="10"
          className="text-[2px] fill-[#ff003c] font-mono opacity-30"
          animate={{ y: [0, 100] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        >
          [TRACING_GAIT...] [SCANNING_NODE_ID_472] [SECURE_LINK_ACTIVE]
        </motion.text>
      </svg>
    </div>
  );
};

export default SkeletonBackground;
