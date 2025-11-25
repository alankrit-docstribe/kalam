"use client";

import { motion } from "framer-motion";

export function AtlasLoader() {
  return (
    <div className="relative w-full min-h-[300px] flex flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-50/50 via-indigo-50/50 to-blue-100/50 p-6 shadow-sm">
      {/* 1. Epic Light Bluish Gradient Animation (Background Pulse) */}
      <motion.div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(19, 83, 138, 0.15), transparent 70%)",
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* 2. Magical Scanning Effect (Moving Beam) */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-[#13538a]/10 to-transparent -skew-x-12"
        initial={{ x: "-150%" }}
        animate={{ x: "150%" }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
          repeatDelay: 0.5,
        }}
      />

      {/* 3. Floating Dark Blue Sparkles ✨ */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none"
          initial={{
            opacity: 0,
            scale: 0,
            x: 0,
            y: 0,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.5, 1.2, 0.5],
            y: -30 - Math.random() * 20, // Float upwards
            x: (Math.random() - 0.5) * 30, // Slight horizontal drift
            rotate: [0, 15, -15, 0],
          }}
          transition={{
            duration: 2 + Math.random(),
            repeat: Infinity,
            delay: i * 0.6,
            ease: "easeInOut",
          }}
          style={{
            left: `${20 + Math.random() * 60}%`,
            top: `${40 + Math.random() * 40}%`,
            fontSize: `${16 + Math.random() * 8}px`,
            color: "#13538a", // Fallback color
            filter:
              "hue-rotate(200deg) brightness(0.8) saturate(200%) drop-shadow(0 0 2px rgba(19, 83, 138, 0.5))", // Shift emoji hue to blue
          }}
        >
          ✨
        </motion.div>
      ))}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-2">
        <div className="relative overflow-hidden">
          <span className="text-sm font-bold tracking-wide uppercase bg-clip-text text-transparent bg-gradient-to-r from-[#13538a] via-[#3b82f6] to-[#13538a] bg-[length:200%_auto] animate-gradient">
            Generating Summary
          </span>
        </div>
        <p className="text-xs text-[#13538a]/70 font-medium max-w-[90%]">
          AI is analyzing patient records...
        </p>
      </div>
    </div>
  );
}
