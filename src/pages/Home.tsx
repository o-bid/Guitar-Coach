import { Link } from '../router';
import { CURRICULUM, getAllLessons } from '../data/curriculum';
import { ROUTINES } from '../data/routines';
import { useProgress } from '../state/useProgress';

export function Home() {
  const { progress } = useProgress();
  const lessons = getAllLessons();
  const total = lessons.length;
  const completed = Object.keys(progress.completedLessons).length;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  const nextLesson = lessons.find((lesson) => !progress.completedLessons[lesson.id]);

  return (
    <div className="page">
      <section className="hero">
        <h1>Guitar Coach</h1>
        <p className="lead">Aprenda guitarra de forma didática: do básico aos solos. Postura, acordes, ritmo, harmonia, escalas, técnica, improvisação, afinador e progresso.</p>
        <div className="button-row">
          <Link to="/curso" className="btn primary">Começar curso</Link>
          <Link to="/pratica" className="btn">Praticar hoje</Link>
          <Link to="/afinador" className="btn">Afinar</Link>
        </div>
      </section>

      <section className="grid three">
        <div className="card stat">
          <strong>{completed}/{total}</strong>
          <span>lições concluídas</span>
          <div className="progress-bar"><div style={{ width: `${pct}%` }} /></div>
        </div>
        <div className="card stat">
          <strong>{progress.xp}</strong>
          <span>XP</span>
          <small>ganhe completando lições</small>
        </div>
        <div className="card stat">
          <strong>{progress.streak}</strong>
          <span>dias seguidos</span>
          <small>pratique diariamente</small>
        </div>
      </section>

      {nextLesson && (
        <section className="card next-lesson">
          <div>
            <span className="tag">Continue estudando</span>
            <h2>{nextLesson.title}</h2>
            <p>{nextLesson.summary}</p>
          </div>
          <Link to={`/curso/${nextLesson.moduleId}/${nextLesson.id}`} className="btn primary">
            Continuar lição
          </Link>
        </section>
      )}

      <section>
        <h2>Caminho didático</h2>
        <div className="grid three">
          {CURRICULUM.map((m) => (
            <Link key={m.id} to={`/curso/${m.id}`} className="card module-card">
              <span className="tag">{m.level}</span>
              <h3>{m.title}</h3>
              <p>{m.description}</p>
              <small>{m.lessons.length} lições</small>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2>Rotinas prontas</h2>
        <div className="grid three">
          {ROUTINES.map((r) => (
            <Link key={r.id} to={`/pratica/rotina/${r.id}`} className="card">
              <h3>{r.name}</h3>
              <p>{r.goal}</p>
              <small>{r.totalMin} min · {r.level}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Como usar</h2>
        <ol>
          <li>Siga o curso em ordem. Cada lição tem teoria, exemplo, exercício, dicas, erros comuns e quiz.</li>
          <li>Use <strong>Braço</strong> e <strong>Acordes</strong> para visualizar.</li>
          <li>Use <strong>Ritmo</strong> com metrônomo. Comece lento.</li>
          <li>Use <strong>Ouvido</strong> para treinar ouvido.</li>
          <li>Use <strong>Solo Lab</strong> quando chegar na improvisação.</li>
          <li>Afine com <strong>Afinador</strong>.</li>
        </ol>
      </section>
    </div>
  );
}
