import { useRef, useEffect } from 'react';
import { useRaf } from '../../hooks/useRaf.js';
import { FourTune } from '../../audio/engine.js';
import { setupCanvas } from './canvas.js';

/* Forma de onda en el dominio del tiempo (amplitud vs. tiempo). */
export function Waveform({ height = 150, color = '#5e9bff', glow = true, live = true, lineWidth = 2.5 }) {
  const ref = useRef(null);
  const dims = useRef(null);
  useEffect(() => {
    const onResize = () => { if (ref.current) dims.current = setupCanvas(ref.current); };
    onResize(); window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useRaf(() => {
    if (!ref.current) return;
    if (!dims.current) dims.current = setupCanvas(ref.current);
    const d = dims.current; if (!d) return;
    const { ctx, w, h } = d;
    ctx.clearRect(0, 0, w, h);
    const buf = FourTune.getTimeDomain();
    const mid = h / 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
    if (!buf.length) return;
    const step = Math.max(1, Math.floor(buf.length / w));
    ctx.beginPath();
    let started = false;
    for (let x = 0; x < w; x++) {
      const i = Math.min(buf.length - 1, x * step);
      const v = buf[i];
      const y = mid - v * mid * 0.92;
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 12; }
    ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.shadowBlur = 0;
  }, live);
  return <canvas ref={ref} style={{ width: '100%', height, display: 'block' }} />;
}
