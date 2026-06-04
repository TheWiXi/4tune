/* Logotipo de 4Tune: diapasón + ondas, con el wordmark en degradado. */
export function Logo({ size = 38 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: size, height: size, borderRadius: size * 0.28, position: 'relative',
        background: 'linear-gradient(135deg, #3d7cff, #9a5cff)',
        boxShadow: '0 8px 24px -8px rgba(120,90,255,0.8), inset 0 1px 0 rgba(255,255,255,0.4)',
        display: 'grid', placeItems: 'center', flexShrink: 0,
      }}>
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
          {/* diapasón */}
          <path d="M8 3.5 V11 a4 4 0 0 0 8 0 V3.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 15 V20.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          {/* ondas */}
          <path d="M3 18 q2 -4 4 0" stroke="rgba(255,255,255,0.85)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M17 18 q2 -4 4 0" stroke="rgba(255,255,255,0.85)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
      </div>
      <div style={{ lineHeight: 1.05 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: size * 0.5, letterSpacing: '-0.02em' }}>
          4<span className="gradient-text">Tune</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: size * 0.21, letterSpacing: '0.14em', color: 'var(--faint)', textTransform: 'uppercase', marginTop: 2 }}>
          Instrument Tuner · FFT Analyzer
        </div>
      </div>
    </div>
  );
}
