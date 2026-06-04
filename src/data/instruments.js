/* 4Tune · Definición de instrumentos (afinaciones estándar) */
export const INSTRUMENTS = [
  {
    id: 'guitarra', name: 'Guitarra', tuning: 'Standard · EADGBE', icon: 'guitar',
    strings: [
      { label: 'E2', name: 'E', octave: 2, freq: 82.41 },
      { label: 'A2', name: 'A', octave: 2, freq: 110.00 },
      { label: 'D3', name: 'D', octave: 3, freq: 146.83 },
      { label: 'G3', name: 'G', octave: 3, freq: 196.00 },
      { label: 'B3', name: 'B', octave: 3, freq: 246.94 },
      { label: 'E4', name: 'E', octave: 4, freq: 329.63 },
    ],
  },
  {
    id: 'ukelele', name: 'Ukelele', tuning: 'Standard · GCEA', icon: 'uke',
    strings: [
      { label: 'G4', name: 'G', octave: 4, freq: 392.00 },
      { label: 'C4', name: 'C', octave: 4, freq: 261.63 },
      { label: 'E4', name: 'E', octave: 4, freq: 329.63 },
      { label: 'A4', name: 'A', octave: 4, freq: 440.00 },
    ],
  },
  {
    id: 'bajo', name: 'Bajo', tuning: 'Standard · EADG', icon: 'bass',
    strings: [
      { label: 'E1', name: 'E', octave: 1, freq: 41.20 },
      { label: 'A1', name: 'A', octave: 1, freq: 55.00 },
      { label: 'D2', name: 'D', octave: 2, freq: 73.42 },
      { label: 'G2', name: 'G', octave: 2, freq: 98.00 },
    ],
  },
];
