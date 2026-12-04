import { CURRICULUM } from './curriculum';
import { CHORD_FORMULAS } from '../music/harmony';
import { INTERVAL_NAMES_PT, NOTE_NAMES, PORTUGUESE_NOTE_NAMES } from '../music/notes';
import { SCALES } from '../music/scales';

export type FlashcardCard = {
  id: string;
  front: string;
  back: string;
  category: string;
  hint?: string;
};

const CURRICULUM_CARDS: FlashcardCard[] = CURRICULUM.flatMap((module) =>
  module.lessons.flatMap((lesson) =>
    lesson.keyTerms.map((term, index) => ({
      id: `term-${lesson.id}-${index}`,
      front: term.term,
      back: term.definition,
      category: module.title,
      hint: lesson.title
    }))
  )
);

const NOTE_CARDS: FlashcardCard[] = NOTE_NAMES.flatMap((note) => [
  { id: `note-${note}`, front: `Nota ${note}`, back: PORTUGUESE_NOTE_NAMES[note] ?? note, category: 'Notas', hint: 'Nome em português' },
  { id: `note-pc-${note}`, front: `Qual é o pitch class de ${note}?`, back: `${note} = ${NOTE_NAMES.indexOf(note)}`, category: 'Notas', hint: 'C=0, C#=1, D=2...' }
]);

const INTERVAL_CARDS: FlashcardCard[] = INTERVAL_NAMES_PT.map((name, index) => ({
  id: `interval-${index}`,
  front: `${index} semiton${index === 1 ? '' : 's'}`,
  back: name,
  category: 'Intervalos',
  hint: 'Distância em semitons'
}));

const SCALE_CARDS: FlashcardCard[] = SCALES.map((scale) => ({
  id: `scale-${scale.id}`,
  front: scale.name,
  back: `${scale.formula.join(' ')} · ${scale.description}`,
  category: 'Escalas',
  hint: scale.use
}));

const CHORD_CARDS: FlashcardCard[] = CHORD_FORMULAS.map((chord, index) => ({
  id: `chord-${index}`,
  front: `Acorde ${chord.name}${chord.suffix ? ` (${chord.suffix})` : ''}`,
  back: `Fórmula: ${chord.formula.join(', ')}. ${chord.description}`,
  category: 'Acordes',
  hint: 'Notas em semitons a partir da raiz'
}));

const TECHNIQUE_CARDS: FlashcardCard[] = [
  { id: 'tech-alt', front: 'Alternate picking', back: 'D U D U sempre alternando. Limpo antes de rápido.', category: 'Técnica' },
  { id: 'tech-legato', front: 'Legato', back: 'Hammer-on e pull-off sem palhetar notas internas.', category: 'Técnica' },
  { id: 'tech-bend', front: 'Bending', back: 'Puxar corda. Semitom = +1, tom = +2. Acertar nota-alvo.', category: 'Técnica' },
  { id: 'tech-vib', front: 'Vibrato', back: 'Oscilação contínua. Uniforme. Pulso + punho.', category: 'Técnica' },
  { id: 'tech-pm', front: 'Palm muting', back: 'Abafar perto da ponte. Menos pressão = mais brilho.', category: 'Técnica' },
  { id: 'tech-sweep', front: 'Sweep picking', back: 'Varrer arpejo. Abafar cada nota. Sincronia.', category: 'Técnica' },
  { id: 'harm-tonic', front: 'Tônica', back: 'Centro. Nota 1. Acorde I.', category: 'Harmonia' },
  { id: 'harm-dom', front: 'Dominante', back: 'V/V7. Puxa para tônica.', category: 'Harmonia' },
  { id: 'harm-sub', front: 'Subdominante', back: 'IV/ii. Afasta da tônica.', category: 'Harmonia' },
  { id: 'harm-inv', front: 'Inversão', back: 'Nota diferente da raiz no baixo. C/E, C/G.', category: 'Harmonia' }
];

export const FLASHCARDS: FlashcardCard[] = [
  ...CURRICULUM_CARDS,
  ...NOTE_CARDS,
  ...INTERVAL_CARDS,
  ...SCALE_CARDS,
  ...CHORD_CARDS,
  ...TECHNIQUE_CARDS
];

export const FLASHCARD_CATEGORIES = Array.from(new Set(FLASHCARDS.map((card) => card.category))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
