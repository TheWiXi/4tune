import { useState } from 'react';

/* ============================================================
   FftCodeViewer — muestra el código REAL de nuestra fft()
   (copiado textualmente de src/dsp/fourier.js) dentro de un
   <pre> monoespaciado, con una explicación por bloques debajo.
   Es la evidencia, en el Modo Aprendizaje, de que la transformada
   está hecha a mano (Cooley-Tukey radix-2, O(N log N)).
   ============================================================ */

/* Código copiado tal cual de src/dsp/fourier.js (función fft). */
const FFT_SOURCE = `export function fft(re, im) {
  const N = re.length;
  if (N <= 1) return;
  if ((N & (N - 1)) !== 0) {
    throw new Error('fft(): N debe ser potencia de 2, recibido ' + N);
  }

  // --- Paso 1: permutación por inversión de bits (bit-reversal) ---
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }

  // --- Paso 2: mariposas por etapas (len = 2, 4, 8, ..., N) ---
  for (let len = 2; len <= N; len <<= 1) {
    const ang = (-2 * Math.PI) / len;     // factor de giro de la etapa
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < N; i += len) {
      let wRe = 1, wIm = 0;               // W^0 = 1
      for (let k = 0; k < len / 2; k++) {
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
}`;

const BLOCKS = [
  {
    c: '#5e9bff',
    t: 'Inversión de bits (bit-reversal)',
    d: 'Antes de combinar nada se reordena la entrada al orden que exige el algoritmo iterativo: la muestra del índice i pasa a la posición cuyo número binario es i leído al revés. Así las DFT pares e impares quedan contiguas en memoria.',
  },
  {
    c: '#9a5cff',
    t: 'Mariposas (butterflies)',
    d: 'Se combinan los datos en etapas de tamaño 2, 4, 8, … N. Cada par (u, v) produce dos salidas: la suma u + v y la diferencia u − v. Esa operación cruzada es la “mariposa” que da nombre al diagrama del algoritmo.',
  },
  {
    c: '#22e08a',
    t: 'Factores de giro (twiddles)',
    d: 'Cada etapa usa W = e^(−j·2π/len). Antes de cada mariposa multiplicamos la mitad superior por W (multiplicación compleja) y luego avanzamos W = W·Wlen, reutilizando los senos y cosenos en vez de recalcularlos.',
  },
  {
    c: '#ffc24b',
    t: 'Complejidad O(N·log₂N)',
    d: 'Hay log₂N etapas y cada una toca las N muestras una vez. Frente a la DFT directa O(N²), pasar de 4096² ≈ 16 millones de operaciones a 4096·12 ≈ 49 mil hace posible analizar el audio en tiempo real.',
  },
];

export function FftCodeViewer() {
  const [open, setOpen] = useState(true);
  return (
    <div className="glass" style={{ marginTop: 16, padding: 0, overflow: 'hidden' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 12, padding: '16px 20px', background: 'transparent', border: 'none',
          borderBottom: open ? '1px solid var(--stroke)' : 'none', cursor: 'pointer',
          color: 'var(--ink)', fontFamily: 'var(--font-ui)', textAlign: 'left',
        }}
      >
        <div>
          <div className="eyebrow" style={{ marginBottom: 4 }}>El código de verdad</div>
          <div style={{ fontWeight: 600, fontSize: 15 }}>
            Nuestra <span className="mono" style={{ color: 'var(--purple-br)' }}>fft()</span> — Cooley-Tukey radix-2, hecha a mano
          </div>
        </div>
        <span className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>{open ? 'ocultar ▲' : 'ver código ▼'}</span>
      </button>
      {open && (
        <div style={{ padding: '0 0 18px' }}>
          <pre
            className="mono"
            style={{
              margin: 0, padding: '18px 20px', overflowX: 'auto', fontSize: 12.5, lineHeight: 1.55,
              color: '#cdd6f4', background: 'rgba(4,6,12,0.55)', tabSize: 2,
              borderBottom: '1px solid var(--stroke)',
            }}
          >
            <code>{FFT_SOURCE}</code>
          </pre>
          <div style={{ padding: '18px 20px 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14 }}>
            {BLOCKS.map((b, i) => (
              <div
                key={i}
                style={{
                  padding: '14px 16px', borderRadius: 'var(--r)', background: 'var(--glass)',
                  border: '1px solid var(--stroke)', borderLeft: `3px solid ${b.c}`,
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 600, color: b.c, marginBottom: 6 }}>{b.t}</div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--muted)' }}>{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
