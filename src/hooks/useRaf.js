import { useRef, useEffect } from 'react';

/* Loop de requestAnimationFrame. Llama a `callback(dt, t)` en cada frame
   mientras `active` sea true. Se usa para animar waveform/espectro en vivo. */
export function useRaf(callback, active = true) {
  const cbRef = useRef(callback);
  cbRef.current = callback;
  useEffect(() => {
    if (!active) return;
    let id;
    let prev = performance.now();
    const loop = (t) => {
      const dt = t - prev; prev = t;
      cbRef.current(dt, t);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
}
