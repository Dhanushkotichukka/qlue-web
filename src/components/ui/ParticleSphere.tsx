import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  vx: number;
  vy: number;
  vz: number;
  baseSize: number;
  pulseOffset: number;
  pulseSpeed: number;
}

export interface ParticleSphereProps {
  /** Accent color (hex) of the active module; used while the AI speaks. */
  moduleColor: string;
  isSpeaking?: boolean;
  isListening?: boolean;
  /** When false the sphere renders statically (respects reduce-motion). */
  animate?: boolean;
  size?: number;
}

const OFF_WHITE = '#f5f5f0';

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r || 245, g || 245, b || 240];
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [
      Number.isFinite(r) ? r : 245,
      Number.isFinite(g) ? g : 245,
      Number.isFinite(b) ? b : 240,
    ];
  }
  return [245, 245, 240];
}

function createParticles(): Particle[] {
  const numParticles = 450;
  const radius = 90;
  const list: Particle[] = [];
  for (let i = 0; i < numParticles; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / numParticles);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.sin(phi) * Math.sin(theta);
    const z = radius * Math.cos(phi);
    list.push({
      x,
      y,
      z,
      targetX: x,
      targetY: y,
      targetZ: z,
      vx: 0,
      vy: 0,
      vz: 0,
      baseSize: Math.random() * 1.2 + 0.8,
      pulseOffset: Math.random() * Math.PI * 2,
      pulseSpeed: 0.8 + Math.random() * 0.4,
    });
  }
  return list;
}

/**
 * 3D ~450-particle sphere projected onto a 2D HTML5 canvas, ported from
 * Qlue-v2's Flutter `ParticleSphere`:
 * - speaking -> `moduleColor` with gentle harmonic distortion + aura glow
 * - listening / idle -> off-white (`#f5f5f0`)
 */
export function ParticleSphere({
  moduleColor,
  isSpeaking = false,
  isListening = false,
  animate = true,
  size = 256,
}: ParticleSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[] | null>(null);
  const rotationRef = useRef({ x: 0, y: 0 });
  const timeRef = useRef(0);
  const draggingRef = useRef<{ x: number; y: number } | null>(null);
  const stateRef = useRef({ moduleColor, isSpeaking, isListening, animate });
  stateRef.current = { moduleColor, isSpeaking, isListening, animate };

  if (!particlesRef.current) {
    particlesRef.current = createParticles();
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastTs: number | null = null;

    const paintFrame = (dt: number) => {
      const { moduleColor: modHex, isSpeaking: speaking, animate: canAnimate } = stateRef.current;
      const particles = particlesRef.current!;

      if (canAnimate) {
        const stepScale = dt / 0.016;
        timeRef.current += dt;

        // Spring return & damping
        const springForce = 0.025 * stepScale;
        const damping = Math.pow(0.85, stepScale);
        for (const p of particles) {
          p.vx = (p.vx + (p.targetX - p.x) * springForce) * damping;
          p.vy = (p.vy + (p.targetY - p.y) * springForce) * damping;
          p.vz = (p.vz + (p.targetZ - p.z) * springForce) * damping;
          p.x += p.vx * stepScale;
          p.y += p.vy * stepScale;
          p.z += p.vz * stepScale;
        }

        if (!draggingRef.current) {
          rotationRef.current.y += 0.002 * stepScale;
        }
      }

      ctx.clearRect(0, 0, size, size);

      const centerX = size / 2;
      const centerY = size / 2;
      const radius = 120;
      const fitScale = Math.max(0.35, Math.min(1.0, size / 260));
      const time = timeRef.current;
      const { x: rotX, y: rotY } = rotationRef.current;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      const activeHex = speaking ? modHex : OFF_WHITE;
      const [r, g, b] = parseHexRgb(activeHex);

      // Subtle speaking aura behind particles
      if (speaking) {
        const aura = ctx.createRadialGradient(
          centerX,
          centerY,
          size * 0.08,
          centerX,
          centerY,
          size * 0.48,
        );
        aura.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.24)`);
        aura.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.08)`);
        aura.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, size, size);
      }

      const rotated = particles.map((p) => {
        const y1 = p.y * cosX - p.z * sinX;
        const z1 = p.y * sinX + p.z * cosX;
        const x1 = p.x * cosY + z1 * sinY;
        const z2 = -p.x * sinY + z1 * cosY;
        return { rx: x1, ry: y1, rz: z2, p };
      });
      rotated.sort((a, b) => a.rz - b.rz);

      const distortionAmount = (speaking ? 5.0 : 0.0) * fitScale;

      for (const rp of rotated) {
        const { p, rx, ry, rz } = rp;
        const denom = Math.max(120, 300 + rz * fitScale);
        const scale = (300 / denom) * fitScale;
        const x2d = centerX + rx * scale;
        const y2d = centerY + ry * scale;

        const distortionX = Math.sin(p.x * 0.1 + time * 6) * distortionAmount;
        const distortionY = Math.cos(p.y * 0.1 + time * 6) * distortionAmount;

        const speakingPulse = speaking
          ? Math.sin(time * 8 + p.pulseOffset) * 0.4 + 1.0
          : Math.sin(time * p.pulseSpeed + p.pulseOffset) * 0.15 + 0.85;

        const particleSize = Math.max(0.6, p.baseSize * scale * speakingPulse);
        const brightness = Math.max(0, Math.min(1, (rz + radius) / (radius * 2)));
        const baseAlpha = 0.4 + brightness * 0.6;
        const alpha = Math.max(0, Math.min(1, speaking ? Math.min(1, baseAlpha * 1.3) : baseAlpha));

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x2d + distortionX, y2d + distortionY, particleSize, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (ts: number) => {
      const dt = lastTs == null ? 0.016 : Math.max(0.008, Math.min(0.05, (ts - lastTs) / 1000));
      lastTs = ts;
      paintFrame(dt);
      if (stateRef.current.animate) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (animate) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      for (const p of particlesRef.current!) {
        p.x = p.targetX;
        p.y = p.targetY;
        p.z = p.targetZ;
        p.vx = 0;
        p.vy = 0;
        p.vz = 0;
      }
      paintFrame(0.016);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animate, size, isSpeaking, isListening, moduleColor]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: size,
        height: size,
        touchAction: 'none',
        cursor: 'grab',
        display: 'block',
      }}
      onPointerDown={(e) => {
        draggingRef.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const dx = e.clientX - draggingRef.current.x;
        const dy = e.clientY - draggingRef.current.y;
        rotationRef.current.y += dx * 0.008;
        rotationRef.current.x += dy * 0.008;
        draggingRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        draggingRef.current = null;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = null;
      }}
      aria-label="Qlue AI voice sphere"
    />
  );
}
