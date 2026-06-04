import { useState } from 'react';
import { useRaf } from '../../hooks/useRaf.js';
import { FourTune } from '../../audio/engine.js';

/* Medidor de nivel de entrada (VU) por segmentos. */
export function LevelMeter({ vertical = false, live = true }) {
  const [lvl, setLvl] = useState(0);
  useRaf(() => { setLvl(prev => prev * 0.6 + FourTune.getRMS() * 0.4); }, live);
  const pct = Math.min(100, lvl * 320);
  const segs = 18;
  return (
    <div style={{ display: 'flex', gap: 3, flexDirection: vertical ? 'column-reverse' : 'row', alignItems: 'stretch', height: vertical ? '100%' : 'auto' }}>
      {Array.from({ length: segs }).map((_, i) => {
        const on = (i / segs) * 100 < pct;
        const color = i > segs * 0.85 ? '#ff4d6a' : i > segs * 0.6 ? '#ffc24b' : '#22e08a';
        return <div key={i} style={{
          flex: 1, height: vertical ? 'auto' : 10, minHeight: vertical ? 6 : undefined, borderRadius: 2,
          background: on ? color : 'rgba(255,255,255,0.07)',
          boxShadow: on ? `0 0 8px ${color}` : 'none', transition: 'background .08s, box-shadow .08s',
        }} />;
      })}
    </div>
  );
}
