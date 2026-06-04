/* ============================================================
   4Tune · Ventaneo (windowing) — HECHO A MANO
   ------------------------------------------------------------
   Antes de aplicar la FFT a un trozo finito de señal conviene
   multiplicarlo por una "ventana" que va suavemente a cero en
   los bordes. Esto reduce el "leakage" (fuga espectral) que
   aparece porque la FFT asume que el bloque se repite de forma
   periódica; los saltos en los extremos crearían frecuencias
   falsas.

   Usamos la ventana de Hann:  w(n) = 0.5·(1 - cos(2π·n/(N-1)))
   ============================================================ */

/** Devuelve un Float32Array con la ventana de Hann de longitud N. */
export function hann(N) {
  const w = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    w[n] = 0.5 * (1 - Math.cos((2 * Math.PI * n) / (N - 1)));
  }
  return w;
}

/** Multiplica `buf` por la ventana `win` (elemento a elemento) en un arreglo nuevo. */
export function applyWindow(buf, win) {
  const out = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = buf[i] * win[i];
  return out;
}
