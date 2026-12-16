/**
 * 3D Product Viewer — Pure Canvas 2D Implementation
 * ═══════════════════════════════════════════════════
 *
 * Replaces the @react-three/fiber version to eliminate react-reconciler
 * from the bundle entirely. react-reconciler@0.27 (CJS) accesses
 *   React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentBatchConfig
 * at module-scope evaluation, and Rollup's chunk-splitting can hoist that
 * init code into the main chunk — causing a fatal crash in the Figma Sites
 * runtime: "TypeError: Cannot read properties of undefined (reading
 * 'ReactCurrentBatchConfig')".
 *
 * Features:
 *   - Interactive drag-to-rotate (pointer events)
 *   - Simulated 3-point lighting (ambient + key + fill)
 *   - Floating idle animation (sinusoidal Y bob)
 *   - Ambient particle field
 *   - Auto-rotate when not dragging
 *   - DPI-aware canvas rendering
 *
 * Zero Three.js / WebGL / react-reconciler dependencies.
 */
import React, { useRef, useEffect, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ModelViewerProps {
  color?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  alphaDir: number;
}

// ─── Colour helpers ───────────────────────────────────────────────────────────

function hexToRGB(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
}

function lerpColor(
  r1: number, g1: number, b1: number,
  r2: number, g2: number, b2: number,
  t: number,
): string {
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${b})`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ModelViewer({ color = "#1A365D" }: ModelViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mutable state kept outside React state to avoid 60 fps re-renders
  const stateRef = useRef({
    rotY: 0,          // Y-axis rotation (radians)
    rotX: 0.3,        // X-axis tilt (radians)
    autoRotSpeed: 0.008,
    isDragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    time: 0,
    particles: [] as Particle[],
    width: 0,
    height: 0,
    dpr: 1,
  });

  // ── Particles initialisation ──────────────────────────────────────────────

  const initParticles = useCallback((w: number, h: number) => {
    const count = Math.min(40, Math.floor((w * h) / 8000));
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.4 + 0.1,
        alphaDir: Math.random() > 0.5 ? 1 : -1,
      });
    }
    stateRef.current.particles = particles;
  }, []);

  // ── Pointer handlers (drag-to-rotate) ─────────────────────────────────────

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    stateRef.current.isDragging = true;
    stateRef.current.lastPointerX = e.clientX;
    stateRef.current.lastPointerY = e.clientY;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!stateRef.current.isDragging) return;
    const dx = e.clientX - stateRef.current.lastPointerX;
    const dy = e.clientY - stateRef.current.lastPointerY;
    stateRef.current.rotY += dx * 0.01;
    stateRef.current.rotX = Math.max(
      -0.8,
      Math.min(0.8, stateRef.current.rotX + dy * 0.005),
    );
    stateRef.current.lastPointerX = e.clientX;
    stateRef.current.lastPointerY = e.clientY;
  }, []);

  const onPointerUp = useCallback(() => {
    stateRef.current.isDragging = false;
  }, []);

  // ── Main animation loop ───────────────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const [baseR, baseG, baseB] = hexToRGB(color);

    // Resize handler
    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      stateRef.current.dpr = dpr;
      stateRef.current.width = rect.width;
      stateRef.current.height = rect.height;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles(rect.width, rect.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let animId = 0;

    const draw = () => {
      const s = stateRef.current;
      const W = s.width;
      const H = s.height;
      s.time += 0.016; // ~60 fps

      // Auto-rotate when not dragging
      if (!s.isDragging) {
        s.rotY += s.autoRotSpeed;
      }

      // ── Clear + background ──────────────────────────────────────────────
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, "#f1f5f9");
      bgGrad.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // ── Particles ───────────────────────────────────────────────────────
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha += p.alphaDir * 0.003;
        if (p.alpha > 0.5 || p.alpha < 0.05) p.alphaDir *= -1;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${baseR},${baseG},${baseB},${p.alpha.toFixed(2)})`;
        ctx.fill();
      }

      // ── Capsule geometry (projected 3D → 2D) ───────────────────────────
      const cx = W / 2;
      const cy = H / 2;
      const floatY = Math.sin(s.time * 1.2) * 8;
      const capsuleW = Math.min(W, H) * 0.18;
      const capsuleH = capsuleW * 2.8;

      // Perspective foreshortening based on Y rotation
      const cosY = Math.cos(s.rotY);
      const sinY = Math.sin(s.rotY);
      const cosX = Math.cos(s.rotX);
      const projW = capsuleW * Math.max(0.35, Math.abs(cosY));

      // ── Ground shadow (ellipse) ─────────────────────────────────────────
      const shadowY = cy + capsuleH * 0.52;
      ctx.save();
      ctx.translate(cx, shadowY + 10);
      ctx.scale(1, 0.25);
      const shadowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, capsuleW * 1.8);
      shadowGrad.addColorStop(0, `rgba(${baseR},${baseG},${baseB},0.18)`);
      shadowGrad.addColorStop(1, "transparent");
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, capsuleW * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ── Capsule body ────────────────────────────────────────────────────
      ctx.save();
      ctx.translate(cx, cy + floatY);

      // Main body gradient — simulated 3-point lighting
      const bodyGrad = ctx.createLinearGradient(-projW, 0, projW, 0);

      // Fill side (left, dim)
      const fillIntensity = 0.3 + Math.max(0, -sinY) * 0.3;
      bodyGrad.addColorStop(
        0,
        lerpColor(baseR, baseG, baseB, 10, 15, 30, 1 - fillIntensity),
      );
      // Centre (ambient)
      bodyGrad.addColorStop(0.45, `rgb(${baseR},${baseG},${baseB})`);
      // Key light side (right, bright)
      const keyIntensity = 0.5 + Math.max(0, sinY) * 0.4;
      bodyGrad.addColorStop(
        1,
        lerpColor(baseR, baseG, baseB, 220, 230, 255, keyIntensity * 0.45),
      );

      // Draw rounded-rect capsule
      const halfW = projW;
      const halfH = capsuleH / 2;
      const radius = halfW; // fully rounded ends
      ctx.beginPath();
      ctx.moveTo(-halfW, -halfH + radius);
      ctx.arcTo(-halfW, -halfH, 0, -halfH, radius);
      ctx.arcTo(halfW, -halfH, halfW, -halfH + radius, radius);
      ctx.lineTo(halfW, halfH - radius);
      ctx.arcTo(halfW, halfH, 0, halfH, radius);
      ctx.arcTo(-halfW, halfH, -halfW, halfH - radius, radius);
      ctx.closePath();

      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Subtle edge highlight (clearcoat)
      ctx.strokeStyle = `rgba(255,255,255,${(0.08 + keyIntensity * 0.06).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // ── Specular highlight (key light) ──────────────────────────────────
      const specX = halfW * 0.25 * cosY;
      const specGrad = ctx.createRadialGradient(
        specX, -halfH * 0.3, 0,
        specX, -halfH * 0.3, halfW * 0.7,
      );
      specGrad.addColorStop(0, `rgba(255,255,255,${(0.32 * keyIntensity).toFixed(2)})`);
      specGrad.addColorStop(0.5, `rgba(255,255,255,${(0.08 * keyIntensity).toFixed(2)})`);
      specGrad.addColorStop(1, "transparent");
      ctx.fillStyle = specGrad;
      ctx.fill();

      // ── Secondary specular (fill bounce) ────────────────────────────────
      const fillSpecGrad = ctx.createRadialGradient(
        -halfW * 0.5, halfH * 0.2, 0,
        -halfW * 0.5, halfH * 0.2, halfW * 0.5,
      );
      fillSpecGrad.addColorStop(0, `rgba(200,220,255,${(0.1 * fillIntensity).toFixed(2)})`);
      fillSpecGrad.addColorStop(1, "transparent");
      ctx.fillStyle = fillSpecGrad;
      ctx.fill();

      // ── Surface reflection streak ───────────────────────────────────────
      ctx.save();
      ctx.globalAlpha = 0.12 + cosX * 0.05;
      ctx.beginPath();
      const streakX = -halfW * 0.35 + sinY * halfW * 0.2;
      ctx.ellipse(streakX, 0, halfW * 0.12, halfH * 0.6, 0, 0, Math.PI * 2);
      const streakGrad = ctx.createLinearGradient(streakX, -halfH * 0.6, streakX, halfH * 0.6);
      streakGrad.addColorStop(0, "rgba(255,255,255,0.9)");
      streakGrad.addColorStop(0.5, "rgba(255,255,255,0.3)");
      streakGrad.addColorStop(1, "transparent");
      ctx.fillStyle = streakGrad;
      ctx.fill();
      ctx.restore();

      ctx.restore();

      // ── Ambient glow halo ───────────────────────────────────────────────
      const haloGrad = ctx.createRadialGradient(cx, cy + floatY, capsuleW * 0.5, cx, cy + floatY, capsuleW * 3);
      haloGrad.addColorStop(0, `rgba(${baseR},${baseG},${baseB},0.06)`);
      haloGrad.addColorStop(1, "transparent");
      ctx.fillStyle = haloGrad;
      ctx.fillRect(0, 0, W, H);

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [color, initParticles]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[300px] rounded-xl overflow-hidden relative select-none"
      style={{ touchAction: "none" }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      {/* Label overlay */}
      <div className="absolute bottom-4 left-4 right-4 bg-white/80 backdrop-blur px-4 py-2 rounded-lg text-xs text-slate-500 text-center pointer-events-none z-10">
        Interactive 3D Preview &middot; Drag to rotate
      </div>
    </div>
  );
}
