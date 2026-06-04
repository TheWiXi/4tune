import { INSTRUMENTS } from '../../data/instruments.js';

/* Icono SVG por instrumento (portado del prototipo: tuner1.jsx) */
export function InstrumentIcon({ id, size = 44, color = 'currentColor' }) {
  const common = { width: size, height: size, viewBox: '0 0 48 48', fill: 'none', stroke: color, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (id === 'guitarra') return (
    <svg {...common}>
      <path d="M22 6 L22 24" /><circle cx="20" cy="33" r="9" /><circle cx="22" cy="34" r="3.2" />
      <path d="M19 6 h6 M19 9 h6" /><path d="M26 28 a8 8 0 0 1 2 5" />
    </svg>
  );
  if (id === 'ukelele') return (
    <svg {...common}>
      <path d="M24 7 L24 23" /><ellipse cx="22" cy="32" rx="8" ry="9" /><circle cx="22" cy="33" r="2.8" />
      <path d="M21 7 h6 M21 10 h6" />
    </svg>
  );
  if (id === 'bajo') return (
    <svg {...common}>
      <path d="M21 5 L21 25" /><path d="M18 5 h7 M18 8 h7 M18 11 h7" /><circle cx="19" cy="34" r="10" /><circle cx="21" cy="35" r="3" />
    </svg>
  );
  return null;
}

export function InstrumentSelector({ instrument, setInstrument }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
      {INSTRUMENTS.map(inst => {
        const sel = instrument.id === inst.id;
        return (
          <button key={inst.id} onClick={() => setInstrument(inst)} style={{
            cursor: 'pointer', textAlign: 'left', padding: '16px 16px 14px', borderRadius: 'var(--r)',
            background: sel ? 'var(--grad-soft)' : 'var(--glass)', border: '1px solid',
            borderColor: sel ? 'var(--purple)' : 'var(--stroke)', transition: 'all .22s',
            boxShadow: sel ? 'var(--glow-purple)' : 'none', position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ color: sel ? 'var(--purple-br)' : 'var(--muted)', marginBottom: 8 }}>
              <InstrumentIcon id={inst.id} size={38} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 15, color: sel ? '#fff' : 'var(--ink)' }}>{inst.name}</div>
            <div className="mono" style={{ fontSize: 10.5, color: 'var(--faint)', marginTop: 3 }}>{inst.tuning}</div>
          </button>
        );
      })}
    </div>
  );
}

/* Riel de cuerdas del instrumento. Contenedor con clase .string-rail para el responsive. */
export function StringRail({ instrument, targetString, freq }) {
  return (
    <div className="string-rail" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {instrument.strings.map(st => {
        const active = targetString && targetString.label === st.label;
        const cents = active && freq > 0 ? Math.round(1200 * Math.log2(freq / st.freq)) : null;
        const tuned = active && Math.abs(cents) <= 5;
        return (
          <div key={st.label} style={{
            flex: '1 1 0', minWidth: 56, padding: '11px 8px', borderRadius: 12, textAlign: 'center',
            background: active ? (tuned ? 'rgba(34,224,138,0.14)' : 'var(--grad-soft)') : 'var(--glass)',
            border: '1px solid', borderColor: tuned ? 'var(--green)' : active ? 'var(--purple)' : 'var(--stroke)',
            transition: 'all .2s', boxShadow: tuned ? 'var(--glow-green)' : 'none',
          }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: tuned ? 'var(--green)' : active ? '#fff' : 'var(--ink)' }}>{st.name}<span style={{ fontSize: 11, color: 'var(--faint)' }}>{st.octave}</span></div>
            <div className="mono" style={{ fontSize: 9.5, color: 'var(--faint)', marginTop: 2 }}>{st.freq.toFixed(1)}</div>
          </div>
        );
      })}
    </div>
  );
}
