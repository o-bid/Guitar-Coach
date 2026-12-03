import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Link, useRoute } from '../router';
import { useSettings } from '../state/useSettings';

const NAV = [
  { to: '/', label: 'Início', icon: '🏠' },
  { to: '/curso', label: 'Curso', icon: '🎓' },
  { to: '/pratica', label: 'Prática', icon: '🎯' },
  { to: '/escalas', label: 'Escalas', icon: '🎼' },
  { to: '/acordes', label: 'Acordes', icon: '🎵' },
  { to: '/braco', label: 'Braço', icon: '🎸' },
  { to: '/ritmo', label: 'Ritmo', icon: '⏱️' },
  { to: '/ouvido', label: 'Ouvido', icon: '👂' },
  { to: '/solo', label: 'Solo Lab', icon: '🎻' },
  { to: '/repertorio', label: 'Repertório', icon: '📖' },
  { to: '/afinador', label: 'Afinador', icon: '🎚️' },
  { to: '/progresso', label: 'Progresso', icon: '📊' },
  { to: '/configuracoes', label: 'Configurações', icon: '⚙️' }
];

export function Layout({ children }: { children: ReactNode }) {
  const route = useRoute();
  const { settings } = useSettings();

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark">🎸</span>
          <span>Guitar Coach</span>
        </Link>
        <nav className="nav">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={route === item.to || (item.to !== '/' && route.startsWith(item.to)) ? 'nav-link active' : 'nav-link'}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <small>App didático · do básico ao solo</small>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
