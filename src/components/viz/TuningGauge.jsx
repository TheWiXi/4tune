/* ============================================================
   Aguja de afinación (estilo velocímetro, SVG).
   cents -50..+50 → -80°..+80°

   FIX: En Vite+React los CSS transforms (transform + transform-origin)
   sobre elementos SVG <g> NO funcionan en el navegador — la aguja
   quedaba invisible. Solución: usar el ATRIBUTO SVG `transform` con
   la sintaxis `rotate(angle, cx, cy)`, que siempre funciona en SVG
   independientemente del entorno CSS. React actualiza el atributo en
   cada re-render de Tuner (cada ~60 ms cuando hay audio activo).
   ============================================================ */
export function TuningGauge({ cents = 0, active = false, size = 320 }) {
  const clamped = Math.max(-50, Math.min(50, cents));
  const inTune = active && Math.abs(cents) <= 5;
  const cx = size / 2, cy = size / 2;
  const R = size * 0.42;
  const startA = -170, endA = -10; // semicírculo superior

  const toXY = (deg, r) => {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };

  // Traza un arco SVG entre dos ángulos
  const seg = (a0, a1, r, wdt, color, op = 1) => {
    const [x0, y0] = toXY(a0, r);
    const [x1, y1] = toXY(a1, r);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    const sweep = a1 > a0 ? 1 : 0;
    return (
      <path
        d={`M ${x0} ${y0} A ${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`}
        fill="none" stroke={color} strokeWidth={wdt} strokeLinecap="round" opacity={op}
      />
    );
  };

  // Marcas de escala (ticks)
  const ticks = [];
  for (let i = 0; i <= 20; i++) {
    const deg = startA + (i / 20) * (endA - startA);
    const big = i % 5 === 0;
    const [x0, y0] = toXY(deg, R - 4);
    const [x1, y1] = toXY(deg, R - (big ? 18 : 11));
    ticks.push(
      <line key={i} x1={x0} y1={y0} x2={x1} y2={y1}
        stroke={big ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.22)'}
        strokeWidth={big ? 2 : 1.3}
      />
    );
  }

  // Ángulo de la aguja: 0 cents → apunta arriba (-90°), ±50 cents → ±80°
  // needleDeg: el ángulo en el sistema de coordenadas del SVG (0 = derecha, +ve = CW)
  // +90 convierte de "arriba = 0" al sistema donde la línea x1,y1→x2,y2 parte de la base
  const needleDeg = -90 + (clamped / 50) * 80;
  const needleAngle = needleDeg + 90;  // ángulo final para rotate()

  const needleColor = inTune
    ? '#22e08a'
    : Math.abs(cents) > 25 ? '#ff4d6a' : '#ffc24b';

  const needleLen = R - 26; // longitud de la aguja (deja espacio para el pivote)

  return (
    <svg
      viewBox={`0 0 ${size} ${size * 0.66}`}
      style={{ width: '100%', height: 'auto', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="gaugeRed" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff4d6a" />
          <stop offset="1" stopColor="#ff8a5c" />
        </linearGradient>
        <linearGradient id="gaugeRed2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff8a5c" />
          <stop offset="1" stopColor="#ff4d6a" />
        </linearGradient>
      </defs>

      {/* Pista de fondo */}
      {seg(startA, endA, R, 12, 'rgba(255,255,255,0.06)')}
      {/* Zona izquierda (bemol / grave) */}
      {seg(startA, startA + 0.32 * (endA - startA), R, 11, 'url(#gaugeRed)', 0.9)}
      {/* Zona central (afinado) */}
      {seg(startA + 0.40 * (endA - startA), startA + 0.60 * (endA - startA), R, 11,
        '#22e08a', inTune ? 1 : 0.85)}
      {/* Zona derecha (sostenido / agudo) */}
      {seg(startA + 0.68 * (endA - startA), endA, R, 11, 'url(#gaugeRed2)', 0.9)}

      {/* Marcas */}
      {ticks}

      {/*
        AGUJA: se usa el atributo SVG `transform="rotate(angle, cx, cy)"`.
        - `rotate(angle, cx, cy)` rota el elemento `angle` grados alrededor del
          punto (cx, cy) del SVG, sin depender de CSS transform-origin.
        - La línea va desde el pivote (cx, cy) hasta el extremo de la aguja.
        - CSS drop-shadow funciona sobre el elemento renderizado, sin el bug del bbox.
      */}
      <g transform={`rotate(${needleAngle}, ${cx}, ${cy})`}>
        {/* Sombra/brillo de la aguja (línea gruesa semitransparente detrás) */}
        <line
          x1={cx} y1={cy}
          x2={cx} y2={cy - needleLen}
          stroke={needleColor} strokeWidth="10" strokeLinecap="round"
          opacity="0.25"
        />
        {/* Aguja principal */}
        <line
          x1={cx} y1={cy + 4}
          x2={cx} y2={cy - needleLen}
          stroke={needleColor} strokeWidth="4" strokeLinecap="round"
        />
      </g>

      {/* Pivote central */}
      <circle cx={cx} cy={cy} r="11" fill="#0b0d14" stroke={needleColor} strokeWidth="2.5" />
      <circle cx={cx} cy={cy} r="4" fill={needleColor} />

      {/* Etiquetas */}
      <text
        x={toXY(startA, R + 14)[0]} y={toXY(startA, R + 14)[1]}
        fill="#ff4d6a" fontSize="12" fontFamily="JetBrains Mono" textAnchor="middle"
      >♭</text>
      <text
        x={cx} y={cy - R - 8}
        fill={inTune ? '#22e08a' : 'rgba(255,255,255,0.45)'}
        fontSize="12" fontFamily="JetBrains Mono" textAnchor="middle"
      >0</text>
      <text
        x={toXY(endA, R + 14)[0]} y={toXY(endA, R + 14)[1]}
        fill="#ff4d6a" fontSize="12" fontFamily="JetBrains Mono" textAnchor="middle"
      >♯</text>
    </svg>
  );
}
