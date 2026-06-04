import { describe, it, expect } from 'vitest';
import { dft, fft, magnitude, spectrumMagnitude } from './fourier.js';

// Genera N muestras de un seno de frecuencia `freq` Hz muestreado a `sr` Hz.
function sine(N, freq, sr, amp = 1) {
  const x = new Float32Array(N);
  for (let n = 0; n < N; n++) x[n] = amp * Math.sin((2 * Math.PI * freq * n) / sr);
  return x;
}

describe('FFT hecha a mano', () => {
  it('coincide con la DFT directa (±1e-4)', () => {
    const N = 64;
    const x = sine(N, 4, N); // 4 ciclos en la ventana
    const ref = dft(x);
    const re = Float32Array.from(x);
    const im = new Float32Array(N);
    fft(re, im);
    for (let k = 0; k < N; k++) {
      expect(Math.abs(re[k] - ref.re[k])).toBeLessThan(1e-4);
      expect(Math.abs(im[k] - ref.im[k])).toBeLessThan(1e-4);
    }
  });

  it('ubica el pico en el bin correcto para un seno puro', () => {
    const N = 1024;
    const sr = 8192;        // Hz
    const freq = 440;       // A4
    const x = sine(N, freq, sr);
    const mag = spectrumMagnitude(x);
    // bin teórico = freq * N / sr
    const expectedBin = Math.round((freq * N) / sr);
    let peakBin = 0, peakVal = -1;
    for (let k = 1; k < mag.length; k++) {
      if (mag[k] > peakVal) { peakVal = mag[k]; peakBin = k; }
    }
    expect(Math.abs(peakBin - expectedBin)).toBeLessThanOrEqual(1);
  });

  it('lanza error si N no es potencia de 2', () => {
    const re = new Float32Array(3);
    const im = new Float32Array(3);
    expect(() => fft(re, im)).toThrow();
  });

  it('magnitude devuelve N/2 + 1 valores', () => {
    const N = 32;
    const re = new Float32Array(N);
    const im = new Float32Array(N);
    expect(magnitude(re, im).length).toBe(N / 2 + 1);
  });
});
