import {
  QUESTIONS,
  SUBJECT_QUESTIONS,
  poolForLevel,
} from '@/game/worldContent';

// ── Metadados das matérias (mesmas chaves usadas no Mundo 3D) ────────────
export const STUDY_SUBJECTS = [
  { id: 'matematica', label: 'Matemática', emoji: '🧮', color: 'from-violet-500 to-indigo-600', tint: 'bg-violet-50 text-violet-700' },
  { id: 'portugues', label: 'Língua Portuguesa', emoji: '📖', color: 'from-sky-500 to-blue-600', tint: 'bg-sky-50 text-sky-700' },
  { id: 'ciencias', label: 'Ciências', emoji: '🔬', color: 'from-emerald-500 to-teal-600', tint: 'bg-emerald-50 text-emerald-700' },
  { id: 'historia', label: 'História', emoji: '🏛️', color: 'from-amber-500 to-orange-600', tint: 'bg-amber-50 text-amber-700' },
  { id: 'geografia', label: 'Geografia', emoji: '🌍', color: 'from-rose-500 to-red-600', tint: 'bg-rose-50 text-rose-700' },
  { id: 'arte', label: 'Arte', emoji: '🎨', color: 'from-pink-500 to-fuchsia-600', tint: 'bg-pink-50 text-pink-700' },
  { id: 'educacao_fisica', label: 'Educação Física', emoji: '⚽', color: 'from-lime-500 to-green-600', tint: 'bg-lime-50 text-lime-700' },
  { id: 'ingles', label: 'Língua Inglesa', emoji: '🇬🇧', color: 'from-indigo-500 to-blue-700', tint: 'bg-indigo-50 text-indigo-700' },
  { id: 'ensino_religioso', label: 'Ensino Religioso', emoji: '🕊️', color: 'from-purple-500 to-violet-700', tint: 'bg-purple-50 text-purple-700' },
];

export const MIXED_SUBJECT = {
  id: 'misto',
  label: 'Todas as matérias',
  emoji: '🌈',
  color: 'from-amber-400 via-orange-500 to-rose-500',
  tint: 'bg-amber-50 text-amber-700',
};

export const LEVEL_LABEL = {
  '6_ano_fund': '6º ano do Fundamental',
  '7_ano_fund': '7º ano do Fundamental',
  '8_ano_fund': '8º ano do Fundamental',
  '9_ano_fund': '9º ano do Fundamental',
  '1_medio': '1ª série do Ensino Médio',
  '2_medio': '2ª série do Ensino Médio',
  '3_medio': '3ª série do Ensino Médio',
};

export const subjectMeta = (subjectId) =>
  STUDY_SUBJECTS.find((s) => s.id === subjectId) || MIXED_SUBJECT;

