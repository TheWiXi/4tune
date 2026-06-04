import { useRef, useEffect } from 'react';
import { useRaf } from '../../hooks/useRaf.js';
import { FourTune } from '../../audio/engine.js';
import { setupCanvas } from './canvas.js';

/* Analizador de espectro (dominio de la frecuencia).
   Usa la FFT NATIVA del AnalyserNode (getByteFrequency) SOLO para visualizar
   rápido en el afinador. La detección de la nota NO depende de esto. */
export function Spectrum({ height = 220, bars = false, maxFreq = 2200, highlightPeaks = true,
                           palette = ['#3d7cff', '#9a5cff'], live = true, fill = true, peakLabels = false }) {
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
    const data = FourTune.getByteFrequency();
    if (!data.length) return;
    const sr = FourTune.sampleRate;
    const fft = FourTune.fftSize;
    const maxBin = Math.min(data.length, Math.round((maxFreq * fft) / sr));

    ctx.font = '10px JetBrains Mono';
    ctx.textAlign = 'center';
    const marks = [220, 440, 880, 1320, 1760];
    marks.forEach(f => {
      if (f > maxFreq) return;
      const x = (f / maxFreq) * w;
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h - 14); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillText(f >= 1000 ? (f / 1000).toFixed(1) + 'k' : f, x, h - 3);
    });

    let peakBin = 0, peakVal = 0;
    for (let i = 1; i < maxBin; i++) { if (data[i] > peakVal) { peakVal = data[i]; peakBin = i; } }

    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, palette[0]);
    grad.addColorStop(1, palette[1]);

    const drawH = h - 16;
    if (bars) {
      const barCount = Math.min(96, maxBin);
      const bw = w / barCount;
      for (let k = 0; k < barCount; k++) {
        const bin = Math.floor(1 + (k * (maxBin - 1)) / barCount);
        const v = data[bin] / 255;
        const bh = v * drawH;
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.45 + v * 0.55;
        ctx.fillRect(k * bw + 1, drawH - bh, bw - 2, bh);
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.beginPath();
      ctx.moveTo(0, drawH);
      for (let x = 0; x <= w; x++) {
        const frac = x / w;
        const bin = Math.max(1, Math.floor(frac * maxBin));
        const v = data[bin] / 255;
        ctx.lineTo(x, drawH - v * drawH);
      }
      ctx.lineTo(w, drawH);
      ctx.closePath();
      if (fill) {
        const fg = ctx.createLinearGradient(0, 0, 0, drawH);
        fg.addColorStop(0, 'rgba(94,155,255,0.4)');
        fg.addColorStop(1, 'rgba(154,92,255,0.02)');
        ctx.fillStyle = fg; ctx.fill();
      }
      ctx.beginPath();
      for (let x = 0; x <= w; x++) {
        const frac = x / w;
        const bin = Math.max(1, Math.floor(frac * maxBin));
        const v = data[bin] / 255;
        const y = drawH - v * drawH;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.shadowColor = palette[0]; ctx.shadowBlur = 8;
      ctx.stroke(); ctx.shadowBlur = 0;
    }

    if (highlightPeaks && peakVal > 30) {
      const px = (peakBin / maxBin) * w;
      const pv = peakVal / 255;
      const py = drawH - pv * drawH;
      ctx.fillStyle = '#22e08a';
      ctx.shadowColor = '#22e08a'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(34,224,138,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, drawH); ctx.stroke(); ctx.setLineDash([]);
      if (peakLabels) {
        const f = FourTune.binToFreq(peakBin);
        ctx.fillStyle = '#22e08a'; ctx.font = '600 11px JetBrains Mono'; ctx.textAlign = 'center';
        ctx.fillText(Math.round(f) + ' Hz', px, Math.max(12, py - 10));
      }
    }
  }, live);
  return <canvas ref={ref} style={{ width: '100%', height, display: 'block' }} />;
}
