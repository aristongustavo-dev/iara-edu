import React, { useEffect, useState } from 'react';
import { speakQuestion, stopSpeaking, speechSupported } from '@/lib/speech';
import { tipFor } from '@/lib/study';

const Overlay = ({ title, onClose, children, wide }) => (
  <div className="absolute inset-0 z-[96] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
    <div className={`w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto`}>
      <div className="sticky top-0 flex items-center justify-between px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <h2 className="font-bold text-sm">{title}</h2>
        <button onClick={onClose} className="text-white/80 hover:text-white font-black text-lg leading-none px-1">✕</button>
      </div>
      <div className="p-4">{children}</div>
    </div>
  </div>
);

export default function ChallengeModal({ subject, questions, onCorrect, onDone, points }) {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState(null);

  const q = questions[idx];

  const answer = (i) => {
    if (picked !== null || !q) return;
    setPicked(i);
    if (i === q.a) {
      setCorrect((c) => c + 1);
      onCorrect && onCorrect();
    }
  };

  const next = () => {
    if (picked === null) return;
    stopSpeaking();
    if (idx + 1 >= questions.length) onDone(correct);
    else { setPicked(null); setIdx(idx + 1); }
  };

  // Atalhos: 1–4 respondem, Enter avança
  useEffect(() => {
    const handler = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const n = Number(e.key);
      if (picked === null && n >= 1 && n <= (q?.opts?.length || 0)) {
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
  }, [picked, idx, correct]);

  // Para o áudio ao desmontar o desafio
  useEffect(() => () => stopSpeaking(), []);

  if (!q) return null;

  const isLast = idx + 1 >= questions.length;

  const header = subject ? (
    <div className="flex items-center gap-2 mb-3">
      <span className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{ background: subject.color || '#7c3aed' }}>
        {subject.emoji || '🧠'}
      </span>
      <div className="flex-1">
        <p className="text-sm font-bold text-gray-800">{subject.subject || subject.label}</p>
        {points !== undefined && (
          <p className="text-[11px] text-gray-500">💎 Pontos de Exploração na carteira: {points}</p>
        )}
      </div>
      <span className="text-xs font-bold text-gray-400">{correct}/{idx + (picked !== null ? 1 : 0)} certas</span>
    </div>
  ) : null;

  return (
    <Overlay title={`${subject?.emoji || '🧠'} ${subject?.label || 'Desafio'} — ${idx + 1}/${questions.length}`} onClose={() => onDone(correct)}>
      {header}
      <div className="flex items-start gap-2 mb-3">
        <p className="flex-1 text-gray-800 font-semibold text-sm">{q.q}</p>
        {speechSupported() && (
          <button
            onClick={() => speakQuestion(q)}
            className="shrink-0 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-100"
            aria-label="Ouvir a pergunta em voz alta"
          >
            🔊 Ouvir
          </button>
        )}
      </div>
      <div className="grid gap-2">
        {q.opts.map((o, i) => {
          let cls = 'bg-gray-100 hover:bg-indigo-100 border-gray-200 text-gray-800';
          if (picked !== null) {
            if (i === q.a) cls = 'bg-green-100 border-green-400 text-green-800';
            else if (i === picked) cls = 'bg-red-100 border-red-400 text-red-700';
            else cls = 'bg-gray-50 border-gray-200 text-gray-400';
          }
          return (
            <button key={i} onClick={() => answer(i)} className={`text-left px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${cls}`}>
              <span className="font-bold text-gray-400 mr-2">{String.fromCharCode(65 + i)}</span>
              {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-4 space-y-3">
          <div className={`rounded-xl p-3 text-xs border ${picked === q.a ? 'bg-green-50 border-green-200 text-green-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
            <p className="font-bold">
              {picked === q.a ? '✅ Certo! Pontos de Exploração ganhos.' : `❌ Quase! Resposta certa: ${q.opts[q.a]}`}
            </p>
            <p className="mt-1 opacity-90">{tipFor(q, subject?.cat || subject?.id)}</p>
          </div>
          <button
            onClick={next}
            className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm hover:opacity-90 transition-opacity"
          >
            {isLast ? '🏁 Finalizar' : 'Próxima ➜'}
          </button>
          <p className="text-center text-[10px] text-gray-400">Atalhos: 1–4 respondem • Enter avança</p>
        </div>
      )}
    </Overlay>
  );
}