import { useEffect, useRef, memo } from 'react';

interface SphereSwarmCanvasProps {
  /** Active service index (0..3) that morphs the 3D particle swarm topology and triggers a radial burst */
  activeShapeIndex: number;
  className?: string;
}

interface SwarmParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  tx: number;
  ty: number;
  tz: number;
  u: number;
  v: number;
  goldWeight: number;
  baseSize: number;
}

const isSoftwareWebGL = (() => {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

/**
 * Computes the 3D target coordinate for particle `i` across 4 distinct topologies:
 * 0: Brand Identity — Sculpted Fibonacci Sphere + inner golden core
 * 1: Recurring Video Editing — Wide Kinetic Timeline Wave Ribbon
 * 2: Graphic Pieces & Posters — Architectural Multi-Plane Isometric Matrix
 * 3: Art Direction — Concentric Orbital Rings & Gyroscopic Axis
 */
function computeTargetPosition(
  shapeIndex: number,
  i: number,
  total: number,
  u: number,
  v: number
): [number, number, number] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  if (shapeIndex === 1) {
    // 1: Kinetic Timeline Wave Ribbon (Video Editing) — wide span across the section
    const nx = (u - 0.5) * 3.1;
    const nz = (v - 0.5) * 1.75;
    const ny =
      Math.sin(nx * 2.2 + nz * 1.5) * 0.52 +
      Math.cos(nx * 1.15 - nz * 2.0) * 0.26;
    return [nx, ny, nz];
  }

  if (shapeIndex === 2) {
    // 2: Architectural Multi-Plane Poster Grid (Graphic Assets & Posters)
    const cols = Math.round(Math.sqrt(total / 2));
    const layer = i % 2 === 0 ? -0.42 : 0.42;
    const gridIdx = Math.floor(i / 2);
    const gx = ((gridIdx % cols) / Math.max(1, cols - 1) - 0.5) * 2.4;
    const gy = (Math.floor(gridIdx / cols) / Math.max(1, cols - 1) - 0.5) * 2.1;
    const gz = layer + Math.sin(gx * 2.0 + gy * 2.0) * 0.14;
    return [gx, gy, gz];
  }

  if (shapeIndex === 3) {
    // 3: Concentric Orbital Rings & Focal Axis (Art Direction)
    const ring = i % 3;
    const angle = u * Math.PI * 2;
    if (ring === 0) {
      const r = 1.48;
      return [Math.cos(angle) * r, Math.sin(angle) * r * 0.38, Math.sin(angle) * r];
    }
    if (ring === 1) {
      const r = 1.1;
      return [Math.cos(angle) * r * 0.42, Math.sin(angle) * r, Math.cos(angle) * r];
    }
    const coreR = 0.46 * Math.cbrt(v);
    const theta = i * goldenAngle;
    const phi = Math.acos(1 - 2 * ((i % 97) / 97));
    return [
      coreR * Math.sin(phi) * Math.cos(theta),
      coreR * Math.sin(phi) * Math.sin(theta),
      coreR * Math.cos(phi),
    ];
  }

  // 0 (Default): Fibonacci Sculpted Sphere with inner core (Complete Brand Identity)
  const isCore = i % 5 === 0;
  const radius = isCore ? 0.62 : 1.32;
  const y = 1 - (i / Math.max(1, total - 1)) * 2;
  const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = i * goldenAngle;
  return [
    Math.cos(theta) * rAtY * radius,
    y * radius,
    Math.sin(theta) * rAtY * radius,
  ];
}

export const SphereSwarmCanvas = memo(({ activeShapeIndex, className = '' }: SphereSwarmCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shapeRef = useRef<number>(activeShapeIndex);
  const triggerBurstRef = useRef<((nextShape: number) => void) | null>(null);

  useEffect(() => {
    if (shapeRef.current !== activeShapeIndex) {
      shapeRef.current = activeShapeIndex;
      triggerBurstRef.current?.(activeShapeIndex);
    }
  }, [activeShapeIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    canvas.className = 'w-full h-full block pointer-events-none';
    container.innerHTML = '';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const particleCount = isSoftwareWebGL ? 320 : 720;
    const particles: SwarmParticle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const u = (i + 0.5) / particleCount;
      const v = ((i * 1.61803398875) % 1 + 1) % 1;
      const [tx, ty, tz] = computeTargetPosition(shapeRef.current, i, particleCount, u, v);
      particles.push({
        x: tx * (1.2 + Math.random() * 0.3),
        y: ty * (1.2 + Math.random() * 0.3),
        z: tz * (1.2 + Math.random() * 0.3),
        vx: 0,
        vy: 0,
        vz: 0,
        tx,
        ty,
        tz,
        u,
        v,
        goldWeight: i % 4 === 0 ? 0.94 : i % 2 === 0 ? 0.48 : 0.1,
        baseSize: i % 7 === 0 ? 2.6 : 1.55,
      });
    }

    const morphAndBurst = (nextShape: number) => {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const [tx, ty, tz] = computeTargetPosition(nextShape, i, particleCount, p.u, p.v);
        p.tx = tx;
        p.ty = ty;
        p.tz = tz;

        // Outward kinetic impulse on shape switch
        const len = Math.hypot(p.x, p.y, p.z) || 1;
        const impulse = 0.055 + (i % 5) * 0.014;
        p.vx += (p.x / len) * impulse + (Math.random() - 0.5) * 0.035;
        p.vy += (p.y / len) * impulse + (Math.random() - 0.5) * 0.035;
        p.vz += (p.z / len) * impulse + (Math.random() - 0.5) * 0.035;
      }
    };

    triggerBurstRef.current = morphAndBurst;

    let width = 1;
    let height = 1;
    let dpr = isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    let isVisible = true;
    let rafId = 0;
    let timeoutId = 0;

    const pointer = {
      targetRotX: 0.18,
      targetRotY: 0,
      rotX: 0.18,
      rotY: 0,
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let time = 0;

    const drawFrame = () => {
      if (!isVisible) return;
      time += 0.011;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.52;
      const scaleRadius = Math.min(width, height) * 0.42;

      // Subtle atmospheric monochrome core luminescence across the full section backdrop
      const coreGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, scaleRadius * 1.45);
      coreGlow.addColorStop(0, 'rgba(244, 244, 240, 0.11)');
      coreGlow.addColorStop(0.5, 'rgba(255, 255, 255, 0.035)');
      coreGlow.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);

      pointer.rotY += 0.004;
      pointer.rotX += (pointer.targetRotX - pointer.rotX) * 0.055;
      const ry = pointer.rotY + pointer.targetRotY * 0.55;
      const rx = pointer.rotX;

      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);

      const fov = 3.2;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const breath = Math.sin(time * 1.5 + p.u * 12) * 0.028;
        const targetX = p.tx * (1 + breath);
        const targetY = p.ty * (1 + breath);
        const targetZ = p.tz * (1 + breath);

        p.vx = (p.vx + (targetX - p.x) * 0.062) * 0.84;
        p.vy = (p.vy + (targetY - p.y) * 0.062) * 0.84;
        p.vz = (p.vz + (targetZ - p.z) * 0.062) * 0.84;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        // 3D rotation
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        // Perspective projection
        const perspective = fov / Math.max(0.8, fov - z2);
        const sx = cx + x1 * scaleRadius * perspective;
        const sy = cy + y2 * scaleRadius * perspective;

        const depthNorm = Math.max(0, Math.min(1, (z2 + 1.5) / 3.0));
        const alpha = 0.14 + depthNorm * 0.72;
        const size = Math.max(0.7, p.baseSize * perspective * (0.65 + depthNorm * 0.65));

        const lum = Math.round(252 - p.goldWeight * 68);

        ctx.beginPath();
        ctx.fillStyle = `rgba(${lum}, ${lum}, ${lum}, ${alpha.toFixed(3)})`;
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (prefersReducedMotion) return;

      if (isSoftwareWebGL) {
        timeoutId = window.setTimeout(() => {
          rafId = requestAnimationFrame(drawFrame);
        }, 80);
      } else {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      if (nx >= -0.6 && nx <= 0.6 && ny >= -0.6 && ny <= 0.6) {
        pointer.targetRotY = nx * 0.75;
        pointer.targetRotX = 0.15 + ny * 0.55;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nowVisible = Boolean(entry?.isIntersecting);
        if (nowVisible && !isVisible) {
          isVisible = true;
          rafId = requestAnimationFrame(drawFrame);
        } else if (!nowVisible) {
          isVisible = false;
          cancelAnimationFrame(rafId);
          window.clearTimeout(timeoutId);
        }
      },
      { threshold: 0.02 }
    );

    observer.observe(container);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      isVisible = false;
      triggerBurstRef.current = null;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`w-full h-full overflow-hidden pointer-events-none select-none ${className}`}
    />
  );
});

SphereSwarmCanvas.displayName = 'SphereSwarmCanvas';
