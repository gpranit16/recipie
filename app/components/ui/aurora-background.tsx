"use client";
import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

// Lightweight particle generator (CSS only) using a handful of spans.
const PARTICLE_COUNT = 18;

function BokehParticles() {
  // Hydration-safe deterministic particle positions (no Math.random on server vs client)
  const particles = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
      // Simple deterministic pseudo-random style based solely on index
      const size = 50 + (i * 37) % 120; // 50..169
      const x = (i * 53) % 100; // 0..99 (% viewport width)
      const y = (i * 79) % 100; // 0..99 (% viewport height)
      const delay = ((i * 19) % 80) / 10; // 0..7.9 seconds
      const duration = 16 + ((i * 29) % 12); // 16..27 seconds
      return { size, x, y, delay, duration, key: i };
    });
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map(p => (
        <span
          key={p.key}
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`
          }}
          className="absolute rounded-full bg-gradient-to-br from-indigo-300/10 via-violet-300/10 to-rose-300/10 blur-2xl animate-bokeh" />
      ))}
    </div>
  );
}

function FloatingShapes() {
  const shapes = useMemo(() => [
    { className: 'rounded-[32%] from-indigo-500/30 to-violet-500/30', size: 420, x: -10, y: -20, rotate: 25 },
    { className: 'rounded-full from-rose-500/30 to-violet-500/30', size: 360, x: 60, y: -15, rotate: -15 },
    { className: 'rounded-[40%] from-indigo-500/30 to-rose-500/30', size: 520, x: 20, y: 55, rotate: 0 },
  ], []);
  return (
    <div className="pointer-events-none absolute inset-0">
      {shapes.map((s, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: .8 }}
          animate={{ opacity: .55, scale: 1 }}
          transition={{ duration: 2.4, delay: i * .15 }}
          style={{
            width: s.size,
            height: s.size,
            left: `${s.x}%`,
            top: `${s.y}%`,
          }}
          className={`absolute bg-gradient-to-br ${s.className} blur-3xl animate-float-slow`}>
          <div className="absolute inset-0 opacity-30 mix-blend-overlay bg-[radial-gradient(circle_at_30%_30%,white,transparent_60%)]" />
        </motion.div>
      ))}
    </div>
  );
}

export function AuroraBackground() {
  useEffect(() => {
    // Could mount dynamic logic later (e.g., theme toggle) – placeholder
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Base aurora gradient layers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#6366f1_0%,transparent_60%),radial-gradient(circle_at_80%_30%,#8b5cf6_0%,transparent_55%),radial-gradient(circle_at_30%_80%,#ec4899_0%,transparent_60%)] opacity-[0.35]" />
      <FloatingShapes />
      <BokehParticles />
      {/* Soft vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_60%,rgba(0,0,0,0.15))]" />
    </div>
  );
}

export default AuroraBackground;
