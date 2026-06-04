import { useRef, useEffect } from 'react';
import { useRaf } from '../../hooks/useRaf.js';
import { FourTune } from '../../audio/engine.js';
import { setupCanvas } from './canvas.js';
import { fft, magnitude } from '../../dsp/fourier.js';
import { hann, applyWindow } from '../../dsp/window.js';

/* ============================================================
   Espectro calculado con NUESTRA propia FFT (src/dsp/fourier.js).
   ------------------------------------------------------------
   A diferencia de <Spectrum>, este componente NO usa el AnalyserNode.
   Toma el buffer de tiempo del micrófono/tono, le aplica la ventana de
   Hann y nuestra fft() hecha a mano, y dibuja la magnitud resultante.
   Es la prueba viva, en el Modo Aprendizaje, de que la transformada
   está implementada desde cero.

   Para mantener 60 fps usamos un bloque de FRAME muestras (potencia de 2).
   ============================================================ */
const FRAME = 2048; // potencia de 2

export function OwnFftSpectrum({ height = 220, maxFreq = 2000, live = true,
                                 palette = ['#3d7cff', '#9a5cff'], peakLabels = true }) {
  const ref = useRef(null);
  const dims = useRef(null);
  const win = useRef(hann(FRAME));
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

    // 1) Tomar FRAME muestras del dominio del tiempo.
    const time = FourTune.getTimeDomain();
    if (!time.length) return;
    const block = time.subarray(0, FRAME);
    if (block.length < FRAME) return;

    // 2) Ventana de Hann + nuestra FFT.
    const windowed = applyWindow(block, win.current);
    const re = Float32Array.from(windowed);
    const im = new Float32Array(FRAME);
    fft(re, im);                       // ← TRANSFORMADA HECHA A MANO
    const mag = magnitude(re, im);     // |X(k)|

    // 3) Normalizar y dibujar.
    const sr = FourTune.sampleRate;
    const maxBin = Math.min(mag.length, Math.round((maxFreq * FRAME) / sr));
    let peak = 1e-9, peakBin = 0;
    for (let k = 1; k < maxBin; k++) { if (mag[k] > peak) { peak = mag[k]; peakBin = k; } }

    const drawH = h - 16;
    // ejes de frecuencia
    ctx.font = '10px JetBrains Mono'; ctx.textAlign = 'center';
    [220, 440, 880, 1320, 1760].forEach(f => {
      if (f > maxFreq) return;
      const x = (f / maxFreq) * w;
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h - 14); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillText(f >= 1000 ? (f / 1000).toFixed(1) + 'k' : f, x, h - 3);
    });

    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, palette[0]); grad.addColorStop(1, palette[1]);
    ctx.beginPath(); ctx.moveTo(0, drawH);
    for (let x = 0; x <= w; x++) {
      const bin = Math.max(1, Math.floor((x / w) * maxBin));
      const v = Math.min(1, mag[bin] / peak);
      ctx.lineTo(x, drawH - v * drawH);
    }
    ctx.lineTo(w, drawH); ctx.closePath();
    const fg = ctx.createLinearGradient(0, 0, 0, drawH);
    fg.addColorStop(0, 'rgba(94,155,255,0.4)'); fg.addColorStop(1, 'rgba(154,92,255,0.02)');
    ctx.fillStyle = fg; ctx.fill();
    ctx.beginPath();
    for (let x = 0; x <= w; x++) {
      const bin = Math.max(1, Math.floor((x / w) * maxBin));
      const v = Math.min(1, mag[bin] / peak);
      const y = drawH - v * drawH;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.shadowColor = palette[0]; ctx.shadowBlur = 8;
    ctx.stroke(); ctx.shadowBlur = 0;

    // pico dominante
    if (peakBin > 0) {
      const px = (peakBin / maxBin) * w;
      const py = drawH - Math.min(1, mag[peakBin] / peak) * drawH;
      ctx.fillStyle = '#22e08a'; ctx.shadowColor = '#22e08a'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      if (peakLabels) {
        const f = (peakBin * sr) / FRAME;
        ctx.fillStyle = '#22e08a'; ctx.font = '600 11px JetBrains Mono';
        ctx.fillText(Math.round(f) + ' Hz', px, Math.max(12, py - 10));
      }
    }
  }, live);
  return <canvas ref={ref} style={{ width: '100%', height, display: 'block' }} />;
}
