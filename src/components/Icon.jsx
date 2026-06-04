/* Iconos SVG (paths). Icon dibuja uno o varios paths con stroke currentColor. */
export const Icon = ({ d, size = 20, sw = 1.8, fill = 'none' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

export const ICONS = {
  help: 'M9.1 9a3 3 0 1 1 4.5 2.6c-.9.5-1.6 1.2-1.6 2.4M12 17h.01',
  globe: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M3 12h18', 'M12 3c2.5 2.5 3.8 5.7 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.7-3.8-9s1.3-6.5 3.8-9Z'],
  sun: ['M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M18.4 5.6l1.4-1.4M4.2 19.8l1.4-1.4', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
  back: 'M15 18l-6-6 6-6',
  mic: ['M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z', 'M5 11a7 7 0 0 0 14 0M12 18v3'],
  wave: 'M2 12h2l2-6 3 14 3-18 3 14 2-4h3',
  book: ['M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z', 'M6 19h12'],
  chev: 'M6 9l6 6 6-6',
  play: 'M7 4v16l13-8z',
  arrowR: ['M5 12h14', 'M13 5l7 7-7 7'],
};
