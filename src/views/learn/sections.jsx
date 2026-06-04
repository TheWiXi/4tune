import { useState, Fragment } from 'react';
import { useRaf } from '../../hooks/useRaf.js';
import { FourTune } from '../../audio/engine.js';
import { Icon, ICONS } from '../../components/Icon.jsx';
import { Waveform } from '../../components/viz/Waveform.jsx';
import { OwnFftSpectrum } from '../../components/viz/OwnFftSpectrum.jsx';
import { LevelMeter } from '../../components/viz/LevelMeter.jsx';
import { HarmonicSpectrum, HARM_COLORS, HARM_NAMES } from './HarmonicSpectrum.jsx';
import { FftCodeViewer } from './FftCodeViewer.jsx';

/* ============================================================
   Secciones del Modo Aprendizaje (01–05) + controles compartidos.
   Todo el dominio de la frecuencia se calcula con NUESTRA fft()
   (OwnFftSpectrum / HarmonicSpectrum); nada usa el AnalyserNode.
   ============================================================ */

/* ---- Control de fuente de señal (tono demo / micrófono) ---- */
export function SourceToggle({ mode, setMode, freq, setFreq, micError }) {
  const demos = [
    { f: 261.63, n: 'C4' }, { f: 329.63, n: 'E4' }, { f: 440, n: 'A4' }, { f: 523.25, n: 'C5' },
  ];
  return (
    <div className="glass" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', borderRadius: 'var(--r)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="eyebrow">Fuente de señal</span>
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-2)', padding: 4, borderRadius: 10, border: '1px solid var(--stroke)' }}>
          {[['synth', 'Tono demo'], ['mic', 'Micrófono']].map(([v, l]) => (
            <button key={v} onClick={() => setMode(v)} style={{
              border: 'none', cursor: 'pointer', padding: '7px 14px', borderRadius: 7, fontSize: 13, fontWeight: 600,
              fontFamily: 'var(--font-ui)', transition: 'all .2s',
              background: mode === v ? 'var(--grad)' : 'transparent',
              color: mode === v ? '#fff' : 'var(--muted)',
            }}>{l}</button>
          ))}
        </div>
      </div>
      {mode === 'synth' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="eyebrow">Nota</span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {demos.map(d => (
              <button key={d.n} onClick={() => setFreq(d.f)} className="mono" style={{
                border: '1px solid', borderColor: Math.abs(freq - d.f) < 0.5 ? 'var(--blue)' : 'var(--stroke-2)',
                background: Math.abs(freq - d.f) < 0.5 ? 'var(--grad-soft)' : 'var(--glass-2)',
                color: Math.abs(freq - d.f) < 0.5 ? 'var(--blue-bright)' : 'var(--muted)',
                cursor: 'pointer', padding: '7px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              }}>{d.n}<span style={{ fontSize: 10, opacity: .6, marginLeft: 5 }}>{Math.round(d.f)}Hz</span></button>
            ))}
          </div>
        </div>
      )}
      {mode === 'mic' && (
        <div className="chip" style={{ color: micError ? 'var(--red)' : 'var(--green)' }}>
          <span className="dot" style={{ boxShadow: '0 0 8px currentColor' }} />
          {micError ? 'Micrófono no disponible' : 'Micrófono activo — toca o canta'}
        </div>
      )}
    </div>
  );
}

/* ---- Contenedor de sección ---- */
function LearnSection({ num, kicker, title, children, id }) {
  return (
    <section id={id} style={{ scrollMarginTop: 90, marginBottom: 30 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
        <span className="section-num" style={{ fontSize: 14 }}>{num}</span>
        <div style={{ height: 1, width: 40, background: 'var(--stroke-2)' }} />
        <span className="eyebrow">{kicker}</span>
      </div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'clamp(26px,3vw,36px)', margin: '0 0 24px', letterSpacing: '-0.02em', maxWidth: 760, lineHeight: 1.1 }}>{title}</h2>
      {children}
    </section>
  );
}

/* ============================================================
   01 — Captura de audio
   ============================================================ */
