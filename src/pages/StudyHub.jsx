import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { awardReward, trackMissionProgress } from '@/lib/gamification';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/ui/metrics';
import Celebration from '@/components/ui/Celebration';
import { cn, gradeLabel } from '@/lib/utils';
import {
  STUDY_SUBJECTS, MIXED_SUBJECT, LEVEL_LABEL,
  buildPool, shuffle, dailyQuestions, tipFor,
  loadStudyStats, recordStudySession, masteryOf, totalMastery,
} from '@/lib/study';
import { speakQuestion, stopSpeaking, speechSupported } from '@/lib/speech';

const SIZES = [5, 10, 15];
const LETTERS = ['A', 'B', 'C', 'D'];

const ScoreRing = ({ score }) => {
  const great = score >= 70;
  return (
    <div className="relative w-40 h-40 rounded-full bg-muted flex items-center justify-center">
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: `conic-gradient(${great ? '#10b981' : '#f59e0b'} ${score * 3.6}deg, #f1f0f7 0deg)` }}
      />
      <div className="absolute inset-2.5 rounded-full bg-card flex flex-col items-center justify-center">
        <span className="text-4xl font-display font-bold">{score}%</span>
        <span className="text-xs text-muted-foreground">de acerto</span>
      </div>
    </div>
  );
};

