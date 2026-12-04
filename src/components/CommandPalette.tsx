import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { CURRICULUM } from '../data/curriculum';
import { PROGRESSIONS } from '../data/progressions';
import { ROUTINES } from '../data/routines';
import { SONGS } from '../data/songs';
import { CHORD_FORMULAS } from '../music/harmony';
import { SCALES } from '../music/scales';
import { navigate } from '../router';

export type SearchItem = {
  id: string;
  label: string;
  description: string;
  section: string;
  to: string;
  keywords?: string;
};

const NAV_ITEMS: SearchItem[] = [
  { id: 'nav-inicio', label: 'Início', description: 'Painel inicial', section: 'Navegação', to: '/' },
  { id: 'nav-curso', label: 'Curso', description: 'Curso didático completo', section: 'Navegação', to: '/curso' },
  { id: 'nav-pratica', label: 'Prática', description: 'Timer, rotinas, registro', section: 'Navegação', to: '/pratica' },
  { id: 'nav-escalas', label: 'Escalas', description: 'Explorar escalas no braço', section: 'Navegação', to: '/escalas' },
  { id: 'nav-acordes', label: 'Acordes', description: 'Diagramas e acordes', section: 'Navegação', to: '/acordes' },
  { id: 'nav-braco', label: 'Braço', description: 'Braço interativo', section: 'Navegação', to: '/braco' },
  { id: 'nav-ritmo', label: 'Ritmo', description: 'Metrônomo e rasgueado', section: 'Navegação', to: '/ritmo' },
  { id: 'nav-ouvido', label: 'Ouvido', description: 'Ear training', section: 'Navegação', to: '/ouvido' },
  { id: 'nav-solo', label: 'Solo Lab', description: 'Backing track e improvisação', section: 'Navegação', to: '/solo' },
  { id: 'nav-repertorio', label: 'Repertório', description: 'Músicas e progressões', section: 'Navegação', to: '/repertorio' },
  { id: 'nav-afinador', label: 'Afinador', description: 'Afinação por microfone', section: 'Navegação', to: '/afinador' },
  { id: 'nav-progresso', label: 'Progresso', description: 'XP, streak, conquistas', section: 'Navegação', to: '/progresso' },
  { id: 'nav-config', label: 'Configurações', description: 'Afinação, tema, canhoto', section: 'Navegação', to: '/configuracoes' },
  { id: 'nav-flashcards', label: 'Flashcards', description: 'Revisão ativa', section: 'Navegação', to: '/flashcards' }
];

const LESSON_ITEMS: SearchItem[] = CURRICULUM.flatMap((module) =>
  module.lessons.map((lesson) => ({
    id: `lesson-${lesson.id}`,
    label: lesson.title,
    description: `${module.title} · ${lesson.summary}`,
    section: 'Lições',
    to: `/curso/${module.id}/${lesson.id}`,
    keywords: `${module.title} ${lesson.keyTerms.map((t) => t.term).join(' ')}`
  }))
);

const SCALE_ITEMS: SearchItem[] = SCALES.map((scale) => ({
  id: `scale-${scale.id}`,
  label: scale.name,
  description: scale.description,
  section: 'Escalas',
  to: `/escalas?escala=${scale.id}`,
  keywords: scale.use
}));

const CHORD_ITEMS: SearchItem[] = CHORD_FORMULAS.map((chord) => ({
  id: `chord-${chord.suffix || 'maior'}`,
  label: `Acorde ${chord.name}`,
  description: `${chord.suffix === '' ? '(sem sufixo)' : chord.suffix} · ${chord.description}`,
  section: 'Acordes',
  to: `/acordes?qualidade=${encodeURIComponent(chord.suffix)}`,
  keywords: chord.formula.join(' ')
}));

const PROGRESSION_ITEMS: SearchItem[] = PROGRESSIONS.map((progression) => ({
  id: `progression-${progression.id}`,
  label: progression.name,
  description: progression.notes,
  section: 'Progressões',
  to: `/solo?progressao=${progression.id}`,
  keywords: progression.chords.join(' ')
}));

