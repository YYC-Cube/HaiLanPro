/**
 * 3D Model Viewer Component — Pure CSS Implementation
 *
 * Replaced the @react-three/fiber version to eliminate react-reconciler
 * from the bundle. react-reconciler accesses
 *   React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentBatchConfig
 * at module scope (CJS), and Rollup's chunk-splitting can hoist that init
 * code into the main chunk, causing a fatal crash in the Figma Sites runtime:
 *   "TypeError: Cannot read properties of undefined (reading 'ReactCurrentBatchConfig')"
 *
 * This CSS-only version provides an equivalent visual experience without
 * any Three.js / WebGL dependency.
 */
import React, { useRef, useEffect, useState } from "react";

interface ModelViewerProps {
  color?: string;
}

export function ModelViewer({ color = "#1A365D" }: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    let animId: number;
    let angle = 0;
    const animate = () => {
      angle += 0.3;
      setRotation(angle);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  const floatY = Math.sin((rotation * Math.PI) / 180) * 6;

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[300px] bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl overflow-hidden relative flex items-center justify-center"
      style={{ perspective: "800px" }}
    >
      {/* Ambient light gradient overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.4)_0%,transparent_70%)]" />

      {/* 3D Capsule model — pure CSS */}
      <div
        className="relative"
        style={{
          transform: `translateY(${floatY}px) rotateY(${rotation}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 0.05s linear",
        }}
      >
        {/* Main capsule body */}
        <div
          className="w-20 h-40 rounded-full relative"
          style={{
            background: `linear-gradient(135deg, ${color} 0%, ${color}cc 40%, ${color}88 100%)`,
            boxShadow: `
              inset -8px -4px 16px rgba(0,0,0,0.3),
              inset 8px 4px 16px rgba(255,255,255,0.15),
              0 20px 60px ${color}40,
              0 0 120px ${color}20
            `,
          }}
        >
          {/* Highlight streak */}
          <div
            className="absolute top-4 left-3 w-3 h-24 rounded-full opacity-40"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.8) 0%, transparent 100%)",
            }}
          />
          {/* Secondary highlight */}
          <div
            className="absolute top-8 left-6 w-1.5 h-16 rounded-full opacity-20"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.6) 0%, transparent 100%)",
            }}
          />
        </div>

        {/* Clearcoat reflection ring */}
        <div
          className="absolute -inset-1 rounded-full pointer-events-none"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%)",
            borderRadius: "9999px",
          }}
        />
      </div>

      {/* Ground shadow */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        style={{
          width: "120px",
          height: "20px",
          background: `radial-gradient(ellipse, ${color}30 0%, transparent 70%)`,
          filter: "blur(4px)",
          transform: `translateX(-50%) scaleX(${0.8 + Math.sin((rotation * Math.PI) / 90) * 0.1})`,
        }}
      />

      {/* Interactive 3D Preview label */}
      <div className="absolute bottom-4 left-4 right-4 bg-white/80 backdrop-blur px-4 py-2 rounded-lg text-xs text-slate-500 text-center pointer-events-none">
        Interactive 3D Preview
      </div>
    </div>
  );
}
