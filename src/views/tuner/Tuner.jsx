import { useState, useRef, useEffect, useCallback } from 'react';
import { FourTune } from '../../audio/engine.js';
import { useTuner } from '../../hooks/useTuner.js';
import { Icon, ICONS } from '../../components/Icon.jsx';
import { Spectrum } from '../../components/viz/Spectrum.jsx';
import { Waveform } from '../../components/viz/Waveform.jsx';
import { TuningGauge } from '../../components/viz/TuningGauge.jsx';
import { INSTRUMENTS } from '../../data/instruments.js';
import { InstrumentSelector, StringRail } from './InstrumentSelector.jsx';
import { TunerReadout, StatusCard } from './Readout.jsx';
import { HistoryPanel, TechDashboard } from './Panels.jsx';

/* ============================================================
   4Tune — Afinador Profesional (root). Portado de tuner.jsx.
   La nota proviene de useTuner (DSP propio); el Spectrum
   grande usa AnalyserNode solo para visualizar.
   ============================================================ */
export function Tuner({ go }) {
  const [instrument, setInstrument] = useState(INSTRUMENTS[0]);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState(false);
  const [dashOpen, setDashOpen] = useState(true);
  const [history, setHistory] = useState([]);
  const [stability, setStability] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const recentCents = useRef([]);
  const lastLog = useRef({ note: null, t: 0 });

  const tuner = useTuner({ active: listening, instrument });

  const startListening = useCallback(async () => {
    FourTune.ensureCtx();
    const r = await FourTune.initMic();
    if (r.ok) { setListening(true); setMicError(false); }
    else { setMicError(true); setListening(false); }
  }, []);

  const stopListening = useCallback(() => { setListening(false); FourTune.stop(); }, []);
  useEffect(() => () => FourTune.stop(), []);

  // log de historial + cálculo de estabilidad/precisión
  useEffect(() => {
    if (!listening || tuner.freq <= 0 || !tuner.note || !tuner.targetString) return;
    const now = performance.now();
    recentCents.current.push(tuner.cents);
    if (recentCents.current.length > 30) recentCents.current.shift();
    const arr = recentCents.current;
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const variance = arr.reduce((a, b) => a + (b - mean) ** 2, 0) / arr.length;
    const std = Math.sqrt(variance);
    setStability(Math.round(Math.max(0, Math.min(100, 100 - std * 4))));
    setAccuracy(Math.round(Math.max(0, Math.min(100, 100 - Math.abs(tuner.cents) * 2.2))));
    const label = tuner.targetString.label;
    if (label !== lastLog.current.note || now - lastLog.current.t > 1400) {
      lastLog.current = { note: label, t: now };
      setHistory(h => [{ id: now + Math.random(), note: tuner.note.name, octave: tuner.note.octave, freq: tuner.freq, cents: tuner.cents }, ...h].slice(0, 24));
    }
  }, [tuner, listening]);

  return (
    <div className="wrap" style={{ paddingTop: 30, paddingBottom: 80 }}>
      <div className="fade-up" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 22, flexWrap: 'wrap' }}>
        <div>
          <div className="chip" style={{ color: 'var(--purple-br)', marginBottom: 12 }}>
            <Icon d={ICONS.mic} size={14} /> Afinador Profesional
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(28px,3.5vw,40px)', margin: 0, letterSpacing: '-0.025em' }}>
            Afinación en tiempo real
          </h1>
        </div>
        <button className={'btn ' + (listening ? 'btn-ghost' : 'btn-primary')} onClick={listening ? stopListening : startListening} style={{ fontSize: 15 }}>
          {listening ? <><span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--red)', boxShadow: '0 0 8px var(--red)', display: 'inline-block' }} /> Detener</> : <><Icon d={ICONS.mic} size={17} /> Activar micrófono</>}
        </button>
      </div>

      {micError && (
        <div className="glass" style={{ padding: '14px 18px', marginBottom: 18, borderColor: 'var(--red-dk)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: 'var(--red)', fontSize: 18 }}>⚠</span>
          <span style={{ fontSize: 14, color: 'var(--muted)' }}>No se pudo acceder al micrófono. Revisa los permisos del navegador e inténtalo de nuevo.</span>
        </div>
      )}

      {/* Selector de instrumento */}
      <div className="fade-up" style={{ marginBottom: 18, animationDelay: '.05s' }}>
        <div className="eyebrow" style={{ marginBottom: 12 }}>Selecciona tu instrumento</div>
        <InstrumentSelector instrument={instrument} setInstrument={setInstrument} />
      </div>

      {/* Grid principal */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.55fr) minmax(300px,1fr)', gap: 18, alignItems: 'start' }} className="tuner-grid">
        {/* Columna IZQUIERDA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* panel central */}
          <div className="glass fade-up" style={{ padding: '30px 28px', animationDelay: '.1s' }}>
            <TunerReadout tuner={tuner} listening={listening} />
            <div style={{ maxWidth: 440, margin: '18px auto 0' }}>
              <TuningGauge cents={listening && tuner.freq > 0 ? tuner.cents : 0} active={listening && tuner.freq > 0} />
            </div>
            <div style={{ marginTop: 8 }}>
              <StatusCard tuner={tuner} listening={listening} />
            </div>
            <div style={{ marginTop: 16 }}>
              <div className="eyebrow" style={{ marginBottom: 10 }}>Cuerdas · {instrument.tuning}</div>
              <StringRail instrument={instrument} targetString={tuner.targetString} freq={listening ? tuner.freq : 0} />
            </div>
          </div>

          {/* Analizador FFT pro */}
          <div className="glass fade-up" style={{ padding: 0, overflow: 'hidden', animationDelay: '.15s' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 20px', borderBottom: '1px solid var(--stroke)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontWeight: 600, fontSize: 14.5 }}>Analizador de espectro</span>
                <span className="chip mono" style={{ fontSize: 10 }}>FFT · {FourTune.fftSize}</span>
              </div>
              <span className="mono" style={{ fontSize: 11.5, color: 'var(--faint)' }}>0 – 2.2 kHz</span>
            </div>
            <div style={{ padding: '6px 14px 12px' }}>
              <Spectrum height={180} maxFreq={2200} peakLabels live={listening} palette={['#9a5cff', '#3d7cff']} />
            </div>
          </div>

          {/* dashboard técnico */}
          <div className="fade-up" style={{ animationDelay: '.2s' }}>
            <TechDashboard tuner={tuner} listening={listening} open={dashOpen} setOpen={setDashOpen} />
          </div>
        </div>

        {/* Columna DERECHA */}
        <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'sticky', top: 88, animationDelay: '.12s' }}>
          <HistoryPanel history={history} stability={listening ? stability : 0} accuracy={listening ? accuracy : 0} />
          {/* waveform mini */}
          <div className="glass" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '13px 18px', borderBottom: '1px solid var(--stroke)', fontWeight: 600, fontSize: 14 }}>Forma de onda</div>
            <div style={{ padding: '6px 12px 10px' }}>
              <Waveform height={120} color="#22e08a" live={listening} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