const ROUTINE_ITEMS: SearchItem[] = ROUTINES.map((routine) => ({
  id: `routine-${routine.id}`,
  label: routine.name,
  description: routine.goal,
  section: 'Rotinas',
  to: `/pratica/rotina/${routine.id}`
}));

const SONG_ITEMS: SearchItem[] = SONGS.map((song) => ({
  id: `song-${song.id}`,
  label: song.title,
  description: `${song.genre} · ${song.key}`,
  section: 'Repertório',
  to: `/repertorio?musica=${song.id}`
}));

const SEARCH_ITEMS: SearchItem[] = [
  ...NAV_ITEMS,
  ...LESSON_ITEMS,
  ...SCALE_ITEMS,
  ...CHORD_ITEMS,
  ...PROGRESSION_ITEMS,
  ...ROUTINE_ITEMS,
  ...SONG_ITEMS
];

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const results = useMemo(() => {
    const q = normalize(query);
    if (!q) return SEARCH_ITEMS.slice(0, 18);
    return SEARCH_ITEMS.filter((item) => {
      const haystack = normalize(`${item.label} ${item.description} ${item.section} ${item.keywords ?? ''}`);
      return haystack.includes(q);
    }).slice(0, 60);
  }, [query]);

  useEffect(() => { setActive(0); }, [query]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openerRef.current = document.activeElement as HTMLElement | null;
        setOpen((v) => !v);
      }
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const activeElement = listRef.current?.querySelector(`#cmd-result-${active}`);
    activeElement?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  function close(): void {
    setOpen(false);
    setQuery('');
    requestAnimationFrame(() => openerRef.current?.focus());
  }

  function select(item: SearchItem): void {
    navigate(item.to);
    close();
  }

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (results.length === 0 ? 0 : (i + 1) % results.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (results.length === 0 ? 0 : (i - 1 + results.length) % results.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = results[active];
      if (item) select(item);
    } else if (event.key === 'Tab') {
      event.preventDefault();
    }
  }

  return (
    <>
      <button
        type="button"
        className="command-trigger"
        aria-label="Abrir busca"
        aria-keyshortcuts="Control+K Meta+K"
        aria-expanded={open}
        aria-controls="command-palette"
        onClick={() => { openerRef.current = document.activeElement as HTMLElement | null; setOpen(true); }}
      >
        <span aria-hidden="true">⌕</span>
        <span>Buscar</span>
        <kbd>Ctrl K</kbd>
      </button>

      {open && (
        <div className="command-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
          <div id="command-palette" className="command-palette" role="dialog" aria-modal="true" aria-label="Busca rápida">
            <div className="command-input-row">
              <span aria-hidden="true">⌕</span>
              <input
                ref={inputRef}
                type="search"
                value={query}
                placeholder="Buscar lição, acorde, escala, música..."
                aria-label="Buscar no sistema"
                aria-controls="command-results"
                aria-activedescendant={results[active] ? `cmd-result-${active}` : undefined}
                autoComplete="off"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKeyDown}
              />
              <button type="button" className="icon-button" aria-label="Fechar busca" onClick={close}>✕</button>
            </div>
            <div id="command-results" className="command-results" role="listbox" aria-label="Resultados" ref={listRef}>
              {results.length === 0 ? (
                <p className="command-empty">Nenhum resultado. Tente “pentatônica”, “ritmo”, “blues”...</p>
              ) : (
                results.map((item, index) => (
                  <button
                    key={item.id}
                    id={`cmd-result-${index}`}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    className={`command-result ${index === active ? 'active' : ''}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => select(item)}
                  >
                    <span className="command-result-main">
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>
                    <span className="command-section">{item.section}</span>
                  </button>
                ))
              )}
            </div>
            <div className="command-footer">
              <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
              <span><kbd>Enter</kbd> abrir</span>
              <span><kbd>Esc</kbd> fechar</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
