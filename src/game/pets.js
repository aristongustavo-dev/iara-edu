// Pets que acompanham o explorador no Mundo 3D.
// O pet escolhido fica salvo no personagem (pet_id / pet_name) e aparece
// caminhando ao lado do avatar dentro do mundo.

export const PETS = [
  {
    id: 'lobinho',
    name: 'Lobinho',
    emoji: '🐺',
    shape: 'ears',
    power: 'Coragem',
    desc: 'O companheiro corajoso que nunca abandona a aventura.',
    colors: { body: '#8D9AA8', belly: '#E8EDF2', accent: '#4E5A66', eye: '#1F2937' },
  },
  {
    id: 'gatinho',
    name: 'Gatinho',
    emoji: '🐱',
    shape: 'ears',
    power: 'Curiosidade',
    desc: 'Adora descobrir pistas escondidas pelo mundo.',
    colors: { body: '#F2B56B', belly: '#FFE7C2', accent: '#C9803A', eye: '#14532D' },
  },
  {
    id: 'coelhinho',
    name: 'Coelhinho',
    emoji: '🐰',
    shape: 'long-ears',
    power: 'Agilidade',
    desc: 'Pula mais alto que todo mundo e fareja respostas certas.',
    colors: { body: '#F4F1EA', belly: '#FFFFFF', accent: '#E8A0B4', eye: '#7C2D12' },
  },
  {
    id: 'raposinha',
    name: 'Raposinha',
    emoji: '🦊',
    shape: 'ears',
    power: 'Esperteza',
    desc: 'Rápida como o vento e cheia de boas ideias.',
    colors: { body: '#E8823A', belly: '#FFE3C9', accent: '#8D3B12', eye: '#1F2937' },
  },
  {
    id: 'pandinha',
    name: 'Pandinha',
    emoji: '🐼',
    shape: 'round-ears',
    power: 'Calma',
    desc: 'Lembra que estudar com calma é o segredo do sucesso.',
    colors: { body: '#F5F5F5', belly: '#FFFFFF', accent: '#2B2B2B', eye: '#111827' },
  },
  {
    id: 'corujinha',
    name: 'Corujinha',
    emoji: '🦉',
    shape: 'wings',
    power: 'Sabedoria',
    desc: 'A mascote dos estudos: enxerga no escuro e nunca erra a dica.',
    colors: { body: '#8D6E63', belly: '#E8D5C2', accent: '#4E342E', eye: '#FBBF24' },
  },
  {
    id: 'pinguim',
    name: 'Pinguim',
    emoji: '🐧',
    shape: 'wings',
    power: 'Trabalho em equipe',
    desc: 'Sempre pronto para ajudar os colegas na missão.',
    colors: { body: '#263238', belly: '#FFFFFF', accent: '#F59E0B', eye: '#111827' },
  },
  {
    id: 'dragaozinho',
    name: 'Dragãozinho',
    emoji: '🐲',
    shape: 'wings-tail',
    power: 'Imaginação',
    desc: 'Um dragãozinho amigável que solta faíscas de criatividade.',
    colors: { body: '#4ADE80', belly: '#DCFCE7', accent: '#15803D', eye: '#7C2D12' },
  },
  {
    id: 'tartaruguinha',
    name: 'Tartaruguinha',
    emoji: '🐢',
    shape: 'shell',
    power: 'Persistência',
    desc: 'Devagar e sempre: quem pratica todo dia aprende mais.',
    colors: { body: '#65A30D', belly: '#D9F99D', accent: '#365314', eye: '#1F2937' },
  },
  {
    id: 'unicorninho',
    name: 'Unicorninho',
    emoji: '🦄',
    shape: 'horn',
    power: 'Criatividade',
    desc: 'Deixa qualquer dia de estudo mais mágico e colorido.',
    colors: { body: '#F9A8D4', belly: '#FDF2F8', accent: '#FFD700', eye: '#7E22CE' },
  },
  {
    id: 'passarinho',
    name: 'Passarinho',
    emoji: '🐦',
    shape: 'wings',
    power: 'Boa memória',
    desc: 'Canta as respostas e ajuda a lembrar de tudo.',
    colors: { body: '#38BDF8', belly: '#E0F2FE', accent: '#0369A1', eye: '#1F2937' },
  },
  {
    id: 'axolote',
    name: 'Axolote',
    emoji: '🦎',
    shape: 'gills',
    power: 'Super-regeneração',
    desc: 'Depois de um erro, ele se regenera e tenta de novo.',
    colors: { body: '#F9A8D4', belly: '#FCE7F3', accent: '#DB2777', eye: '#1F2937' },
  },
];

export const DEFAULT_PET_ID = 'lobinho';

export const petById = (id) => PETS.find((p) => p.id === id) || null;

export const petForCharacter = (character) => petById(character?.pet_id) || null;

export const petNameFor = (character) => {
  const pet = petForCharacter(character);
  if (!pet) return null;
  return character?.pet_name || pet.name;
};
