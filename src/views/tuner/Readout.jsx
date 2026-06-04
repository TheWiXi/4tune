/* Lector central de nota + tarjeta de estado (portado de tuner1.jsx) */

export function TunerReadout({ tuner, listening }) {
  const note = tuner.note;
  const has = listening && tuner.freq > 0 && note;
  const centsAbs = has ? Math.abs(tuner.cents) : 0;
  const color = !has ? 'var(--faint)' : centsAbs <= 5 ? 'var(--green)' : centsAbs <= 18 ? 'var(--amber)' : 'var(--red)';
  const target = tuner.targetString;
  const diffHz = has && target ? (tuner.freq - target.freq) : (has ? tuner.freq - note.target : 0);
  return (
    <div style={{ textAlign: 'center' }}>
      <div className="eyebrow" style={{ marginBottom: 6 }}>Nota detectada</div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 6, lineHeight: 1 }}>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(90px,16vw,150px)', letterSpacing: '-0.04em', color, textShadow: has ? `0 0 60px ${color}66` : 'none', transition: 'color .2s' }}>
          {has ? note.name : '—'}
        </span>
        {has && <span style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'clamp(36px,6vw,56px)', color: 'var(--muted)' }}>{note.octave}</span>}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginTop: 10 }}>
        <div>
          <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 3 }}>Detectada</div>
          <div className="mono" style={{ fontSize: 19, fontWeight: 600 }}>{has ? tuner.freq.toFixed(1) : '––.–'}<span style={{ fontSize: 11, color: 'var(--faint)' }}> Hz</span></div>
        </div>
        <div style={{ width: 1, background: 'var(--stroke-2)' }} />
        <div>
          <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 3 }}>Objetivo</div>
          <div className="mono" style={{ fontSize: 19, fontWeight: 600, color: 'var(--blue-bright)' }}>{has && target ? target.freq.toFixed(1) : has ? note.target.toFixed(1) : '––.–'}<span style={{ fontSize: 11, color: 'var(--faint)' }}> Hz</span></div>
        </div>
        <div style={{ width: 1, background: 'var(--stroke-2)' }} />
        <div>
          <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 3 }}>Diferencia</div>
          <div className="mono" style={{ fontSize: 19, fontWeight: 600, color }}>{has ? (diffHz > 0 ? '+' : '') + diffHz.toFixed(1) : '+0.0'}<span style={{ fontSize: 11, color: 'var(--faint)' }}> Hz</span></div>
        </div>
      </div>
    </div>
  );
}

export function StatusCard({ tuner, listening }) {
  const has = listening && tuner.freq > 0;
  const c = has ? tuner.cents : 0;
  let state;
  if (!has) state = { label: 'Esperando señal…', color: 'var(--faint)', icon: '○', bg: 'var(--glass)' };
  else if (Math.abs(c) <= 5) state = { label: 'Afinado', color: 'var(--green)', icon: '●', bg: 'rgba(34,224,138,0.12)' };
  else if (Math.abs(c) <= 18) state = { label: 'Acercándose', color: 'var(--amber)', icon: '●', bg: 'rgba(255,194,75,0.12)' };
  else if (c < 0) state = { label: 'Muy grave', color: 'var(--red)', icon: '▼', bg: 'rgba(255,77,106,0.12)' };
  else state = { label: 'Muy agudo', color: 'var(--red)', icon: '▲', bg: 'rgba(255,77,106,0.12)' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', borderRadius: 'var(--r)', background: state.bg, border: `1px solid ${state.color}44`, transition: 'all .25s' }}>
      <div style={{ fontSize: 22, color: state.color, width: 28, textAlign: 'center' }}>{state.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 17, color: state.color }}>{state.label}</div>
        <div className="mono" style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{has ? `${c > 0 ? '+' : ''}${c} cents` : 'sin entrada de audio'}</div>
      </div>
      {has && Math.abs(c) > 5 && (
        <div style={{ fontSize: 12.5, color: 'var(--muted)', textAlign: 'right' }}>
          {c < 0 ? 'Tensa la cuerda' : 'Afloja la cuerda'}
        </div>
      )}
    </div>
  );
}
