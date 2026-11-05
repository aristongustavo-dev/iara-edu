// Leitura em voz alta (acessibilidade + apoio a quem está aprendendo a ler).
// Usa a Web Speech API nativa: não precisa de chave, servidor ou download.

export const speechSupported = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

const pickVoice = () => {
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => /pt[-_]BR/i.test(v.lang)) ||
      voices.find((v) => /^pt/i.test(v.lang)) ||
      null
    );
  } catch (e) {
    return null;
  }
};

export function stopSpeaking() {
  if (!speechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch (e) { /* ignore */ }
}

/**
 * Lê um texto em português do Brasil.
 * Retorna true quando o navegador aceitou a leitura.
 */
export function speak(text, { rate = 0.95, onEnd } = {}) {
  if (!speechSupported() || !text) return false;
  try {
    stopSpeaking();
    const clean = String(text).replace(/\s+/g, ' ').trim();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'pt-BR';
    utterance.rate = rate;
    utterance.pitch = 1;
    const voice = pickVoice();
    if (voice) utterance.voice = voice;
    if (onEnd) utterance.onend = onEnd;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch (e) {
    return false;
  }
}

/** Lê uma questão de múltipla escolha por completo (enunciado + opções). */
export function speakQuestion(question) {
  if (!question) return false;
  const options = (question.opts || question.options || [])
    .map((opt, i) => `${String.fromCharCode(65 + i)}: ${typeof opt === 'string' ? opt : opt.text}`)
    .join('. ');
  return speak(`${question.q || question.statement}. ${options ? `Opções. ${options}` : ''}`);
}