function MicPulse({ active }) {
  return (
    <div style={{ position: 'relative', width: 40, height: 40, display: 'grid', placeItems: 'center' }}>
      {active && [0, 1].map(i => (
        <span key={i} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1.5px solid var(--blue)', animation: `pulseRing 1.8s ${i * 0.9}s infinite ease-out` }} />
      ))}
      <div style={{ width: 40, height: 40, borderRadius: '50%', background: active ? 'var(--grad)' : 'var(--glass-2)', border: '1px solid var(--stroke-2)', display: 'grid', placeItems: 'center', color: active ? '#fff' : 'var(--faint)', position: 'relative' }}>
        <Icon d={ICONS.mic} size={18} />
      </div>
    </div>
  );
}

function LiveStat({ label, kind }) {
  const [v, setV] = useState(0);
  useRaf(() => {
    if (kind === 'rms') setV(p => p * 0.7 + FourTune.getRMS() * 0.3);
    else if (kind === 'peak') {
      const buf = FourTune.getTimeDomain();
      let m = 0;
      for (let i = 0; i < buf.length; i++) { const a = Math.abs(buf[i]); if (a > m) m = a; }
      setV(p => Math.max(m, p * 0.92));
    }
  });
  const db = v > 0.0001 ? (20 * Math.log10(v)).toFixed(1) : '−∞';
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '10px 14px', borderRadius: 12, background: 'var(--glass)', border: '1px solid var(--stroke)' }}>
      <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{label}</span>
      <span className="mono" style={{ fontSize: 16, fontWeight: 600, color: 'var(--blue-bright)' }}>{db}<span style={{ fontSize: 11, color: 'var(--faint)', marginLeft: 3 }}>dB</span></span>
    </div>
  );
}

function SampleRateStat() {
  const sr = FourTune.sampleRate;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      <div style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--glass)', border: '1px solid var(--stroke)' }}>
        <div className="eyebrow" style={{ fontSize: 9.5 }}>Muestreo</div>
        <div className="mono" style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{(sr / 1000).toFixed(1)}<span style={{ fontSize: 10, color: 'var(--faint)' }}>kHz</span></div>
      </div>
      <div style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--glass)', border: '1px solid var(--stroke)' }}>
        <div className="eyebrow" style={{ fontSize: 9.5 }}>Nyquist</div>
        <div className="mono" style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{(sr / 2000).toFixed(1)}<span style={{ fontSize: 10, color: 'var(--faint)' }}>kHz</span></div>
      </div>
    </div>
  );
}

export function SecCapture({ mode, micError }) {
  return (
    <LearnSection id="sec-capture" num="01" kicker="Captura de audio" title="Todo empieza con una onda de presión en el aire">
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(240px,1fr)', gap: 20, alignItems: 'stretch' }} className="learn-grid">
        <div className="glass" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--stroke)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <MicPulse active={mode === 'mic' && !micError} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>Señal en el dominio del tiempo</div>
                <div style={{ color: 'var(--faint)', fontSize: 12.5 }}>Amplitud vs. tiempo · forma de onda cruda</div>
              </div>
            </div>
            <span className="chip mono"><span className="dot" style={{ background: 'var(--green)', boxShadow: '0 0 6px var(--green)' }} />LIVE</span>
          </div>
          <div style={{ padding: '8px 14px 14px' }}>
            <Waveform height={210} />
          </div>
        </div>
        <div className="glass" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="eyebrow">Parámetros de adquisición</div>
          <LiveStat label="Nivel de señal (RMS)" kind="rms" />
          <LiveStat label="Amplitud pico" kind="peak" />
          <div style={{ padding: '14px 16px', borderRadius: 'var(--r)', background: 'var(--glass)', border: '1px solid var(--stroke)' }}>
            <div className="eyebrow" style={{ fontSize: 10.5, marginBottom: 10 }}>Medidor de nivel</div>
            <LevelMeter />
          </div>
          <SampleRateStat />
          <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.6, margin: 0 }}>
            El micrófono convierte la presión sonora en voltaje, y el conversor A/D lo muestrea
            miles de veces por segundo. Esa secuencia de números es nuestra materia prima.
          </p>
        </div>
      </div>
    </LearnSection>
  );
}

/* ============================================================
   02 — FFT
   ============================================================ */
