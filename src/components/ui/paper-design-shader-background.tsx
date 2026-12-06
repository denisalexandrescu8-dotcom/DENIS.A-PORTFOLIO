import React, { Component, Suspense, lazy, memo, useEffect, useState } from 'react';

// Loaded after first paint so the WebGL runtime stays out of the main bundle.
const MeshGradient = lazy(() =>
  import('@paper-design/shaders-react').then((m) => ({ default: m.MeshGradient })),
);

class ShaderErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function canUseWebGL2(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Fluid Sculptural Obsidian & Champagne-Graphite Shader Backdrop
 * Combines a living WebGL MeshGradient with multi-layered atmospheric studio lighting
 * and sculptural 3D parametric relief lines inspired by the editorial reference sheets.
 */
export const GradientBackground = memo(() => {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    // Start the shader once the page is idle, after the first paint.
    const start = () => setWebglReady(canUseWebGL2());
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(start, { timeout: 2500 });
    else setTimeout(start, 1200);
  }, []);

  const wavePaths = Array.from({ length: 26 }, (_, i) => {
    const offset = i * 32;
    const yStart = 40 + offset * 0.82;
    const cp1y = -80 + offset * 1.18;
    const cp2y = 540 + offset * 0.58;
    const yEnd = 190 + offset * 0.94;
    return `M -140 ${yStart} C 360 ${cp1y}, 920 ${cp2y}, 1580 ${yEnd}`;
  });

  const crossPaths = Array.from({ length: 18 }, (_, i) => {
    const x = -100 + i * 108;
    const curveShift = (i - 9) * 32;
    return `M ${x} -100 C ${x + 140 + curveShift} 300, ${x - 110 - curveShift} 640, ${x + 90} 1040`;
  });

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 bg-[#050505] overflow-hidden pointer-events-none select-none"
    >
      {/* Layer 1: Living WebGL Fluid Mesh Gradient (Pure Monochrome Black, Graphite & Silver-Alabaster) */}
      {webglReady && (
        <ShaderErrorBoundary>
          <Suspense fallback={null}>
          <div className="absolute inset-0 opacity-65">
            <MeshGradient
              style={{ width: '100%', height: '100%' }}
              colors={['#040405', '#101115', '#1E2026', '#2E313A', '#08090C']}
              distortion={0.85}
              swirl={0.28}
              speed={0.22}
            />
          </div>
        </Suspense>
        </ShaderErrorBoundary>
      )}

      {/* Layer 2: Rich Multi-Point Monochrome Atmospheric Studio Lighting */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(62% 55% at 78% 18%, rgba(244, 244, 240, 0.13) 0%, rgba(244, 244, 240, 0.035) 45%, transparent 75%)',
            'radial-gradient(58% 50% at 18% 36%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 48%, transparent 74%)',
            'radial-gradient(65% 60% at 64% 82%, rgba(212, 212, 216, 0.09) 0%, transparent 70%)',
          ].join(', '),
        }}
      />

      {/* Layer 3: Sculptural 3D Parametric Wave-Mesh Relief (Pure Black & White Reference Aesthetic) */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.22] mix-blend-screen"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="meshStrokePrimary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="42%" stopColor="#F4F4F0" stopOpacity="0.45" />
            <stop offset="72%" stopColor="#D4D4D8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.03" />
          </linearGradient>
          <linearGradient id="meshStrokeCross" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.02" />
            <stop offset="50%" stopColor="#F4F4F0" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
          </linearGradient>
          <radialGradient id="meshFadeMask" cx="65%" cy="32%" r="78%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
          </radialGradient>
          <mask id="sculpturalMask">
            <rect width="1440" height="900" fill="url(#meshFadeMask)" />
          </mask>
        </defs>

        <g mask="url(#sculpturalMask)">
          {wavePaths.map((d, idx) => (
            <path
              key={`w-${idx}`}
              d={d}
              stroke="url(#meshStrokePrimary)"
              strokeWidth={idx % 4 === 0 ? '1.05' : '0.6'}
            />
          ))}
          {crossPaths.map((d, idx) => (
            <path
              key={`c-${idx}`}
              d={d}
              stroke="url(#meshStrokeCross)"
              strokeWidth="0.5"
            />
          ))}
        </g>
      </svg>

      {/* Layer 4: Soft Top & Bottom Depth Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,5,5,0.45) 0%, transparent 18%, transparent 82%, rgba(5,5,5,0.75) 100%)',
        }}
      />
    </div>
  );
});

GradientBackground.displayName = 'GradientBackground';
