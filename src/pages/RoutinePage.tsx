import { useState } from 'react';
import { Link } from '../router';
import { Metronome } from '../components/Metronome';
import { PracticeTimer } from '../components/PracticeTimer';
import { routineById } from '../data/routines';
import { useProgress } from '../state/useProgress';

export function RoutinePage({ routineId }: { routineId: string }) {
  const routine = routineById(routineId);
  const { practice } = useProgress();
  const [done, setDone] = useState<Record<number, boolean>>({});

  return (
    <div className="page">
      <p><Link to="/pratica">← Prática</Link></p>
      <span className="tag">{routine.level}</span>
      <h1>{routine.name}</h1>
      <p>{routine.goal} · {routine.totalMin} min</p>

      <div className="grid two">
        <div className="card">
          <h2>Passos</h2>
          <ol className="routine-list">
            {routine.steps.map((s, i) => (
              <li key={i} className={done[i] ? 'done' : ''}>
                <label>
                  <input type="checkbox" checked={Boolean(done[i])} onChange={(e) => setDone((d) => ({ ...d, [i]: e.target.checked }))} />
                  <strong>{s.title}</strong> <span className="muted">({s.durationMin} min · {s.kind})</span>
                  <p>{s.instructions}</p>
                </label>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <Metronome />
          <PracticeTimer focus={routine.name} onComplete={(minutes, focus, notes) => practice(minutes, focus, notes)} />
        </div>
      </div>
    </div>
  );
}
