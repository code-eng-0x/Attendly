import { useEffect, useRef, useState } from 'react';
import { Moon, Palette, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

const accents = [
  { name: 'Indigo', value: '#4F46E5' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Blue', value: '#2563EB' },
  { name: 'Rose', value: '#E11D48' },
  { name: 'Amber', value: '#D97706' },
  { name: 'Violet', value: '#7C3AED' }
];

export function ThemeControls() {
  const { mode, accent, setMode, setAccent } = useTheme();
  return <div className="theme-controls">
    <div className="theme-control-group">
      <span className="theme-control-label">Appearance</span>
      <div className="theme-mode-options">
        <button type="button" className={`theme-mode-option ${mode === 'light' ? 'selected' : ''}`}
          aria-pressed={mode === 'light'} onClick={() => setMode('light')}><Sun size={15} /> Light</button>
        <button type="button" className={`theme-mode-option ${mode === 'dark' ? 'selected' : ''}`}
          aria-pressed={mode === 'dark'} onClick={() => setMode('dark')}><Moon size={15} /> Dark</button>
      </div>
    </div>
    <div className="theme-control-group">
      <span className="theme-control-label">Accent color</span>
      <div className="theme-swatches" role="group" aria-label="Preset accent colors">
        {accents.map(({ name, value }) => <button key={value} type="button"
          className={`theme-swatch ${accent.toLowerCase() === value.toLowerCase() ? 'selected' : ''}`}
          style={{ '--swatch-color': value }} aria-label={`${name} accent`}
          aria-pressed={accent.toLowerCase() === value.toLowerCase()} onClick={() => setAccent(value)} />)}
      </div>
    </div>
    <label className="custom-accent-label" htmlFor="custom-accent-color">
      <span>Custom color</span>
      <input id="custom-accent-color" type="color" value={accent} onChange={(event) => setAccent(event.target.value)} />
    </label>
  </div>;
}

export default function ThemeMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function closeOutside(event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return <div className="theme-menu-wrap" ref={menuRef}>
    <button className={`icon-button theme-menu-trigger ${open ? 'active' : ''}`} type="button"
      aria-label="Customize theme" aria-expanded={open} aria-haspopup="dialog"
      onClick={() => setOpen((current) => !current)}><Palette size={18} /></button>
    {open && <section className="theme-popover" role="dialog" aria-label="Theme customizer">
      <div className="theme-popover-heading"><div><strong>Theme</strong><small>Make Attendly yours</small></div>
        <Palette size={17} /></div>
      <ThemeControls />
    </section>}
  </div>;
}
