import { useRef } from 'react';
import { Link } from '../router';
import { useToast } from '../components/Toast';
import { CURRICULUM, getAllLessons } from '../data/curriculum';
import { useProgress } from '../state/useProgress';
import type { Progress } from '../types';

export function ProgressPage() {
  const { progress, reset, setProgress } = useProgress();
  const { toast } = useToast();
  const importRef = useRef<HTMLInputElement | null>(null);
  const total = getAllLessons().length;
  const completed = Object.keys(progress.completedLessons).length;
  const totalMinutes = progress.practiceLog.reduce((s, l) => s + l.minutes, 0);
  const scores = Object.values(progress.quizScores);
  const avgQuiz = scores.length === 0 ? 0 : Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const today = new Date();
  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const iso = date.toISOString().slice(0, 10);
    const minutes = progress.practiceLog
      .filter((entry) => entry.date === iso)
      .reduce((sum, entry) => sum + entry.minutes, 0);
    return { iso, minutes, label: date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') };
  });

  const exportProgress = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `guitar-coach-progresso-${today.toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast('Backup exportado', { kind: 'success' });
  };

  const importProgress = async (file: File) => {
    try {
      const imported = JSON.parse(await file.text()) as Partial<Progress>;
      if (
        typeof imported !== 'object'
        || typeof imported.completedLessons !== 'object'
        || typeof imported.quizScores !== 'object'
        || !Array.isArray(imported.practiceLog)
        || !Array.isArray(imported.badges)
        || typeof imported.xp !== 'number'
      ) {
        throw new Error('Formato inválido');
      }
      if (!confirm('Substituir o progresso atual por este arquivo?')) return;
      setProgress({
        completedLessons: imported.completedLessons ?? {},
        quizScores: imported.quizScores ?? {},
        xp: imported.xp ?? 0,
        streak: typeof imported.streak === 'number' ? imported.streak : 0,
        lastPracticeDate: typeof imported.lastPracticeDate === 'string' ? imported.lastPracticeDate : null,
        practiceLog: imported.practiceLog ?? [],
        badges: imported.badges ?? []
      });
      toast('Backup restaurado', { kind: 'success' });
    } catch {
      toast('Não foi possível restaurar este arquivo.', { kind: 'error' });
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  };

  return (
    <div className="page">
      <h1>Progresso</h1>
      <div className="grid three">
        <div className="card stat"><strong>{completed}/{total}</strong><span>lições</span></div>
        <div className="card stat"><strong>{progress.xp}</strong><span>XP</span></div>
        <div className="card stat"><strong>{progress.streak}</strong><span>dias seguidos</span></div>
        <div className="card stat"><strong>{totalMinutes}</strong><span>min praticados</span></div>
        <div className="card stat"><strong>{avgQuiz}%</strong><span>média quiz</span></div>
        <div className="card stat"><strong>{progress.badges.length}</strong><span>conquistas</span></div>
      </div>

      <section className="card">
        <h2>Últimos 7 dias</h2>
        <div className="week-chart" aria-label="Minutos praticados nos últimos sete dias">
          {lastSevenDays.map((day) => (
            <div className="week-day" key={day.iso}>
              <strong>{day.minutes}</strong>
              <div className="week-track" aria-hidden="true">
                <div style={{ height: `${Math.min(100, day.minutes * 2)}%` }} />
              </div>
              <span>{day.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Por módulo</h2>
        {CURRICULUM.map((m) => {
          const done = m.lessons.filter((l) => progress.completedLessons[l.id]).length;
          return (
            <div key={m.id} className="progress-row">
              <Link to={`/curso/${m.id}`}>{m.title}</Link>
              <span>{done}/{m.lessons.length}</span>
              <div className="progress-bar"><div style={{ width: `${m.lessons.length ? (done / m.lessons.length) * 100 : 0}%` }} /></div>
            </div>
          );
        })}
      </section>

      <section className="card">
        <h2>Conquistas</h2>
        {progress.badges.length === 0 ? <p className="muted">Complete lições e pratique para ganhar conquistas.</p> : (
          <div className="chips">{progress.badges.map((b) => <span key={b} className="chip">🏅 {b}</span>)}</div>
        )}
      </section>

      <section className="card">
        <h2>Histórico de prática</h2>
        {progress.practiceLog.length === 0 ? <p className="muted">Nenhum registro.</p> : (
          <ul className="log-list">{progress.practiceLog.slice(0, 30).map((l) => <li key={l.id}><strong>{l.date}</strong> · {l.minutes} min · {l.focus}{l.notes ? ` · ${l.notes}` : ''}</li>)}</ul>
        )}
      </section>

      <section className="card danger-zone">
        <h2>Zerar progresso</h2>
        <p>Remove lições concluídas, XP, streak, quizzes e registros deste navegador.</p>
        <div className="button-row">
          <button className="btn" onClick={exportProgress}>Exportar backup</button>
          <button className="btn" onClick={() => importRef.current?.click()}>Restaurar backup</button>
          <input
            ref={importRef}
            className="visually-hidden"
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importProgress(file);
            }}
          />
          <button className="btn danger" onClick={() => { if (confirm('Zerar todo o progresso?')) { reset(); toast('Progresso zerado', { kind: 'warning' }); } }}>Zerar progresso</button>
        </div>
      </section>
    </div>
  );
}
