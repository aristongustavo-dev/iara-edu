import React, { useEffect, useMemo, useState } from 'react';
import { speakQuestion, stopSpeaking, speechSupported } from '@/lib/speech';
import { tipFor } from '@/lib/study';

export default function StationActivityModal({ subject, questions = [], points, onCorrect, onDone }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);

  const q = questions[idx];
  const total = questions.length || 1;
  const isLast = idx + 1 >= total;
  const progress = Math.round(((idx + (picked !== null ? 1 : 0)) / total) * 100);
  const ratio = correct / total;
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.3 ? 1 : 0;

  const finish = (meta) => {
    if (done) return;
    setDone(true);
    onDone && onDone(correct, meta);
  };

  const answer = (i) => {
    if (picked !== null || !q || finished) return;
    setPicked(i);
    if (i === q.a) {
      setCorrect((c) => c + 1);
      onCorrect && onCorrect();
    }
  };

  const next = () => {
    if (picked === null) return;
    stopSpeaking();
    setShowHint(false);
    if (isLast) {
      setFinished(true);
    } else {
      setPicked(null);
      setIdx((n) => n + 1);
    }
  };

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    const handler = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const n = Number(e.key);
      if (!finished && picked === null && n >= 1 && n <= (q?.opts?.length || 0)) {
        e.preventDefault();
        answer(n - 1);
      } else if (!finished && e.key === 'Enter' && picked !== null) {
        e.preventDefault();
        next();
      } else if (e.key.toLowerCase() === 'h' && !finished) {
        e.preventDefault();
        setShowHint((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked, idx, finished, q]);

  const hint = useMemo(() => (q ? tipFor(q, subject?.cat || subject?.id) : ''), [q, subject]);

  const subjectColor = subject?.color || '#7c3aed';

  return (
    <div className="absolute inset-0 z-[96] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[94vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-3 text-white" style={{ background: `linear-gradient(90deg, ${subjectColor}, #4f46e5)` }}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl shrink-0">{subject?.emoji || '🧠'}</span>
            <div className="min-w-0">
              <h2 className="font-bold text-sm truncate">{subject?.subject || subject?.label || 'Estação do Saber'}</h2>
              <p className="text-[10px] text-white/80 truncate">Atividade • {idx + 1} de {total} • +4 💎 por acerto</p>
            </div>
          </div>
          <button onClick={() => finish()} className="text-white/80 hover:text-white font-black text-xl leading-none px-1">✕</button>
        </div>

        <div className="h-1.5 bg-gray-100">
          <div className="h-full bg-gradient-to-r from-emerald-400 to-indigo-500 transition-all" style={{ width: `${finished ? 100 : progress}%` }} />
        </div>

        {!finished ? (
          <div className="p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-gray-500">
                ✅ {correct} acerto{correct === 1 ? '' : 's'} nesta atividade
              </span>
              <span className="text-[11px] font-bold text-amber-600">💎 {points ?? 0} na carteira</span>
            </div>

            <div className="flex items-start gap-2 mb-3">
              <p className="flex-1 text-gray-800 font-semibold text-sm leading-snug">{q?.q}</p>
              <div className="flex flex-col gap-1 shrink-0">
                {speechSupported() && (
                  <button
                    onClick={() => speakQuestion(q)}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-100"
                    aria-label="Ouvir a pergunta"
                  >
                    🔊 Ouvir
                  </button>
                )}
                <button
                  onClick={() => setShowHint((v) => !v)}
                  className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-700 hover:bg-amber-100"
                >
                  💡 Dica
                </button>
              </div>
            </div>

            {showHint && (
              <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-800">
                <b>Dica:</b> {hint}
              </div>
            )}

            <div className="grid gap-2">
              {q?.opts?.map((o, i) => {
                let cls = 'bg-gray-50 hover:bg-indigo-50 border-gray-200 text-gray-800';
                if (picked !== null) {
                  if (i === q.a) cls = 'bg-green-50 border-green-400 text-green-800';
                  else if (i === picked) cls = 'bg-red-50 border-red-400 text-red-700';
                  else cls = 'bg-gray-50 border-gray-200 text-gray-400';
                }
                return (
                  <button key={i} onClick={() => answer(i)} className={`text-left px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors ${cls}`}>
                    <span className="inline-flex w-5 h-5 mr-2 items-center justify-center rounded-md bg-white/70 border border-black/10 text-[10px] font-black text-gray-500 align-middle">
                      {String.fromCharCode(65 + i)}
                    </span>
                    {o}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="mt-4 space-y-3">
                <div className={`rounded-xl p-3 text-xs border ${picked === q.a ? 'bg-green-50 border-green-200 text-green-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                  <p className="font-bold">
                    {picked === q.a ? '✅ Isso mesmo! +4 💎 e +2 🪵 +1 🪨 +1 🧱' : `❌ Quase! A resposta certa é: ${q.opts[q.a]}`}
                  </p>
                  <p className="mt-1 opacity-90">{hint}</p>
                </div>
                <button
                  onClick={next}
                  className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm hover:opacity-90 transition-opacity"
                >
                  {isLast ? '🏁 Ver resultado' : 'Próxima questão ➜'}
                </button>
                <p className="text-center text-[10px] text-gray-400">Atalhos: 1–4 respondem • H mostra a dica • Enter avança</p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 overflow-y-auto text-center">
            <div className="text-5xl mb-2">{stars >= 3 ? '🏆' : stars === 2 ? '🌟' : stars === 1 ? '💪' : '📚'}</div>
            <h3 className="font-display font-bold text-xl text-gray-800">
              {stars >= 3 ? 'Atividade perfeita!' : stars === 2 ? 'Muito bem!' : stars === 1 ? 'Bom começo!' : 'Hora de praticar mais!'}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Você acertou <b className="text-indigo-600">{correct}</b> de <b>{total}</b> questões da estação de {subject?.subject || subject?.label}.
            </p>

            <div className="flex justify-center gap-2 my-4 text-2xl" aria-label={`${stars} estrelas`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < stars ? '' : 'opacity-20 grayscale'}>⭐</span>
              ))}
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 p-4 text-left space-y-1.5 max-w-md mx-auto">
              <p className="text-xs font-bold text-gray-700">Recompensas desta atividade</p>
              <p className="text-xs text-gray-600">💎 {correct * 4} Pontos de Exploração</p>
              <p className="text-xs text-gray-600">🪵 {correct * 2} Madeira · 🪨 {correct} Pedra · 🧱 {correct} Blocos</p>
              <p className="text-xs text-gray-600">✨ +{correct * 10} XP · 🪙 +{correct * 5} moedas</p>
              {ratio >= 0.6 ? (
                <p className="text-xs font-bold text-green-700">✅ Estação concluída! Você pode voltar sempre para praticar.</p>
              ) : (
                <p className="text-xs font-bold text-amber-700">🎯 Acerte pelo menos 3 de {total} para concluir a estação.</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 justify-center mt-5">
              <button
                onClick={() => finish({ retry: true })}
                className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200"
              >
                🔁 Praticar outra rodada
              </button>
              <button
                onClick={() => finish()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold hover:opacity-90"
              >
                🏠 Voltar ao mundo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
