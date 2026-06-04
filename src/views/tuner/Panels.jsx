import { useState, useEffect } from 'react';
import { Icon, ICONS } from '../../components/Icon.jsx';
import { FourTune } from '../../audio/engine.js';

/* Historial de afinación + métricas (portado de tuner2.jsx) */
export function HistoryPanel({ history, stability, accuracy }) {
  return (
    <div className="glass" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="eyebrow">Historial de afinación</div>
        <span className="chip mono" style={{ fontSize: 10.5 }}><span className="dot" style={{ background: 'var(--green)' }} />{history.length}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Metric label="Estabilidad" value={stability} suffix="%" color="var(--blue-bright)" />
        <Metric label="Precisión" value={accuracy} suffix="%" color="var(--green)" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {history.length === 0 && (
          <div style={{ color: 'var(--faint)', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>
            Toca una cuerda para registrar notas
          </div>
        )}
        {history.slice(0, 7).map((h, i) => {
          const tuned = Math.abs(h.cents) <= 5;
          const color = tuned ? 'var(--green)' : Math.abs(h.cents) <= 18 ? 'var(--amber)' : 'var(--red)';
          return (
            <div key={h.id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px', borderRadius: 11,
              background: 'var(--glass)', border: '1px solid var(--stroke)', opacity: 1 - i * 0.1,
            }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, width: 38, color }}>{h.note}</div>
              <div className="mono" style={{ fontSize: 12.5, color: 'var(--muted)', flex: 1 }}>{h.freq.toFixed(1)} Hz</div>
              <div style={{ width: 70 }}>
                <div style={{ height: 4, borderRadius: 4, background: 'var(--stroke)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: -2, left: '50%', width: 1, height: 8, background: 'var(--faint-2)' }} />
                  <div style={{ position: 'absolute', top: 0, height: 4, borderRadius: 4, background: color, left: h.cents < 0 ? `${50 + Math.max(-50, h.cents) / 50 * 50}%` : '50%', right: h.cents >= 0 ? `${50 - Math.min(50, h.cents) / 50 * 50}%` : '50%' }} />
                </div>
              </div>
              <div className="mono" style={{ fontSize: 11, color, width: 42, textAlign: 'right' }}>{h.cents > 0 ? '+' : ''}{h.cents}¢</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Metric({ label, value, suffix, color }) {
  return (
    <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--glass)', border: '1px solid var(--stroke)' }}>
      <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
        <span className="mono" style={{ fontSize: 22, fontWeight: 600, color }}>{value}</span>
        <span className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>{suffix}</span>
      </div>
      <div style={{ height: 3, borderRadius: 3, background: 'var(--stroke)', marginTop: 8, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: 3, transition: 'width .4s' }} />
      </div>
    </div>
  );
}

export function TechDashboard({ tuner, listening, open, setOpen }) {
  const [, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(t => t + 1), 200); return () => clearInterval(id); }, []);
  const ft = FourTune;
  const rows = [
    ['FFT Size', ft.fftSize, 'pts'],
    ['Sample Rate', (ft.sampleRate / 1000).toFixed(1), 'kHz'],
    ['Resolución', ft.analyser ? (ft.sampleRate / ft.fftSize).toFixed(2) : '—', 'Hz/bin'],
    ['Frec. dominante', listening && tuner.freq > 0 ? tuner.freq.toFixed(2) : '—', 'Hz'],
    ['Nivel RMS', listening ? ft.getRMS().toFixed(4) : '0.0000', ''],
    ['Claridad', listening ? (tuner.clarity * 100).toFixed(0) : '0', '%'],
    ['T. proceso', ft.lastProcMs ? ft.lastProcMs.toFixed(2) : '—', 'ms'],
    ['Latencia est.', ft.ctx ? ((ft.fftSize / ft.sampleRate) * 1000).toFixed(1) : '—', 'ms'],
    ['Ventana', 'Autocorr', ''],
    ['A4 ref', '440', 'Hz'],
  ];
  return (
    <div className="glass" style={{ padding: 0, overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', padding: '16px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--ink)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, display: 'grid', placeItems: 'center', background: 'var(--grad-soft)', border: '1px solid var(--stroke-2)', color: 'var(--blue-bright)' }}>
            <Icon d={ICONS.wave} size={17} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 600, fontSize: 14.5 }}>Dashboard técnico · DSP</div>
            <div style={{ fontSize: 12, color: 'var(--faint)' }}>Parámetros de procesamiento en tiempo real</div>
          </div>
        </div>
        <div style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .25s', color: 'var(--muted)' }}>
          <Icon d={ICONS.chev} size={20} />
        </div>
      </button>
      {open && (
        <div className="fade-up" style={{ padding: '4px 20px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 10 }}>
          {rows.map(([k, v, u], i) => (
            <div key={i} style={{ padding: '12px 14px', borderRadius: 11, background: 'var(--bg-2)', border: '1px solid var(--stroke)' }}>
              <div className="eyebrow" style={{ fontSize: 9.5, marginBottom: 7 }}>{k}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                <span className="mono" style={{ fontSize: 17, fontWeight: 600, color: 'var(--blue-bright)' }}>{v}</span>
                {u && <span className="mono" style={{ fontSize: 10.5, color: 'var(--faint)' }}>{u}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
