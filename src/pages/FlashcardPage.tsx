import { useMemo, useState } from 'react';
import { Flashcard } from '../components/Flashcard';
import { FLASHCARD_CATEGORIES, FLASHCARDS } from '../data/flashcards';

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function FlashcardPage() {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [shuffle, setShuffle] = useState(false);

  const cards = useMemo(() => {
    const q = normalize(query);
    const filtered = FLASHCARDS.filter((card) => {
      const matchesCategory = category === 'all' || card.category === category;
      const matchesQuery = !q || normalize(`${card.front} ${card.back} ${card.category} ${card.hint ?? ''}`).includes(q);
      return matchesCategory && matchesQuery;
    });
    if (!shuffle) return filtered;
    return [...filtered].sort(() => Math.random() - 0.5);
  }, [category, query, shuffle]);

  return (
    <div className="page">
      <header className="page-header">
        <p className="eyebrow">Revisão ativa</p>
        <h1>Flashcards</h1>
        <p>Clique para virar. Revise termos, notas, intervalos, escalas, acordes e técnica. Total: {FLASHCARDS.length} cartas.</p>
      </header>

      <section className="card filters" aria-label="Filtros de flashcards">
        <label>
          Buscar
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar termo..." />
        </label>
        <label>
          Categoria
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Todas</option>
            {FLASHCARD_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={shuffle} onChange={(event) => setShuffle(event.target.checked)} />
          Embaralhar
        </label>
        <p className="muted">{cards.length} carta(s)</p>
      </section>

      {cards.length === 0 ? (
        <div className="card empty-state">
          <h2>Nenhuma carta</h2>
          <p>Tente outra busca ou categoria.</p>
          <button className="btn" onClick={() => { setQuery(''); setCategory('all'); }}>Limpar filtros</button>
        </div>
      ) : (
        <div className="flashcards-grid">
          {cards.map((card) => (
            <Flashcard key={`${card.id}-${card.front}`} front={card.front} back={card.back} hint={card.hint} />
          ))}
        </div>
      )}
    </div>
  );
}
