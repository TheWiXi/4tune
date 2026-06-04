import { useState, useRef, useEffect } from 'react';
import { FourTune } from '../audio/engine.js';

/* Estado de tono en vivo. Cada `intervalMs` corre la detección de tono
   (NUESTRO algoritmo en dsp/pitch.js), suaviza la frecuencia y los cents,
   y —si se pasa un instrumento— engancha a la cuerda objetivo más cercana. */
export function useTuner({ active, instrument = null, intervalMs = 60 }) {
  const [state, setState] = useState({ freq: -1, note: null, cents: 0, rms: 0, clarity: 0, targetString: null });
  const smooth = useRef({ freq: -1, cents: 0 });

  useEffect(() => {
    if (!active) return;
    let alive = true;
    const tick = () => {
      if (!alive) return;
      const res = FourTune.detectPitch();
      if (res && res.freq > 0) {
        const s = smooth.current;
        s.freq = s.freq < 0 ? res.freq : s.freq * 0.6 + res.freq * 0.4;
        const note = FourTune.freqToNote(s.freq);
        let targetString = null, cents = note ? note.cents : 0;
        if (instrument && note) {
          let best = null, bestDiff = Infinity;
          instrument.strings.forEach(st => {
            const diff = Math.abs(1200 * Math.log2(s.freq / st.freq));
            if (diff < bestDiff) { bestDiff = diff; best = st; }
          });
          targetString = best;
          if (best) cents = Math.round(1200 * Math.log2(s.freq / best.freq));
        }
        s.cents = s.cents * 0.5 + cents * 0.5;
        setState({ freq: s.freq, note, cents: Math.round(s.cents), rms: res.rms, clarity: res.clarity, targetString });
      } else {
        smooth.current.freq = -1;
        setState(p => ({ ...p, freq: -1, rms: res ? res.rms : 0, clarity: 0 }));
      }
    };
    const id = setInterval(tick, intervalMs);
    return () => { alive = false; clearInterval(id); };
  }, [active, instrument, intervalMs]);

  return state;
}