const dedupe = (list) => {
  const seen = new Set();
  return list.filter((q) => {
    const key = q.q;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/** Pool de questões da matéria já filtrado pela série do aluno. */
export const buildPool = (subjectId, level) => {
  if (subjectId === 'misto') {
    const all = dedupe([
      ...Object.values(SUBJECT_QUESTIONS).flat(),
      ...QUESTIONS,
    ]);
    return poolForLevel(all, level, 8);
  }
  const base = SUBJECT_QUESTIONS[subjectId] || QUESTIONS;
  return poolForLevel(base, level, 4);
};

export const countForLevel = (subjectId, level) => buildPool(subjectId, level).length;

/** Embaralha sem repetir. */
export const shuffle = (list) => {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const hashString = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const seededShuffle = (list, seed) => {
  const arr = [...list];
  const rnd = mulberry32(seed);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Desafio do dia: mesma sequência para o mesmo aluno no mesmo dia
 * (assim o professor pode comentar o desafio em sala).
 */
export const dailyQuestions = (email, level, count = 5) => {
  const today = new Date().toISOString().slice(0, 10);
  const seed = hashString(`${email || 'anon'}-${today}`);
  return seededShuffle(buildPool('misto', level), seed).slice(0, count);
};

// ── Dicas de estudo (mostradas depois de cada resposta) ──────────────────
export const TIPS = {
  numeros: 'Dica: reescreva os números na mesma forma (fração, decimal ou potência) antes de calcular.',
  fracoes: 'Dica: para somar ou subtrair frações, iguale os denominadores. Na multiplicação, multiplique numerador por numerador.',
  porcentagem: 'Dica: x% de N = (x ÷ 100) × N. Aumentos e descontos podem ser aplicados em sequência.',
  geometria: 'Dica: desenhe a figura e anote as medidas conhecidas. Perímetro é a soma dos lados; área depende da forma.',
  algebra: 'Dica: isole a incógnita fazendo a mesma operação nos dois lados da equação.',
  medidas: 'Dica: converta todas as unidades para a mesma antes de comparar ou calcular.',
  probabilidade: 'Dica: probabilidade = casos favoráveis ÷ casos possíveis. Em eventos independentes, multiplique as chances.',
  final: 'Dica: leia o enunciado duas vezes e destaque os dados numéricos antes de resolver.',
  matematica: 'Dica: escreva o que o problema pede e os dados que ele dá. Depois escolha a operação que liga os dois.',
  portugues: 'Dica: volte ao trecho do texto e procure pistas de sentido, tempo verbal e intenção do autor.',
  ciencias: 'Dica: relacione o fenômeno com a transformação de energia ou de matéria que ele provoca.',
  historia: 'Dica: localize o fato no tempo e pense em causas e consequências, não só na data.',
  geografia: 'Dica: conecte o conteúdo ao espaço: localização, clima, população e atividade econômica.',
  arte: 'Dica: observe os elementos da linguagem artística (cor, forma, som, corpo, espaço) e o contexto da obra.',
  educacao_fisica: 'Dica: associe o conteúdo à prática segura: aquecimento, técnica, regras e saúde.',
  ingles: 'Dica: procure o verbo e o tempo verbal da frase; isso indica a estrutura correta.',
  ensino_religioso: 'Dica: relacione a questão ao respeito, ao diálogo e à diversidade de crenças.',
};

export const tipFor = (question, subjectId) =>
  question?.explica ||
  TIPS[question?.cat] ||
  TIPS[subjectId] ||
  'Dica: leia a pergunta com calma e elimine as alternativas que não combinam com o enunciado.';

export const correctText = (question) => {
  if (!question) return '';
  if (Array.isArray(question.opts)) return question.opts[question.a];
  const opt = (question.options || []).find((o) => o.id === question.correct_answer);
  return opt?.text || '';
};

// ── Progresso salvo no aparelho (não depende da nuvem) ───────────────────
const STATS_KEY = (email) => `iara_study_stats_${email || 'anon'}`;

export const emptyStats = () => ({ total: 0, correct: 0, sessions: 0, bySubject: {} });

export const loadStudyStats = (email) => {
  try {
    const raw = localStorage.getItem(STATS_KEY(email));
    if (!raw) return emptyStats();
    const parsed = JSON.parse(raw);
    return { ...emptyStats(), ...parsed, bySubject: parsed.bySubject || {} };
  } catch (e) {
    return emptyStats();
  }
};

export const recordStudySession = (email, subjectId, correct, total) => {
  const stats = loadStudyStats(email);
  const subject = stats.bySubject[subjectId] || { total: 0, correct: 0 };
  const next = {
    ...stats,
    total: stats.total + total,
    correct: stats.correct + correct,
    sessions: stats.sessions + 1,
    lastPlayed: new Date().toISOString(),
    bySubject: {
      ...stats.bySubject,
      [subjectId]: { total: subject.total + total, correct: subject.correct + correct },
    },
  };
  try {
    localStorage.setItem(STATS_KEY(email), JSON.stringify(next));
  } catch (e) { /* ignore */ }
  return next;
};

export const masteryOf = (stats, subjectId) => {
  const row = stats?.bySubject?.[subjectId];
  if (!row || !row.total) return 0;
  return Math.round((row.correct / row.total) * 100);
};

export const totalMastery = (stats) => {
  if (!stats?.total) return 0;
  return Math.round((stats.correct / stats.total) * 100);
};
