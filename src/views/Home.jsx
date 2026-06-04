import { useState } from 'react';
import { Icon, ICONS } from '../components/Icon.jsx';

/* ============================================================
   4Tune — Pantalla de inicio
   ============================================================ */
export function Home({ go }) {
  return (
    <div className="wrap" style={{ paddingTop: 56, paddingBottom: 80 }}>
      {/* Hero */}
      <div className="fade-up" style={{ textAlign: 'center', maxWidth: 820, margin: '0 auto 60px' }}>
        <div className="chip" style={{ color: 'var(--blue-bright)', marginBottom: 22 }}>
          <span className="dot" style={{ background: 'var(--green)', boxShadow: '0 0 8px var(--green)' }} />
          Procesamiento Digital de Señales · Tiempo real
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, margin: 0,
          fontSize: 'clamp(40px, 6vw, 76px)', lineHeight: 1.02, letterSpacing: '-0.03em',
        }}>
          Afina con la matemática<br /><span className="gradient-text">de la transformada de Fourier</span>
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 'clamp(16px,1.6vw,19px)', lineHeight: 1.6, marginTop: 22, maxWidth: 620, marginInline: 'auto' }}>
          4Tune captura audio en vivo, descompone su espectro con la FFT e identifica notas musicales
          con precisión de centésimas de semitono. Aprende la teoría y afina como un profesional.
        </p>
      </div>

      {/* Dos tarjetas de modo */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
        <ModeCard
          tag="Modo Aprendizaje" icon={ICONS.book} accent="var(--blue)" glow="var(--glow-blue)"
          title="Descubre cómo funciona la FFT"
          desc="Descubre cómo la FFT transforma el sonido en información útil para identificar notas musicales. Paso a paso, interactivo y visual."
          cta="Explorar FFT" onClick={() => go('learn')} preview={<LearnPreview />} delay={0.05}
        />
        <ModeCard
          tag="Modo Afinador Profesional" icon={ICONS.mic} accent="var(--purple)" glow="var(--glow-purple)"
          title="Afinador en tiempo real"
          desc="Afina instrumentos en tiempo real utilizando procesamiento digital de señales: detección de tono, espectro en vivo y panel técnico de DSP."
          cta="Comenzar Afinación" onClick={() => go('tuner')} preview={<TunerPreview />} delay={0.12}
        />
      </div>

      {/* Franja de features */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, marginTop: 28 }}>
        {[
          ['Autocorrelación', 'Detección de tono robusta para cuerdas graves'],
          ['FFT 4096 pts', 'Resolución espectral fina en tiempo real'],
          ['± centésimas', 'Precisión de afinación en cents'],
          ['Web Audio API', 'Audio nativo del navegador, sin plugins'],
        ].map(([t, d], i) => (
          <div key={i} className="fade-up" style={{ animationDelay: `${0.2 + i * 0.05}s`, padding: '16px 18px', borderRadius: 'var(--r)', background: 'var(--glass)', border: '1px solid var(--stroke)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--blue-bright)', fontSize: 14, marginBottom: 6 }}>{t}</div>
            <div style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5 }}>{d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ModeCard({ tag, icon, accent, glow, title, desc, cta, onClick, preview, delay }) {
  const [hover, setHover] = useState(false);
  return (
    <div className="glass fade-up" onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        padding: 0, overflow: 'hidden', cursor: 'pointer', position: 'relative',
        animationDelay: `${delay}s`,
        transform: hover ? 'translateY(-6px)' : 'none',
        boxShadow: hover ? `var(--shadow-lg), ${glow}` : 'var(--shadow)',
        transition: 'transform .3s cubic-bezier(.2,.8,.2,1), box-shadow .3s',
        borderColor: hover ? 'var(--stroke-2)' : 'var(--stroke)',
      }}>
      <div style={{ height: 190, position: 'relative', background: 'linear-gradient(180deg, rgba(255,255,255,0.03), transparent)', borderBottom: '1px solid var(--stroke)', overflow: 'hidden' }}>
        {preview}
      </div>
      <div style={{ padding: '26px 28px 30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'var(--grad-soft)', border: '1px solid var(--stroke-2)', color: accent }}>
            <Icon d={icon} size={22} />
          </div>
          <div className="eyebrow" style={{ color: accent }}>{tag}</div>
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 26, margin: '0 0 10px', letterSpacing: '-0.02em' }}>{title}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 15, lineHeight: 1.6, margin: '0 0 22px' }}>{desc}</p>
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          {cta} <Icon d={ICONS.arrowR} size={17} />
        </button>
      </div>
    </div>
  );
}

function LearnPreview() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 14, padding: '0 26px' }}>
      <svg viewBox="0 0 120 60" style={{ width: '100%' }}>
        <path d="M0 30 Q15 5 30 30 T60 30 T90 30 T120 30" fill="none" stroke="#5e9bff" strokeWidth="2.5" />
      </svg>
      <div style={{ color: 'var(--purple-br)', fontFamily: 'var(--font-mono)', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span style={{ fontSize: 11, letterSpacing: '.1em' }}>FFT</span>
        <Icon d={ICONS.arrowR} size={20} />
      </div>
      <svg viewBox="0 0 120 60" style={{ width: '100%' }}>
        {[14, 38, 22, 52, 30, 18, 26, 12].map((h, i) => (
          <rect key={i} x={i * 15 + 2} y={60 - h} width="10" height={h} rx="2"
            fill={i === 3 ? '#22e08a' : 'url(#lpg)'} opacity={i === 3 ? 1 : 0.7} />
        ))}
        <defs><linearGradient id="lpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a5cff" /><stop offset="1" stopColor="#3d7cff" /></linearGradient></defs>
      </svg>
    </div>
  );
}

function TunerPreview() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 64, lineHeight: 1, letterSpacing: '-0.03em', color: '#22e08a', textShadow: '0 0 30px rgba(34,224,138,0.5)' }}>
          A<span style={{ fontSize: 30, color: 'var(--muted)' }}>4</span>
        </div>
        <div className="mono" style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>440.0 Hz · +0 cents</div>
      </div>
    </div>
  );
}