export function SecFFT() {
  return (
    <LearnSection id="sec-fft" num="02" kicker="Transformada de Fourier" title="La FFT reescribe la onda como una suma de frecuencias">
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)', gap: 16, alignItems: 'center' }} className="fft-grid">
        {/* dominio del tiempo */}
        <div className="glass" style={{ padding: 18 }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Dominio del tiempo</div>
          <div style={{ color: 'var(--faint)', fontSize: 12, marginBottom: 10 }}>x(t) — lo que entra</div>
          <Waveform height={150} color="#5e9bff" />
        </div>
        {/* flecha */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, minWidth: 90 }} className="fft-arrow">
          <div className="mono" style={{ fontSize: 13, color: 'var(--purple-br)', fontWeight: 600 }}>FFT</div>
          <svg width="80" height="34" viewBox="0 0 80 34">
            <defs><linearGradient id="arrG" x1="0" x2="1"><stop offset="0" stopColor="#3d7cff" /><stop offset="1" stopColor="#9a5cff" /></linearGradient></defs>
            <line x1="4" y1="17" x2="62" y2="17" stroke="url(#arrG)" strokeWidth="3" strokeLinecap="round">
              <animate attributeName="x2" values="20;62;62" dur="2s" repeatCount="indefinite" />
            </line>
            <path d="M58 9 L72 17 L58 25" fill="none" stroke="#9a5cff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="mono" style={{ fontSize: 10.5, color: 'var(--faint)', textAlign: 'center', lineHeight: 1.4 }}>O(N log N)<br />2048 pts</div>
        </div>
        {/* dominio de la frecuencia — NUESTRA fft() */}
        <div className="glass" style={{ padding: 18 }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Dominio de la frecuencia</div>
          <div style={{ color: 'var(--faint)', fontSize: 12, marginBottom: 10 }}>X(f) — energía por frecuencia</div>
          <OwnFftSpectrum height={150} maxFreq={2000} peakLabels />
        </div>
      </div>
      <div className="glass" style={{ marginTop: 16, padding: '20px 24px', display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(15px,2vw,20px)', color: 'var(--ink)', whiteSpace: 'nowrap' }}>
          X(k) = <span style={{ color: 'var(--purple-br)' }}>Σ</span> x(n)·e<sup style={{ color: 'var(--blue-bright)' }}>−j2πkn/N</sup>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6, margin: 0, flex: 1, minWidth: 260 }}>
          Cada barra mide cuánta energía contiene la señal en una frecuencia concreta. Donde aparece
          un <span style={{ color: 'var(--green)' }}>pico</span>, hay una frecuencia dominante: el primer paso para identificar la nota.
        </p>
      </div>
      <FftCodeViewer />
    </LearnSection>
  );
}

/* ============================================================
   03 — Armónicos
   ============================================================ */
export function SecHarmonics({ fundamental }) {
  const f = fundamental && fundamental > 0 ? fundamental : 440;
  return (
    <LearnSection id="sec-harm" num="03" kicker="Identificación de armónicos" title="Un instrumento no produce una sola frecuencia, sino una familia">
      <div className="glass" style={{ padding: '22px 24px 16px' }}>
        <HarmonicSpectrum fundamental={fundamental} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14, marginTop: 16 }}>
        {[1, 2, 3, 4].map(n => (
          <div key={n} style={{ padding: '16px 18px', borderRadius: 'var(--r)', background: 'var(--glass)', border: '1px solid var(--stroke)', borderLeft: `3px solid ${HARM_COLORS[n - 1]}` }}>
            <div style={{ fontSize: 12.5, color: HARM_COLORS[n - 1], fontWeight: 600, marginBottom: 6 }}>{HARM_NAMES[n - 1]}</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 600 }}>{Math.round(n * f)} <span style={{ fontSize: 12, color: 'var(--faint)' }}>Hz</span></div>
            <div style={{ fontSize: 11.5, color: 'var(--faint)', marginTop: 4 }}>{n}× la fundamental</div>
          </div>
        ))}
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 14.5, lineHeight: 1.65, marginTop: 18, maxWidth: 720 }}>
        Los armónicos son múltiplos enteros de la frecuencia fundamental y definen el <em>timbre</em>:
        por qué una guitarra y un violín tocando la misma nota suenan distintos. La FFT los separa con
        claridad, pero el <span style={{ color: HARM_COLORS[0] }}>pico más bajo y potente</span> suele ser
        la fundamental — la que determina la nota.
      </p>
    </LearnSection>
  );
}

