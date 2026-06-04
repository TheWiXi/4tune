import { useState, useEffect } from 'react';
import { FourTune } from '../../audio/engine.js';
import { useTuner } from '../../hooks/useTuner.js';
import { Icon, ICONS } from '../../components/Icon.jsx';
import {
  SourceToggle, SecCapture, SecFFT, SecHarmonics, SecConversion, SecWhy,
} from './sections.jsx';

/* ============================================================
   4Tune — Modo Aprendizaje (raíz)
   ------------------------------------------------------------
   Header + controles sticky (fuente de señal + nav con scroll-spy)
   y las 5 secciones. Gestiona la fuente de audio (tono demo / micro)
   y limpia el motor al desmontar.
   ============================================================ */
export function Learn({ go }) {
  const [mode, setMode] = useState('synth');   // 'synth' | 'mic'
  const [freq, setFreq] = useState(440);
  const [micError, setMicError] = useState(false);
  const [activeSec, setActiveSec] = useState('sec-capture');

  // fundamental en vivo (la usa la sección de armónicos en modo micro)
  const tuner = useTuner({ active: mode === 'mic' });
  const fundamental = mode === 'synth' ? freq : (tuner.freq > 0 ? tuner.freq : 440);

  // gestionar la fuente de audio
  useEffect(() => {
    let cancelled = false;
    FourTune.ensureCtx();
    if (mode === 'synth') {
      setMicError(false);
      FourTune.startSynth({ freq, harmonics: [1, 0.5, 0.32, 0.2] });
    } else {
      FourTune.initMic().then(r => {
        if (cancelled) return;
        if (!r.ok) {
          setMicError(true);
          FourTune.startSynth({ freq, harmonics: [1, 0.5, 0.32, 0.2] });
        }
      });
    }
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // actualizar la frecuencia del tono en vivo
  useEffect(() => {
    if (mode === 'synth') FourTune.updateSynth({ freq });
  }, [freq, mode]);

  // limpieza al desmontar
  useEffect(() => () => FourTune.stop(), []);

  // scroll spy
  useEffect(() => {
    const ids = ['sec-capture', 'sec-fft', 'sec-harm', 'sec-conv', 'sec-why'];
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActiveSec(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  const nav = [
    ['sec-capture', '01', 'Captura'],
    ['sec-fft', '02', 'FFT'],
    ['sec-harm', '03', 'Armónicos'],
    ['sec-conv', '04', 'Nota'],
    ['sec-why', '05', '¿Por qué?'],
  ];

  return (
    <div className="wrap" style={{ paddingTop: 36, paddingBottom: 90 }}>
      {/* header */}
      <div className="fade-up" style={{ marginBottom: 24 }}>
        <div className="chip" style={{ color: 'var(--blue-bright)', marginBottom: 16 }}>
          <Icon d={ICONS.book} size={14} /> Modo Aprendizaje
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(32px,4.5vw,52px)', margin: 0, letterSpacing: '-0.03em', lineHeight: 1.05, maxWidth: 820 }}>
          Cómo la <span className="gradient-text">FFT</span> convierte el sonido en notas
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 17, lineHeight: 1.6, marginTop: 16, maxWidth: 640 }}>
          Recorre cada etapa del procesamiento con audio en vivo. Usa el tono de demostración para ver
          armónicos limpios, o cambia al micrófono y experimenta con tu propio instrumento.
        </p>
      </div>

      {/* controles + nav sticky */}
      <div style={{ position: 'sticky', top: 80, zIndex: 30, marginBottom: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <SourceToggle mode={mode} setMode={setMode} freq={freq} setFreq={setFreq} micError={micError} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {nav.map(([id, n, l]) => (
            <a key={id} href={'#' + id} onClick={() => setActiveSec(id)} style={{
              textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 100,
              fontSize: 13, fontWeight: 600, transition: 'all .2s',
              background: activeSec === id ? 'var(--grad)' : 'var(--glass)',
              border: '1px solid', borderColor: activeSec === id ? 'transparent' : 'var(--stroke)',
              color: activeSec === id ? '#fff' : 'var(--muted)',
            }}>
              <span className="mono" style={{ fontSize: 11, opacity: .8 }}>{n}</span> {l}
            </a>
          ))}
        </div>
      </div>

      <SecCapture mode={mode} micError={micError} />
      <SecFFT />
      <SecHarmonics fundamental={fundamental} />
      <SecConversion />
      <SecWhy go={go} />
    </div>
  );
}
