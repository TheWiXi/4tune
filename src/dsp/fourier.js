/**
 * DFT directa (Discrete Fourier Transform), O(N^2).
 *
 * Definición:  X(k) = Σ_{n=0}^{N-1} x(n) · e^(-j·2π·k·n/N)
 *
 * Usando la identidad de Euler  e^(-jθ) = cos(θ) - j·sin(θ),
 * separamos cada bin X(k) en parte real e imaginaria:
 *     Re X(k) = Σ x(n)·cos(2π·k·n/N)
 *     Im X(k) = -Σ x(n)·sin(2π·k·n/N)
 *
 * @param {Float32Array|number[]} real  señal de entrada (N muestras reales)
 * @returns {{re: Float32Array, im: Float32Array}} espectro complejo
 */
export function dft(real) {
  const N = real.length;
  const re = new Float32Array(N);
  const im = new Float32Array(N);
  for (let k = 0; k < N; k++) {        // por cada frecuencia/bin k
    let sumRe = 0, sumIm = 0;
    for (let n = 0; n < N; n++) {       // acumulamos el aporte de cada muestra n
      const angle = (2 * Math.PI * k * n) / N;
      sumRe += real[n] * Math.cos(angle);
      sumIm -= real[n] * Math.sin(angle);
    }
    re[k] = sumRe;
    im[k] = sumIm;
  }
  return { re, im };
}

/**
 * FFT radix-2 de Cooley-Tukey, iterativa, in-place. O(N·log₂N).
 *
 * Idea: la DFT de N puntos se descompone recursivamente en dos DFT de
 * N/2 (índices pares e impares). En su forma iterativa, esto equivale a:
 *   1) Reordenar la entrada por "bit-reversal".
 *   2) Combinar bloques de tamaño 2, 4, 8, ... N con "mariposas"
 *      (butterflies) que reutilizan los factores de giro (twiddles)
 *      W = e^(-j·2π/len).
 *
 * Modifica los arreglos re/im EN SITIO (in-place). N debe ser potencia de 2.
 *
 * @param {Float32Array} re  parte real (entrada/salida)
 * @param {Float32Array} im  parte imaginaria (entrada/salida; ceros si la señal es real)
 */
export function fft(re, im) {
  const N = re.length;
  if (N <= 1) return;
  if ((N & (N - 1)) !== 0) {
    throw new Error('fft(): N debe ser potencia de 2, recibido ' + N);
  }

  // --- Paso 1: permutación por inversión de bits (bit-reversal) ---
  // Reordenamos las muestras al orden que necesita el algoritmo iterativo.
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;  // "suma con acarreo" en binario invertido
    j ^= bit;
    if (i < j) {                          // intercambiamos las muestras i <-> j
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }

  // --- Paso 2: mariposas por etapas (len = 2, 4, 8, ..., N) ---
  for (let len = 2; len <= N; len <<= 1) {
    const ang = (-2 * Math.PI) / len;     // ángulo del factor de giro de esta etapa
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < N; i += len) {    // por cada bloque de tamaño len
      let wRe = 1, wIm = 0;               // W^0 = 1
      for (let k = 0; k < len / 2; k++) { // mitad inferior vs mitad superior
        const uRe = re[i + k];
        const uIm = im[i + k];
        // v = W · x[i+k+len/2]   (multiplicación compleja)
        const tRe = re[i + k + len / 2];
        const tIm = im[i + k + len / 2];
        const vRe = tRe * wRe - tIm * wIm;
        const vIm = tRe * wIm + tIm * wRe;
        // mariposa: salidas suma y diferencia
        re[i + k] = uRe + vRe;
        im[i + k] = uIm + vIm;
        re[i + k + len / 2] = uRe - vRe;
        im[i + k + len / 2] = uIm - vIm;
        // avanzamos el factor de giro: W = W · Wlen
        const nwRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nwRe;
      }
    }
  }
}

/**
 * Magnitud del espectro: |X(k)| = sqrt(re^2 + im^2).
 * Solo tiene sentido la primera mitad (0 .. N/2) por simetría de señales reales.
 * @returns {Float32Array} magnitudes (longitud N/2 + 1)
 */
export function magnitude(re, im) {
  const half = (re.length >> 1) + 1;
  const mag = new Float32Array(half);
  for (let k = 0; k < half; k++) {
    mag[k] = Math.hypot(re[k], im[k]);
  }
  return mag;
}

/**
 * Magnitud en decibeles: 20·log10(|X(k)| + ε). ε evita log(0).
 */
export function magnitudeDb(re, im) {
  const mag = magnitude(re, im);
  const out = new Float32Array(mag.length);
  for (let k = 0; k < mag.length; k++) {
    out[k] = 20 * Math.log10(mag[k] + 1e-9);
  }
  return out;
}

/**
 * Conveniencia: calcula el espectro de magnitud de una señal real usando la
 * FFT propia (copia la entrada para no mutarla y rellena im con ceros).
 * @param {Float32Array|number[]} real  N muestras (N potencia de 2)
 * @returns {Float32Array} magnitudes (N/2 + 1)
 */
export function spectrumMagnitude(real) {
  const N = real.length;
  const re = Float32Array.from(real);
  const im = new Float32Array(N);
  fft(re, im);
  return magnitude(re, im);
}
