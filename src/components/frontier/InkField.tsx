import { useEffect, useRef } from 'react';

/*
 * Page-wide layer of monospaced text that is never there on its own: it only shows where the
 * pointer is moving (it fades as soon as the pointer stops, trail included) and in the ring that spreads out from a click. Anything marked data-quiet pushes the text away so it never sits under content.
 * Inside the hero the text lives in the canvas world, so it pans together with the work.
 */

export const world = { panX: 0, panY: 0, hero: null as HTMLElement | null };

const hash = (x: number, y: number, s: number) => {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export default function InkField({ passages, code }: { passages: string[]; code: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext('2d')!;

    // One long stream of text, passages interleaved with code lines.
    const parts: string[] = [];
    passages.forEach((p, i) => { parts.push(p.toUpperCase()); if (code[i]) parts.push(code[i]); });
    const stream = parts.join('   ');
    const N = stream.length;

    let W = 0, H = 0, dpr = 1, cw = 7.4, lh = 15, font = '';
    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      const size = W < 700 ? 9.5 : 10.5;
      font = `${size}px "JetBrains Mono", ui-monospace, monospace`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.font = font;
      cw = g.measureText('M').width + 1.1;
      lh = size * 1.45;
      quietDirty = true;
    };

    // energy: how much the pointer is moving right now. Still pointer = no text.
    const pointer = { x: -9999, y: -9999, on: false, energy: 0 };
    const trail: { x: number; y: number; e: number }[] = [];
    const ripples: { x: number; y: number; t: number }[] = [];
    let quiet: DOMRect[] = [];
    let quietDirty = true;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = true;
      pointer.energy = Math.min(1, pointer.energy + Math.sqrt(dx * dx + dy * dy) / 60);
      if (dx * dx + dy * dy > 64) { trail.push({ x: e.clientX, y: e.clientY, e: 1 }); if (trail.length > 28) trail.shift(); }
    };
    const onLeave = () => { pointer.on = false; pointer.x = pointer.y = -9999; };
    const onDown = (e: PointerEvent) => { ripples.push({ x: e.clientX, y: e.clientY, t: 0 }); if (ripples.length > 4) ripples.shift(); };
    const onScroll = () => { quietDirty = true; };

    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let raf = 0, last = performance.now(), acc = 0;
    const seed = Math.floor(Math.random() * 1000);

    // Draw the grid for one region. ox/oy shift the text so it can live in page or hero space.
    const region = (x0: number, y0: number, x1: number, y1: number, ox: number, oy: number, gain: number) => {
      const c0 = Math.floor((x0 - ox) / cw) - 1, c1 = Math.ceil((x1 - ox) / cw) + 1;
      const r0 = Math.floor((y0 - oy) / lh) - 1, r1 = Math.ceil((y1 - oy) / lh) + 1;
      for (let r = r0; r <= r1; r++) {
        // Each row starts at a different point of the stream so lines don't repeat in columns.
        const rowStart = Math.floor(hash(r, 0, seed) * N);
        for (let c = c0; c <= c1; c++) {
          const k = (((rowStart + c) % N) + N) % N;
          const ch = stream[k];
          if (ch === ' ') continue;
          let x = c * cw + ox, y = r * lh + oy;
          if (x < x0 - cw || x > x1 || y < y0 - lh || y > y1) continue;
          let a = 0;
          // Pointer: a soft reveal around it, plus the fading trail.
          if (pointer.on) {
            const dx = x - pointer.x, dy = y - pointer.y, d2 = dx * dx + dy * dy;
            a = Math.max(a, Math.exp(-d2 / (80 * 80)) * 0.6 * pointer.energy);
            if (d2 < 60 * 60) { const d = Math.sqrt(d2) || 1, f = (1 - d / 60) * 14; x += (dx / d) * f; y += (dy / d) * f; }
          }
          for (const p of trail) {
            const dx = x - p.x, dy = y - p.y;
            a = Math.max(a, Math.exp(-(dx * dx + dy * dy) / (55 * 55)) * 0.4 * p.e);
          }
          for (const rp of ripples) {
            const R = rp.t * 900, band = 45, d = Math.hypot(x - rp.x, y - rp.y);
            const k2 = Math.exp(-((d - R) ** 2) / (band * band)) * Math.max(0, 1 - rp.t / 1.6);
            if (k2 > 0.01) { a = Math.max(a, k2 * 0.5); const f = k2 * 10; x += ((x - rp.x) / (d || 1)) * f; y += ((y - rp.y) / (d || 1)) * f; }
          }
          // Quiet zones keep text away from real content.
          for (const q of quiet) {
            const dx = Math.max(q.left - 24 - x, 0, x - q.right - 24), dy = Math.max(q.top - 16 - y, 0, y - q.bottom - 16);
            if (dx === 0 && dy === 0) { a = 0; break; }
            const d = Math.hypot(dx, dy);
            if (d < 80) a *= d / 80;
          }
          a *= gain * (0.75 + 0.5 * hash(k, r, 3));
          if (a < 0.04) continue;
          g.globalAlpha = Math.min(0.6, a);
          g.fillText(ch, x, y);
        }
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc < 1 / 40) return; // ~40 fps is plenty for drifting text
      const step = acc; acc = 0;
      for (const p of trail) p.e *= Math.pow(0.02, step);
      pointer.energy *= Math.pow(0.01, step);
      while (trail.length && trail[0].e < 0.03) trail.shift();
      for (const r of ripples) r.t += step;
      while (ripples.length && ripples[0].t > 1.6) ripples.shift();
      if (quietDirty) {
        quiet = [...document.querySelectorAll<HTMLElement>('[data-quiet]')].map((el) => el.getBoundingClientRect()).filter((r) => r.bottom > -100 && r.top < H + 100 && r.width > 0);
        quietDirty = false;
      }

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (pointer.energy < 0.02 && !trail.length && !ripples.length) return;
      g.font = font;
      g.fillStyle = '#8f8f8a';
      g.textBaseline = 'top';

      const hero = world.hero?.getBoundingClientRect();
      const sy = window.scrollY;
      if (hero && hero.bottom > 0) {
        // Hero: text belongs to the canvas world and pans with it.
        g.save();
        g.beginPath(); g.rect(0, Math.max(0, hero.top), W, Math.min(H, hero.bottom) - Math.max(0, hero.top)); g.clip();
        region(0, Math.max(0, hero.top), W, Math.min(H, hero.bottom), world.panX % (cw * 4096), hero.top + world.panY, 1);
        g.restore();
        if (hero.bottom < H) region(0, hero.bottom, W, H, 0, -sy, 0.8);
      } else {
        region(0, 0, W, H, 0, -sy, 0.8);
      }
      g.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    // Quiet zones move with layout changes, refresh them now and then.
    const qi = setInterval(() => (quietDirty = true), 700);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(qi);
      window.removeEventListener('resize', fit);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [passages, code]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
