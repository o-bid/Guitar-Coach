import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Link, useRoute } from './router';
import { Home } from './pages/Home';
import { Course } from './pages/Course';
import { ModulePage } from './pages/Module';
import { LessonPage } from './pages/Lesson';
import { Practice } from './pages/Practice';
import { RoutinePage } from './pages/RoutinePage';
import { ScalesPage } from './pages/ScalesPage';
import { ChordsPage } from './pages/ChordsPage';
import { FretboardPage } from './pages/FretboardPage';
import { RhythmPage } from './pages/RhythmPage';
import { EarTraining } from './pages/EarTraining';
import { SoloLab } from './pages/SoloLab';
import { Songbook } from './pages/Songbook';
import { TunerPage } from './pages/TunerPage';
import { ProgressPage } from './pages/Progress';
import { SettingsPage } from './pages/SettingsPage';
import { FlashcardPage } from './pages/FlashcardPage';
import { findLessonById, getModule } from './data/curriculum';
import { routineById } from './data/routines';
import { songById } from './data/songs';

function NotFound() {
  return <div className="page"><h1>Página não encontrada</h1><Link to="/">Voltar ao início</Link></div>;
}

const PAGE_TITLES: Record<string, string> = {
  '/': 'Início',
  '/curso': 'Curso',
  '/pratica': 'Prática',
  '/escalas': 'Escalas',
  '/acordes': 'Acordes',
  '/braco': 'Braço',
  '/ritmo': 'Ritmo',
  '/ouvido': 'Ouvido',
  '/solo': 'Solo Lab',
  '/repertorio': 'Repertório',
  '/afinador': 'Afinador',
  '/progresso': 'Progresso',
  '/flashcards': 'Flashcards',
  '/configuracoes': 'Configurações'
};

function pageTitle(routePath: string, segments: string[]): string {
  if (segments[0] === 'curso' && segments[2]) {
    const found = findLessonById(segments[2]);
    if (found) return found.lesson.title;
  }
  if (segments[0] === 'curso' && segments[1]) {
    const module = getModule(segments[1]);
    if (module) return module.title;
  }
  if (segments[0] === 'pratica' && segments[1] === 'rotina' && segments[2]) return routineById(segments[2]).name;
  if (segments[0] === 'repertorio') return 'Repertório';
  if (segments[0] === 'repertorio' && segments[1]) return songById(segments[1])?.title ?? 'Repertório';
  return PAGE_TITLES[routePath] ?? 'Guitar Coach';
}

export function App() {
  const route = useRoute();
  const routePath = route.split('?')[0];
  const segments = routePath.split('/').filter(Boolean);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [route]);

  useEffect(() => {
    document.title = `${pageTitle(routePath, segments)} · Guitar Coach`;
  }, [routePath, segments]);

  let content: ReactNode;
  if (routePath === '/' || routePath === '') content = <Home />;
  else if (segments[0] === 'curso' && segments.length === 1) content = <Course />;
  else if (segments[0] === 'curso' && segments.length === 2) content = <ModulePage moduleId={segments[1]} />;
  else if (segments[0] === 'curso' && segments.length >= 3) content = <LessonPage moduleId={segments[1]} lessonId={segments[2]} />;
  else if (segments[0] === 'pratica' && segments[1] === 'rotina' && segments[2]) content = <RoutinePage routineId={segments[2]} />;
  else if (segments[0] === 'pratica') content = <Practice />;
  else if (segments[0] === 'escalas') content = <ScalesPage />;
  else if (segments[0] === 'acordes') content = <ChordsPage />;
  else if (segments[0] === 'braco') content = <FretboardPage />;
  else if (segments[0] === 'ritmo') content = <RhythmPage />;
  else if (segments[0] === 'ouvido') content = <EarTraining />;
  else if (segments[0] === 'solo') content = <SoloLab />;
  else if (segments[0] === 'repertorio') content = <Songbook />;
  else if (segments[0] === 'afinador') content = <TunerPage />;
  else if (segments[0] === 'progresso') content = <ProgressPage />;
  else if (segments[0] === 'flashcards') content = <FlashcardPage />;
  else if (segments[0] === 'configuracoes') content = <SettingsPage />;
  else content = <NotFound />;

  return <ErrorBoundary><Layout>{content}</Layout></ErrorBoundary>;
}