/* ============================================================
   04 — Frecuencia → nota
   ============================================================ */
export function SecConversion() {
  const [freq, setFreq] = useState(440);
  const note = FourTune.freqToNote(freq) || { name: '—', octave: '', cents: 0, target: freq, label: '' };
  const table = [
    ['C4', 261.63], ['D4', 293.66], ['E4', 329.63], ['F4', 349.23],
    ['G4', 392.00], ['A4', 440.00], ['B4', 493.88], ['C5', 523.25],
  ];
  const centsAbs = Math.abs(note.cents);
  const status = centsAbs <= 5 ? ['Afinado', 'var(--green)'] : centsAbs <= 20 ? ['Cerca', 'var(--amber)'] : ['Desviado', 'var(--red)'];
  return (
    <LearnSection id="sec-conv" num="04" kicker="Frecuencia → nota" title="De un número en Hertz al nombre de una nota">
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: 20 }} className="learn-grid">
        {/* interactivo */}
        <div className="glass" style={{ padding: 26 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 6, flexWrap: 'wrap' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Arrastra la frecuencia</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span className="mono" style={{ fontSize: 38, fontWeight: 700, color: 'var(--blue-bright)' }}>{freq.toFixed(1)}</span>
                <span className="mono" style={{ fontSize: 16, color: 'var(--faint)' }}>Hz</span>
              </div>
            </div>
            <svg width="44" height="34" viewBox="0 0 44 34" style={{ alignSelf: 'center', opacity: .8 }}>
              <path d="M4 17 H30" stroke="var(--purple-br)" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M26 9 L38 17 L26 25" fill="none" stroke="var(--purple-br)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ textAlign: 'right' }}>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Nota más cercana</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, justifyContent: 'flex-end' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 44, fontWeight: 700, color: status[1], lineHeight: 1 }}>{note.name}</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--muted)' }}>{note.octave}</span>
              </div>
            </div>
          </div>
          <input type="range" min="80" max="1050" step="0.1" value={freq} onChange={e => setFreq(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: '#9a5cff', margin: '20px 0 8px' }} />
          {/* barra de cents */}
          <div style={{ position: 'relative', height: 40, marginTop: 10 }}>
            <div style={{ position: 'absolute', top: 18, left: 0, right: 0, height: 4, borderRadius: 4, background: 'linear-gradient(90deg, var(--red), var(--amber) 35%, var(--green) 50%, var(--amber) 65%, var(--red))', opacity: .6 }} />
            <div style={{ position: 'absolute', top: 8, left: '50%', width: 2, height: 24, background: 'var(--stroke-2)' }} />
            <div style={{ position: 'absolute', top: 6, left: `calc(50% + ${Math.max(-50, Math.min(50, note.cents)) / 50 * 48}%)`, transform: 'translateX(-50%)', transition: 'left .1s', textAlign: 'center' }}>
              <div style={{ width: 14, height: 14, borderRadius: '50%', background: status[1], boxShadow: `0 0 12px ${status[1]}`, margin: '0 auto' }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
            <span className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>objetivo {note.target.toFixed(2)} Hz</span>
            <span className="chip" style={{ color: status[1], borderColor: status[1] }}>
              <span className="dot" /> {note.cents > 0 ? '+' : ''}{note.cents} cents · {status[0]}
            </span>
          </div>
        </div>
        {/* fórmula + tabla */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass" style={{ padding: 20 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Fórmula utilizada</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, lineHeight: 2, color: 'var(--ink)' }}>
              n = round(12·log₂(<span style={{ color: 'var(--blue-bright)' }}>f</span> / 440) + 69)
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, lineHeight: 2, color: 'var(--muted)' }}>
              cents = 1200·log₂(<span style={{ color: 'var(--blue-bright)' }}>f</span> / f<sub>obj</sub>)
            </div>
            <p style={{ color: 'var(--faint)', fontSize: 12.5, lineHeight: 1.6, margin: '8px 0 0' }}>
              n es el número MIDI; 440 Hz es A4, la referencia estándar. El error se mide en cents (1/100 de semitono); ±5 cents se considera afinado.
            </p>
          </div>
          <div className="glass" style={{ padding: '16px 18px' }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Tabla de frecuencias (octava 4)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6 }}>
              {table.map(([n, hz]) => {
                const sel = note.label === n;
                return (
                  <button key={n} onClick={() => setFreq(hz)} style={{
                    border: '1px solid', borderColor: sel ? 'var(--blue)' : 'var(--stroke)', cursor: 'pointer',
                    background: sel ? 'var(--grad-soft)' : 'transparent', borderRadius: 8, padding: '7px 4px', textAlign: 'center',
                  }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: sel ? 'var(--blue-bright)' : 'var(--ink)' }}>{n}</div>
                    <div className="mono" style={{ fontSize: 10.5, color: 'var(--faint)' }}>{hz}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </LearnSection>
  );
}

/* ============================================================
   05 — ¿Por qué funciona?
   ============================================================ */
export function SecWhy({ go }) {
  const [active, setActive] = useState(0);
  const steps = [
    { t: 'Onda sonora', c: '#5e9bff', d: 'Un instrumento vibra y comprime el aire. Esa vibración periódica viaja como una onda de presión hasta el micrófono.' },
    { t: 'Frecuencia', c: '#7d8bff', d: 'La velocidad de la vibración —ciclos por segundo, en Hertz— determina qué tan aguda o grave percibimos la nota.' },
    { t: 'Armónicos', c: '#9a5cff', d: 'La onda real es la suma de la fundamental y sus múltiplos enteros. Esa mezcla da el timbre característico de cada instrumento.' },
    { t: 'FFT', c: '#b98bff', d: 'La Transformada Rápida de Fourier descompone la onda en sus frecuencias individuales en O(N·log N), revelando dónde está la energía.' },
    { t: 'Nota', c: '#22e08a', d: 'Tomamos la frecuencia fundamental dominante y la convertimos al nombre de la nota más cercana, midiendo la desviación en cents.' },
  ];
  return (
    <LearnSection id="sec-why" num="05" kicker="¿Por qué funciona?" title="El recorrido completo, del aire al nombre de la nota">
      <div className="glass" style={{ padding: '28px 26px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {steps.map((s, i) => (
            <Fragment key={i}>
              <button onClick={() => setActive(i)} style={{
                background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, flex: '0 0 auto',
              }}>
                <div style={{
                  width: 58, height: 58, borderRadius: 16, display: 'grid', placeItems: 'center',
                  background: active === i ? `linear-gradient(135deg, ${s.c}, ${s.c}99)` : 'var(--glass-2)',
                  border: `1px solid ${active === i ? s.c : 'var(--stroke-2)'}`,
                  color: active === i ? '#fff' : s.c, boxShadow: active === i ? `0 0 24px -6px ${s.c}` : 'none',
                  transition: 'all .25s', transform: active === i ? 'scale(1.08)' : 'scale(1)',
                  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22,
                }}>{i + 1}</div>
                <span style={{ fontSize: 13, fontWeight: 600, color: active === i ? s.c : 'var(--muted)' }}>{s.t}</span>
              </button>
              {i < steps.length - 1 && (
                <div style={{ flex: 1, height: 2, minWidth: 20, background: 'var(--stroke-2)', position: 'relative', top: -14, borderRadius: 2 }} />
              )}
            </Fragment>
          ))}
        </div>
        <div key={active} className="fade-up" style={{ marginTop: 26, padding: '22px 24px', borderRadius: 'var(--r)', background: 'var(--glass)', border: '1px solid var(--stroke)', borderLeft: `3px solid ${steps[active].c}` }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 20, color: steps[active].c, marginBottom: 8 }}>
            {active + 1}. {steps[active].t}
          </div>
          <p style={{ color: 'var(--ink)', fontSize: 15.5, lineHeight: 1.7, margin: 0, maxWidth: 760, opacity: .9 }}>{steps[active].d}</p>
        </div>
      </div>
      <div style={{ textAlign: 'center', marginTop: 40 }}>
        <p style={{ color: 'var(--muted)', fontSize: 16, marginBottom: 18 }}>¿Listo para ponerlo en práctica?</p>
        <button className="btn btn-primary" style={{ fontSize: 16, padding: '15px 30px' }} onClick={() => go && go('tuner')}>
          Abrir Afinador Profesional <Icon d={ICONS.arrowR} size={18} />
        </button>
      </div>
    </LearnSection>
  );
}
