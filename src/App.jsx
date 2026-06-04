import { useState, useCallback } from 'react';
import { TopBar } from './components/TopBar.jsx';
import { Logo } from './components/Logo.jsx';
import { Home } from './views/Home.jsx';
import { Learn } from './views/learn/Learn.jsx';
import { Tuner } from './views/tuner/Tuner.jsx';
import { FourTune } from './audio/engine.js';

/* ============================================================
   4Tune — Shell de la aplicación + enrutado simple (home | learn | tuner)
   ============================================================ */
function HelpModal({ onClose }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(3,4,8,0.7)', backdropFilter: 'blur(6px)', display: 'grid', placeItems: 'center', padding: 20 }}>
      <div onClick={e => e.stopPropagation()} className="glass fade-up" style={{ maxWidth: 540, width: '100%', padding: 30 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <Logo size={34} />
          <button className="btn-icon" onClick={onClose} style={{ width: 34, height: 34 }}>✕</button>
        </div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 21, margin: '0 0 12px', fontWeight: 600 }}>Cómo usar 4Tune</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            ['Modo Aprendizaje', 'Recorre las 5 etapas del procesamiento FFT con audio en vivo. Usa el tono de demostración o tu micrófono.'],
            ['Afinador Profesional', 'Activa el micrófono, elige tu instrumento y toca una cuerda. La aguja y el indicador te dicen si estás afinado.'],
            ['Permisos de micrófono', 'El navegador pedirá acceso al micrófono. 4Tune procesa todo localmente; el audio nunca sale de tu dispositivo.'],
          ].map(([t, d], i) => (
            <div key={i} style={{ display: 'flex', gap: 14 }}>
              <div className="mono" style={{ color: 'var(--blue-bright)', fontWeight: 600, fontSize: 13, paddingTop: 2 }}>0{i + 1}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 3 }}>{t}</div>
                <div style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.55 }}>{d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('home');
  const [help, setHelp] = useState(false);
  const go = useCallback((v) => { setView(v); window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);
  const goHome = useCallback(() => { FourTune.stop(); setView('home'); window.scrollTo({ top: 0 }); }, []);

  return (
    <>
      <TopBar view={view} onHome={goHome} onHelp={() => setHelp(true)} />
      <main>
        {view === 'home' && <Home go={go} />}
        {view === 'learn' && <Learn key="learn" go={go} />}
        {view === 'tuner' && <Tuner key="tuner" go={go} />}
      </main>
      <footer className="wrap" style={{ padding: '24px 28px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', borderTop: '1px solid var(--stroke)', marginTop: 20 }}>
        <span className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>4Tune · Instrument Tuner &amp; FFT Analyzer</span>
        <span className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>Web Audio API · Autocorrelación · DSP en tiempo real</span>
      </footer>
      {help && <HelpModal onClose={() => setHelp(false)} />}
    </>
  );
}
