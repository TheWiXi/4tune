/* ============================================================
   4Tune · Teoría musical — frecuencia ↔ nota ↔ cents
   ------------------------------------------------------------
   El sistema temperado divide la octava en 12 semitonos iguales.
   Tomando A4 = 440 Hz como referencia (número MIDI 69):

     n      = round( 12·log2(f/440) + 69 )      (nota MIDI más cercana)
     f_obj  = 440 · 2^((n-69)/12)               (frecuencia ideal de esa nota)
     cents  = 1200 · log2(f / f_obj)            (desviación; 100 cents = 1 semitono)

   ±5 cents se considera "afinado".
   ============================================================ */

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const A4 = 440;

/**
 * Convierte una frecuencia (Hz) a la nota más cercana.
 * @returns {null | {name, octave, midi, cents, target, freq, label}}
 */
export function freqToNote(freq) {
  if (!freq || freq <= 0) return null;
  const midiFloat = 12 * Math.log2(freq / A4) + 69;
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  const target = A4 * Math.pow(2, (midi - 69) / 12);
  return { name, octave, midi, cents, target, freq, label: name + octave };
}

/** Frecuencia ideal (Hz) de una nota dada por nombre y octava. */
export function noteToFreq(name, octave) {
  const idx = NOTE_NAMES.indexOf(name);
  if (idx < 0) return null;
  const midi = idx + (octave + 1) * 12;
  return A4 * Math.pow(2, (midi - 69) / 12);
}

/** Desviación en cents de `freq` respecto a la frecuencia objetivo `target`. */
export function centsBetween(freq, target) {
  if (freq <= 0 || target <= 0) return 0;
  return 1200 * Math.log2(freq / target);
}
