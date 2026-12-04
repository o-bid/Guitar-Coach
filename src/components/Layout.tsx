import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useRoute } from '../router';
import { useSettings } from '../state/useSettings';
import { CommandPalette } from './CommandPalette';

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
  { to: '/flashcards', label: 'Flashcards', icon: '🃏' },
  { to: '/configuracoes', label: 'Configurações', icon: '⚙️' }
];

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

function isActiveRoute(route: string, to: string): boolean {
  const routePath = route.split('?')[0];
  if (to === '/') return routePath === '/' || routePath === '';
  return routePath === to || routePath.startsWith(`${to}/`);
}

export function Layout({ children }: { children: ReactNode }) {
  const route = useRoute();
  const { settings } = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 900px)');
    const sync = () => setIsMobile(mediaQuery.matches);
    sync();
    mediaQuery.addEventListener('change', sync);
    return () => mediaQuery.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    document.body.classList.toggle('menu-open', menuOpen);
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('menu-open');
    };
  }, [menuOpen]);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;
    if (isMobile && !menuOpen) sidebar.setAttribute('inert', '');
    else sidebar.removeAttribute('inert');
  }, [isMobile, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key !== 'Tab') return;

      const sidebar = sidebarRef.current;
      if (!sidebar) return;

      const focusable = Array.from(sidebar.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) => !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true'
      );
      const first = focusable[0] ?? closeButtonRef.current;
      const last = focusable[focusable.length - 1] ?? closeButtonRef.current;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  function closeMenu(restoreFocus = true): void {
    setMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => menuToggleRef.current?.focus());
    }
  }

  return (
    <div className={`app-shell ${menuOpen ? 'menu-open' : ''}`}>
      <a className="skip-link" href="#main-content">Pular para conteúdo</a>

      <CommandPalette />

      <button
        type="button"
        ref={menuToggleRef}
        className="menu-toggle"
        aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        aria-haspopup="dialog"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className={`menu-toggle-icon ${menuOpen ? 'open' : ''}`} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {isMobile && menuOpen && (
        <button
          type="button"
          className="menu-overlay"
          aria-label="Fechar menu"
          onClick={() => closeMenu(true)}
        />
      )}

      <aside
        ref={sidebarRef}
        className={`sidebar ${menuOpen ? 'open' : ''}`}
        aria-label="Menu principal"
        aria-hidden={isMobile && !menuOpen ? true : undefined}
        role={isMobile ? 'dialog' : undefined}
        aria-modal={isMobile && menuOpen ? true : undefined}
      >
        <div className="sidebar-header">
          <Link to="/" className="brand" onClick={() => closeMenu(false)}>
            <span className="brand-mark" aria-hidden="true">🎸</span>
            <span>Guitar Coach</span>
          </Link>
          <button
            type="button"
            ref={closeButtonRef}
            className="sidebar-close"
            aria-label="Fechar menu"
            onClick={() => closeMenu(true)}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <nav id="primary-navigation" className="nav" aria-label="Navegação principal">
          {NAV.map((item) => {
            const active = isActiveRoute(route, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={active ? 'nav-link active' : 'nav-link'}
                ariaCurrent={active ? 'page' : undefined}
                onClick={() => closeMenu(false)}
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <small>App didático · do básico ao solo</small>
        </div>
      </aside>

      <main id="main-content" className="content" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
