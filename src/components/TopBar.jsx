import { Logo } from './Logo.jsx';
import { Icon, ICONS } from './Icon.jsx';

/* Barra superior fija: logo (vuelve a inicio), botón Inicio, idioma, tema, ayuda. */
export function TopBar({ onHome, view, onHelp }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40,
      background: 'linear-gradient(180deg, rgba(5,6,10,0.92), rgba(5,6,10,0.55))',
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--stroke)',
    }}>
      <div className="wrap" style={{ height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div onClick={onHome} style={{ cursor: 'pointer' }}>
          <Logo />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {view !== 'home' && (
            <button className="btn btn-ghost" onClick={onHome} style={{ padding: '10px 16px', fontSize: 14 }}>
              <Icon d={ICONS.back} size={16} /> Inicio
            </button>
          )}
          <button className="btn-icon" title="Idioma" style={{ display: 'flex', alignItems: 'center', gap: 6, width: 'auto', padding: '0 12px' }}>
            <Icon d={ICONS.globe} size={18} />
            <span className="mono" style={{ fontSize: 12 }}>ES</span>
          </button>
          <button className="btn-icon" title="Tema"><Icon d={ICONS.sun} size={18} /></button>
          <button className="btn-icon" title="Ayuda" onClick={onHelp}><Icon d={ICONS.help} size={18} /></button>
        </div>
      </div>
    </header>
  );
}
