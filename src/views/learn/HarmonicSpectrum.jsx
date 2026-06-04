import { useRef, useEffect } from 'react';
import { useRaf } from '../../hooks/useRaf.js';
import { FourTune } from '../../audio/engine.js';
import { setupCanvas } from '../../components/viz/canvas.js';
import { fft, magnitude } from '../../dsp/fourier.js';
import { hann, applyWindow } from '../../dsp/window.js';

/* ============================================================
   Espectro de armónicos — calculado con NUESTRA fft() hecha a mano.
   ------------------------------------------------------------
   NO usa getByteFrequencyData / AnalyserNode: toma el buffer de
   tiempo, le aplica la ventana de Hann y nuestra fft(), y dibuja
   la magnitud. Encima superpone marcadores de la fundamental y
   sus 2.º/3.º/4.º armónicos.
   ============================================================ */
const FRAME = 2048; // potencia de 2

export const HARM_COLORS = ['#5e9bff', '#9a5cff', '#22e08a', '#ffc24b'];
export const HARM_NAMES = ['Fundamental', '2.º armónico', '3.º armónico', '4.º armónico'];

export function HarmonicSpectrum({ fundamental, live = true }) {
  const ref = useRef(null);
  const dims = useRef(null);
  const win = useRef(hann(FRAME));
  const f = fundamental && fundamental > 0 ? fundamental : 440;
  const maxFreq = Math.max(f * 4.7, 1100);

  useEffect(() => {
    const onResize = () => { if (ref.current) dims.current = setupCanvas(ref.current); };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useRaf(() => {
    if (!ref.current) return;
    if (!dims.current) dims.current = setupCanvas(ref.current);
    const d = dims.current;
    if (!d) return;
    const { ctx, w, h } = d;
    ctx.clearRect(0, 0, w, h);

    // 1) bloque del dominio del tiempo
    const time = FourTune.getTimeDomain();
    if (!time.length) return;
    const block = time.subarray(0, FRAME);
    if (block.length < FRAME) return;

    // 2) ventana de Hann + NUESTRA fft()
    const windowed = applyWindow(block, win.current);
    const re = Float32Array.from(windowed);
    const im = new Float32Array(FRAME);
    fft(re, im);                    // ← TRANSFORMADA HECHA A MANO
    const mag = magnitude(re, im);  // |X(k)|

    // 3) normalizar y dibujar relleno
    const sr = FourTune.sampleRate;
    const maxBin = Math.min(mag.length, Math.round((maxFreq * FRAME) / sr));
    let peak = 1e-9;
    for (let k = 1; k < maxBin; k++) { if (mag[k] > peak) peak = mag[k]; }

    const drawH = h - 4;
    ctx.beginPath();
    ctx.moveTo(0, drawH);
    for (let x = 0; x <= w; x++) {
      const bin = Math.max(1, Math.floor((x / w) * maxBin));
      const v = Math.min(1, mag[bin] / peak);
      ctx.lineTo(x, drawH - v * drawH * 0.95);
    }
    ctx.lineTo(w, drawH);
    ctx.closePath();
    const fg = ctx.createLinearGradient(0, 0, 0, drawH);
    fg.addColorStop(0, 'rgba(120,150,255,0.28)');
    fg.addColorStop(1, 'rgba(120,150,255,0.02)');
    ctx.fillStyle = fg;
    ctx.fill();
  }, live);

  return (
    <div style={{ position: 'relative' }}>
      <canvas ref={ref} style={{ width: '100%', height: 230, display: 'block' }} />
      {/* marcadores de armónicos */}
      {[1, 2, 3, 4].map(n => {
        const left = Math.min(96, (n * f / maxFreq) * 100);
        const color = HARM_COLORS[n - 1];
        return (
          <div
            key={n}
            style={{
              position: 'absolute', top: 0, bottom: 0, left: `${left}%`, transform: 'translateX(-50%)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none',
            }}
          >
            <div
              style={{
                background: 'rgba(8,10,16,0.85)', border: `1px solid ${color}`, borderRadius: 8,
                padding: '5px 9px', boxShadow: `0 0 16px -4px ${color}`, textAlign: 'center',
                whiteSpace: 'nowrap', animation: 'floaty 3.5s ease-in-out infinite', animationDelay: `${n * 0.3}s`,
              }}
            >
              <div style={{ fontSize: 10.5, color, fontWeight: 600, fontFamily: 'var(--font-ui)' }}>{HARM_NAMES[n - 1]}</div>
              <div className="mono" style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>
                {Math.round(n * f)} <span style={{ fontSize: 9, color: 'var(--faint)' }}>Hz</span>
              </div>
            </div>
            <div style={{ flex: 1, width: 2, background: `linear-gradient(${color}, transparent)`, opacity: 0.6, marginTop: 4 }} />
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: color, boxShadow: `0 0 10px ${color}`, marginBottom: 2 }} />
          </div>
        );
      })}
    </div>
  );
}