const StudyHub = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const userEmail = user?.email;
  const level = user?.grade_level || '6_ano_fund';
  const levelLabel = LEVEL_LABEL[level] || gradeLabel(level);

  const [phase, setPhase] = useState('home');
  const [size, setSize] = useState(5);
  const [session, setSession] = useState(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState(() => loadStudyStats(userEmail));
  const [autoRead, setAutoRead] = useState(() => {
    try { return localStorage.getItem('iara_study_autoread') === '1'; } catch (e) { return false; }
  });

  useEffect(() => {
    setStats(loadStudyStats(user?.email));
  }, [user?.email]);

  useEffect(() => {
    try { localStorage.setItem('iara_study_autoread', autoRead ? '1' : '0'); } catch (e) { /* ignore */ }
  }, [autoRead]);

  const list = session?.list || [];
  const q = list[idx];
  const total = list.length;
  const currentStreak = useMemo(() => {
    let streak = 0;
    for (let i = answers.length - 1; i >= 0; i -= 1) {
      if (!answers[i].correct) break;
      streak += 1;
    }
    return streak;
  }, [answers]);

  const start = (subjectId, count = size, daily = false) => {
    stopSpeaking();
    const pool = daily
      ? dailyQuestions(userEmail, level, count)
      : shuffle(buildPool(subjectId, level)).slice(0, count);
    if (!pool.length) return;
    setSession({ subjectId, daily, list: pool });
    setIdx(0);
    setPicked(null);
    setAnswers([]);
    setResult(null);
    setPhase('playing');
  };

  const answer = (optionIndex) => {
    if (picked !== null || !q) return;
    const correct = optionIndex === q.a;
    setPicked(optionIndex);
    setAnswers((prev) => [...prev, { question: q, picked: optionIndex, correct }]);
  };

  const finish = () => {
    const correctCount = answers.filter((a) => a.correct).length;
    const score = total ? Math.round((correctCount / total) * 100) : 0;
    let xp = 0;
    let coins = 0;
    let leveledUp = false;

    if (userEmail) {
      const reward = awardReward(userEmail, 'WORLD_COLLECT', {
        extraXp: correctCount * 10,
        extraCoins: correctCount * 5,
      });
      if (score === 100) awardReward(userEmail, 'QUESTAO_PERFEITA');
      trackMissionProgress(userEmail, 'activities_today');
      trackMissionProgress(userEmail, 'activities_week');
      if (correctCount > 0) trackMissionProgress(userEmail, 'correct_today', correctCount);
      if (score === 100) trackMissionProgress(userEmail, 'perfect_week');
      xp = (reward?.xpGain || 0) + (score === 100 ? 30 : 0);
      coins = reward?.coinGain || 0;
      leveledUp = !!reward?.leveledUp;
      setStats(recordStudySession(userEmail, session.subjectId, correctCount, total));
      refreshUser();
    }

    setResult({ score, xp, coins, leveledUp, correctCount, wrong: answers.filter((a) => !a.correct) });
    setPhase('summary');
  };

  const next = () => {
    if (picked === null) return;
    if (idx + 1 >= total) finish();
    else {
      setIdx((i) => i + 1);
      setPicked(null);
      stopSpeaking();
    }
  };

  const reset = () => {
    stopSpeaking();
    setPhase('home');
    setSession(null);
    setPicked(null);
    setAnswers([]);
    setResult(null);
  };

  // Leitura automática (opcional) ao trocar de questão
  useEffect(() => {
    if (phase === 'playing' && autoRead && q) speakQuestion(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, idx, autoRead]);

  // Atalhos de teclado: 1-4 responde, Enter avança
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const handler = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const n = Number(e.key);
      if (picked === null && n >= 1 && n <= 4) {
        e.preventDefault();
        answer(n - 1);
      } else if (e.key === 'Enter' && picked !== null) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, picked, idx, answers]);

  const meta = session?.subjectId === 'misto' ? MIXED_SUBJECT : STUDY_SUBJECTS.find((s) => s.id === session?.subjectId);
  const overall = totalMastery(stats);

  // ── TELA INICIAL ──────────────────────────────────────────────────────
  if (phase === 'home') {
    return (
      <div className="space-y-6 animate-pop-in">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground">🧠 Central de Estudos</h1>
            <p className="text-muted-foreground mt-1">
              Treine no seu ritmo, com explicações e áudio. As questões seguem a sua série.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge tone="primary">🎓 {levelLabel}</Badge>
            <Badge tone="success">📈 {overall}% de acerto geral</Badge>
          </div>
        </header>

        <section className="rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <span className="absolute -right-6 -top-8 text-[120px] opacity-20 select-none">🌞</span>
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
            <span className="text-5xl">🗓️</span>
            <div className="flex-1">
              <h2 className="font-heading font-bold text-2xl">Desafio do dia</h2>
              <p className="text-white/90 text-sm mt-1 max-w-xl">
                5 perguntas de matérias diferentes, escolhidas para a sua série. Todo dia um novo desafio —
                e a mesma sequência para a turma toda.
              </p>
            </div>
            <Button
              size="lg"
              onClick={() => start('misto', 5, true)}
              className="shrink-0 bg-white text-orange-600 hover:bg-white/90 shadow-md"
            >
              Começar agora →
            </Button>
          </div>
        </section>

        <section className="card-playful p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <h3 className="font-heading font-bold text-lg mb-1">Quantas questões por treino?</h3>
            <p className="text-xs text-muted-foreground">Você pode parar quando quiser — cada acerto vale XP e milhos.</p>
          </div>
          <div className="flex gap-2">
            {SIZES.map((n) => (
              <button
                key={n}
                onClick={() => setSize(n)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all',
                  size === n
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/40',
                )}
              >
                {n} questões
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading font-bold text-xl">Escolha uma matéria</h2>
            <span className="text-xs text-muted-foreground">Toque no cartão para começar</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STUDY_SUBJECTS.map((subject) => {
              const mastery = masteryOf(stats, subject.id);
              const count = buildPool(subject.id, level).length;
              return (
                <button
                  key={subject.id}
                  onClick={() => start(subject.id)}
                  disabled={count === 0}
                  className="card-playful p-5 text-left transition-all hover:-translate-y-1 hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  <div className="flex items-center gap-3">
                    <span className={cn('w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-2xl text-white shadow-md', subject.color)}>
                      {subject.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading font-bold text-foreground truncate">{subject.label}</h3>
                      <p className="text-xs text-muted-foreground">{count} questões da sua série</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <ProgressBar value={mastery} className="flex-1 h-2" />
                    <span className="text-xs font-bold text-muted-foreground w-10 text-right">{mastery}%</span>
                  </div>
                  <p className="text-[11px] font-bold text-primary mt-2">
                    {mastery === 0 ? 'Começar a treinar →' : mastery < 60 ? 'Reforçar esta matéria →' : 'Manter o ritmo →'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: '1️⃣', title: 'Escolha', desc: 'Selecione a matéria ou o desafio do dia.' },
            { icon: '2️⃣', title: 'Responda', desc: 'Use o mouse, o toque ou as teclas 1 a 4.' },
            { icon: '3️⃣', title: 'Entenda', desc: 'Veja a resposta certa, a dica e ouça em voz alta.' },
          ].map((step) => (
            <div key={step.title} className="card-playful p-5">
              <span className="text-2xl">{step.icon}</span>
              <h3 className="font-heading font-bold mt-2">{step.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{step.desc}</p>
            </div>
          ))}
        </section>
      </div>
    );
  }

  // ── TELA DE JOGO ──────────────────────────────────────────────────────
  if (phase === 'playing' && q) {
    const isCorrect = picked === q.a;
    const answered = picked !== null;
    const tip = tipFor(q, session.subjectId);
    const progress = ((idx + (answered ? 1 : 0)) / total) * 100;

    return (
      <div className="max-w-2xl mx-auto space-y-5 animate-pop-in">
        <div className="flex items-center justify-between gap-3">
          <button onClick={reset} className="text-sm font-bold text-muted-foreground hover:text-foreground">← Sair</button>
          <div className="flex items-center gap-2">
            <Badge tone="primary">{meta?.emoji} {meta?.label}</Badge>
            <Badge tone="neutral">{levelLabel}</Badge>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge tone="primary">Questão {idx + 1} de {total}</Badge>
          <div className="flex-1"><ProgressBar value={progress} /></div>
          <span className="text-xs font-bold text-amber-600 whitespace-nowrap">🔥 {currentStreak}</span>
        </div>

        <div className="card-playful p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <h2 className="flex-1 font-heading text-xl sm:text-2xl font-bold leading-snug">{q.q}</h2>
            {speechSupported() && (
              <button
                onClick={() => speakQuestion(q)}
                className="shrink-0 rounded-xl border-2 border-primary/30 bg-primary/5 px-3 py-2 text-xs font-bold text-primary hover:bg-primary/10"
                aria-label="Ouvir a questão em voz alta"
              >
                🔊 Ouvir
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.opts.map((opt, i) => {
              const chosen = picked === i;
              const showCorrect = answered && i === q.a;
              const showWrong = answered && chosen && i !== q.a;
              return (
                <button
                  key={i}
                  onClick={() => answer(i)}
                  disabled={answered}
                  aria-pressed={chosen}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border-2 p-4 text-left font-semibold transition-all text-sm sm:text-base',
                    !answered && 'border-border hover:border-primary/50 hover:bg-primary/5 hover:-translate-y-0.5',
                    showCorrect && 'border-emerald-500 bg-emerald-50 text-emerald-800',
                    showWrong && 'border-rose-500 bg-rose-50 text-rose-800',
                    answered && !chosen && !showCorrect && 'border-border opacity-60',
                  )}
                >
                  <span className={cn(
                    'w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center text-sm font-bold',
                    showCorrect ? 'border-emerald-500 bg-emerald-500 text-white' : showWrong ? 'border-rose-500 bg-rose-500 text-white' : 'border-border text-muted-foreground',
                  )}>
                    {showCorrect ? '✓' : showWrong ? '✗' : LETTERS[i]}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div aria-live="polite">
            {answered && (
              <div className={cn(
                'rounded-2xl p-4 text-sm border-2 space-y-1',
                isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800',
              )}>
                <p className="font-bold">
                  {isCorrect ? '✅ Acertou! +10 XP' : `❌ Quase! A resposta certa é: ${q.opts[q.a]}`}
                </p>
                <p className="opacity-90">{tip}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => setAutoRead((v) => !v)}
              className={cn('text-xs font-bold rounded-lg px-2 py-1 transition-colors', autoRead ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground')}
              aria-pressed={autoRead}
            >
              🔊 Leitura automática {autoRead ? 'ON' : 'OFF'}
            </button>
            {answered ? (
              <Button onClick={next}>{idx + 1 >= total ? 'Ver resultado 🏁' : 'Próxima →'}</Button>
            ) : (
              <span className="text-xs text-muted-foreground">Toque em uma alternativa ou use 1–4</span>
            )}
          </div>
        </div>

        <p className="text-center text-[11px] text-muted-foreground">
          Atalhos: <b>1–4</b> respondem • <b>Enter</b> avança • <b>🔊</b> lê em voz alta
        </p>
      </div>
    );
  }

  // ── RESUMO ────────────────────────────────────────────────────────────
  if (phase === 'summary' && result) {
    const great = result.score >= 70;
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        {great && <Celebration score={result.score} xp={result.xp} coins={result.coins} />}
        <div className="card-playful p-6 sm:p-8 text-center space-y-5 animate-pop-in">
          <h1 className="text-3xl font-display font-bold">
            {result.score === 100 ? 'Perfeito! 🌟' : great ? 'Mandou bem! 🚀' : 'Continue praticando! 💪'}
          </h1>
          <div className="flex justify-center"><ScoreRing score={result.score} /></div>

          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
              <p className="text-xl font-bold text-amber-600">⚡ +{result.xp} XP</p>
              <p className="text-xs text-amber-700/70">experiência ganha</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
              <p className="text-xl font-bold text-emerald-600">🌽 +{result.coins}</p>
              <p className="text-xs text-emerald-700/70">milhos para a fazenda</p>
            </div>
          </div>

          {result.leveledUp && <Badge tone="success" className="text-sm px-3 py-1">🎉 Você subiu de nível!</Badge>}

          {result.wrong.length > 0 ? (
            <div className="text-left space-y-3">
              <h2 className="font-heading font-bold text-lg">📝 Revisar o que errou</h2>
              {result.wrong.map((item, i) => (
                <div key={i} className="rounded-2xl border border-border bg-muted/40 p-4 space-y-1.5">
                  <p className="font-bold text-sm text-foreground">{item.question.q}</p>
                  <p className="text-xs text-rose-600">
                    Você marcou: {item.question.opts[item.picked]}
                  </p>
                  <p className="text-xs font-bold text-emerald-700">
                    Correta: {item.question.opts[item.question.a]}
                  </p>
                  <p className="text-xs text-muted-foreground">{tipFor(item.question, session.subjectId)}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-bold text-emerald-700">
              🏆 Você acertou tudo! Que tal aumentar o número de questões no próximo treino?
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Button variant="outline" onClick={() => start(session.subjectId, total)}>Treinar de novo</Button>
            <Button variant="secondary" onClick={reset}>Trocar matéria</Button>
            <Button onClick={() => navigate('/MyReport')}>Ver relatório</Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default StudyHub;
