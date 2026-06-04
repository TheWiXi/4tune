/* ============================================================
   4Tune · Detección de tono (pitch) — HECHO A MANO
   ------------------------------------------------------------
   Encontrar la frecuencia fundamental f0 (la que define la nota)
   es el "core" del afinador y va programado sin librerías.

   Se combinan dos técnicas clásicas de DSP:

   1) AUTOCORRELACIÓN en el dominio del tiempo. La autocorrelación
      r(τ)=Σ x(n)·x(n+τ) es máxima cuando el desfase τ coincide con
      el período de la señal. El primer máximo tras el lóbulo central
      da el período T0; entonces f0 = sampleRate / T0. Es muy robusta
      en cuerdas graves (E2, bajo) donde la fundamental es débil frente
      a los armónicos.

   2) HPS (Harmonic Product Spectrum) sobre nuestra FFT propia.
      Multiplica el espectro consigo mismo "comprimido" 2x, 3x, ...
      Los armónicos refuerzan la fundamental, que sobresale como el
      máximo del producto. Sirve de verificación cruzada.

   `detectPitch()` usa autocorrelación como método principal y devuelve
   también una medida de "claridad" (qué tan periódica es la señal).
   ============================================================ */

import { fft } from './fourier.js';

/**
 * Detección de tono por autocorrelación con interpolación parabólica.
 * @param {Float32Array} buf   muestras en el dominio del tiempo (-1..1)
 * @param {number} sampleRate  Hz
 * @returns {{freq:number, clarity:number, rms:number}}  freq=-1 si no hay tono
 */
export function autocorrelate(buf, sampleRate) {
  const SIZE = Math.min(2048, buf.length);
  const b0 = buf.subarray(0, SIZE);

  // Nivel de señal (RMS). Si es muy bajo, no hay nota que detectar.
  let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += b0[i] * b0[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.008) return { freq: -1, clarity: 0, rms };

  // Recorte de bordes de baja amplitud para limpiar el cálculo.
  let r1 = 0, r2 = SIZE - 1;
  const thres = 0.2;
  for (let i = 0; i < SIZE / 2; i++) { if (Math.abs(b0[i]) < thres) { r1 = i; break; } }
  for (let i = 1; i < SIZE / 2; i++) { if (Math.abs(b0[SIZE - i]) < thres) { r2 = SIZE - i; break; } }
  const b = b0.subarray(r1, r2);
  const n = b.length;

  // Autocorrelación r(τ) = Σ x(j)·x(j+τ)
  const c = new Float32Array(n);
  for (let tau = 0; tau < n; tau++) {
    let s = 0;
    for (let j = 0; j < n - tau; j++) s += b[j] * b[j + tau];
    c[tau] = s;
  }

  // Saltamos el lóbulo central decreciente, luego buscamos el máximo.
  let d = 0;
  while (d < n - 1 && c[d] > c[d + 1]) d++;
  let maxval = -1, maxpos = -1;
  for (let i = d; i < n; i++) { if (c[i] > maxval) { maxval = c[i]; maxpos = i; } }
  if (maxpos <= 0) return { freq: -1, clarity: 0, rms };

  // Interpolación parabólica alrededor del pico para precisión sub-muestra.
  let T0 = maxpos;
  const x1 = c[T0 - 1] || 0, x2 = c[T0], x3 = c[T0 + 1] || 0;
  const a = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
  if (a) T0 = T0 - bb / (2 * a);

  const freq = sampleRate / T0;
  const clarity = c[0] > 0 ? Math.max(0, Math.min(1, maxval / c[0])) : 0;
  if (freq < 25 || freq > 5000) return { freq: -1, clarity, rms };
  return { freq, clarity, rms };
}

/**
 * Harmonic Product Spectrum sobre la FFT propia.
 * @param {Float32Array} buf   muestras de tiempo (longitud potencia de 2)
 * @param {number} sampleRate  Hz
 * @param {number} harmonics   nº de armónicos a multiplicar (def. 5)
 * @returns {number} frecuencia fundamental estimada (Hz), o -1
 */
export function hps(buf, sampleRate, harmonics = 5) {
  const N = buf.length;
  if ((N & (N - 1)) !== 0) return -1; // requiere potencia de 2
  const re = Float32Array.from(buf);
  const im = new Float32Array(N);
  fft(re, im);
  const half = N >> 1;
  const mag = new Float32Array(half);
  for (let k = 0; k < half; k++) mag[k] = Math.hypot(re[k], im[k]);

  // Producto de versiones decimadas del espectro.
  const hpsArr = Float32Array.from(mag);
  for (let h = 2; h <= harmonics; h++) {
    for (let k = 0; k < Math.floor(half / h); k++) {
      hpsArr[k] *= mag[k * h];
    }
  }
  // Buscamos el pico, ignorando los primeros bins (DC / muy graves).
  let peak = 0, peakVal = 0;
  const minBin = Math.max(1, Math.floor((40 * N) / sampleRate));
  for (let k = minBin; k < Math.floor(half / harmonics); k++) {
    if (hpsArr[k] > peakVal) { peakVal = hpsArr[k]; peak = k; }
  }
  if (peak === 0) return -1;
  return (peak * sampleRate) / N;
}

/**
 * Detección combinada: autocorrelación (principal) con HPS de respaldo.
 * La autocorrelación resuelve casi todos los casos; si falla (p. ej. la
 * fundamental es muy débil frente a los armónicos), recurrimos al HPS sobre
 * NUESTRA FFT. Solo intentamos el respaldo si hay señal suficiente (RMS),
 * para no "detectar" notas en el ruido/silencio.
 * @param {Float32Array} timeBuf  muestras de tiempo del engine de audio
 * @param {number} sampleRate
 * @returns {{freq:number, clarity:number, rms:number}}
 */
export function detectPitch(timeBuf, sampleRate) {
  const ac = autocorrelate(timeBuf, sampleRate);
  if (ac.freq > 0) return ac;

  // Respaldo HPS: requiere un bloque de longitud potencia de 2 y señal audible.
  if (ac.rms >= 0.008) {
    let N = 1;
    while (N * 2 <= timeBuf.length) N *= 2;
    const f = hps(timeBuf.subarray(0, N), sampleRate);
    if (f > 25 && f < 5000) return { freq: f, clarity: 0.5, rms: ac.rms };
  }
  return { freq: -1, clarity: 0, rms: ac.rms };
}
