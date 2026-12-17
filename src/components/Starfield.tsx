import { useEffect, useRef } from 'react';

export default function Starfield({ density = 160 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);

    interface Star { x: number; y: number; r: number; base: number; phase: number; speed: number; hue: string }
    const hues = ['#cfe4ff', '#ffe3b8', '#b8d0ff', '#ffffff', '#ffd9d9'];
    const stars: Star[] = Array.from({ length: density }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.4 + Math.random() * 1.4,
      base: 0.3 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.2,
      hue: hues[Math.floor(Math.random() * hues.length)],
    }));

    const shooting: { x: number; y: number; vx: number; vy: number; life: number }[] = [];

    const onResize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', onResize);

    let last = performance.now();
    let nextMeteor = 2 + Math.random() * 4;

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.phase += s.speed * dt;
        const a = s.base * (0.6 + 0.4 * Math.sin(s.phase));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      nextMeteor -= dt;
      if (nextMeteor <= 0) {
        nextMeteor = 4 + Math.random() * 7;
        const sx = Math.random() * w;
        shooting.push({ x: sx, y: -10, vx: (Math.random() - 0.5) * 240, vy: 320 + Math.random() * 160, life: 1 });
      }
      for (let i = shooting.length - 1; i >= 0; i--) {
        const m = shooting[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.life -= dt * 0.9;
        if (m.life <= 0 || m.y > h + 40) { shooting.splice(i, 1); continue; }
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.08, m.y - m.vy * 0.08);
        grad.addColorStop(0, `rgba(255,255,255,${0.9 * m.life})`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 0.08, m.y - m.vy * 0.08);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [density]);

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}
