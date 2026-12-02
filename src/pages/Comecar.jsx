import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { base44Client } from '@/api/base44Client';
import { AVATARS, AVATAR_COLORS, getOrCreateCharacter, resetStudentProgress } from '@/api/integrations';
import { PETS, DEFAULT_PET_ID } from '@/game/pets';
import { avatarThemeFor } from '@/game/avatarTheme';

const STEPS = [
  { id: 'avatar', emoji: '🎭', title: 'Escolha seu avatar', subtitle: 'Ele vai representar você no Mundo 3D.' },
  { id: 'pet', emoji: '🐾', title: 'Adote seu pet', subtitle: 'Seu pet caminha ao seu lado e vive as aventuras com você.' },
  { id: 'ready', emoji: '🌍', title: 'Tudo pronto!', subtitle: 'Seu mundo começa do zero. Vamos explorar?' },
];

const PetPreview = ({ pet, name }) =>
  pet ? (
    <div className="flex flex-col items-center">
      <div className="w-24 h-24 rounded-3xl bg-white/80 border-2 border-white shadow-inner flex items-center justify-center text-6xl animate-bounce-soft">
        {pet.emoji}
      </div>
      <p className="mt-2 font-display font-bold text-gray-800">{name || pet.name}</p>
      <p className="text-[11px] font-bold text-violet-600">{pet.power}</p>
    </div>
  ) : null;

export default function Comecar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [character, setCharacter] = useState(null);
  const [avatar, setAvatar] = useState('🦊');
  const [color, setColor] = useState(AVATAR_COLORS[0]);
  const [petId, setPetId] = useState(DEFAULT_PET_ID);
  const [petName, setPetName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'aluno') {
      navigate('/', { replace: true });
      return;
    }
    const c = getOrCreateCharacter(user);
    setCharacter(c);
    setAvatar(c.avatar_emoji || '🦊');
    setColor(c.color || AVATAR_COLORS[0]);
    setPetId(c.pet_id || DEFAULT_PET_ID);
    setPetName(c.pet_name || '');
  }, [user, navigate]);

  const pet = useMemo(() => PETS.find((p) => p.id === petId) || null, [petId]);
  const theme = useMemo(() => avatarThemeFor({ ...character, avatar_emoji: avatar }, 'iara'), [character, avatar]);
  const current = STEPS[step];

  const saveAll = async () => {
    if (!character) return false;
    const chosen = PETS.find((p) => p.id === petId) || PETS[0];
    setSaving(true);
    try {
      await base44Client.put('characters', character.id, {
        avatar_emoji: avatar,
        color,
        avatar_accessory: character.avatar_accessory || 'none',
        pet_id: chosen.id,
        pet_name: (petName.trim() || chosen.name).slice(0, 18),
      });
      try {
        localStorage.setItem('iara_onboarding_done', '1');
        localStorage.setItem('iara_onboarding_avatar', avatar);
        localStorage.setItem('iara_onboarding_pet', chosen.id);
        localStorage.removeItem('iara_fresh_start');
      } catch (e) { /* ignore */ }
      return true;
    } catch (e) {
      setError('Não foi possível salvar seu personagem. Tente de novo.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const enterWorld = async () => {
    const ok = await saveAll();
    if (ok) navigate('/World3D');
  };

  const goPanel = async () => {
    const ok = await saveAll();
    if (ok) navigate('/');
  };

  const restartFresh = () => {
    if (!user?.email) return;
    const ok = window.confirm('Recomeçar do zero apaga sua experiência e todo o progresso do mundo. Continuar?');
    if (ok) {
      resetStudentProgress(user.email);
      try { localStorage.setItem('iara_fresh_start', '1'); } catch (e) { /* ignore */ }
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-500 flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-2xl">
        <div className="text-center text-white mb-4">
          <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight">IARA EDU</h1>
          <p className="text-white/80 text-sm">Seu acesso do zero até o Mundo 3D ✨</p>
        </div>

        <div className="bg-white/95 backdrop-blur rounded-[2rem] shadow-2xl overflow-hidden">
          <div className="px-5 pt-5">
            <div className="flex items-center gap-2 mb-3">
              {STEPS.map((s, i) => (
                <React.Fragment key={s.id}>
                  <button
                    onClick={() => i <= step && setStep(i)}
                    disabled={i > step}
                    className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center transition-colors ${
                      i === step ? 'bg-violet-600 text-white shadow' : i < step ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {i < step ? '✓' : i + 1}
                  </button>
                  {i < STEPS.length - 1 && <div className={`flex-1 h-1 rounded-full ${i < step ? 'bg-emerald-400' : 'bg-gray-200'}`} />}
                </React.Fragment>
              ))}
            </div>
            <div className="text-center">
              <span className="text-4xl block mb-1">{current.emoji}</span>
              <h2 className="font-display font-bold text-xl text-gray-900">{current.title}</h2>
              <p className="text-xs text-gray-500 mb-4">{current.subtitle}</p>
            </div>
          </div>

          <div className="px-5 pb-4 min-h-[19rem]">
            {step === 0 && (
              <div className="space-y-4">
                <div className="mx-auto w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-100 to-indigo-100 border-2 border-white shadow-inner flex items-center justify-center text-6xl">
                  {avatar}
                </div>
                <div className="flex justify-center gap-2">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${c} ${color === c ? 'ring-4 ring-violet-300 scale-110' : 'ring-2 ring-transparent'}`}
                      aria-label="Cor do avatar"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 max-h-52 overflow-y-auto pr-1">
                  {AVATARS.map((a) => (
                    <button
                      key={a}
                      onClick={() => setAvatar(a)}
                      className={`aspect-square rounded-xl border-2 text-xl flex items-center justify-center transition-transform hover:-translate-y-0.5 ${
                        avatar === a ? 'border-violet-600 bg-violet-50 scale-110' : 'border-gray-200'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <p className="text-center text-[10px] text-gray-400">Cores do corpo também podem ser ajustadas no Estúdio do Mundo 3D.</p>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
                  {PETS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setPetId(p.id);
                        if (!petName.trim()) setPetName(p.name);
                      }}
                      className={`rounded-2xl border-2 p-2 text-center transition-all hover:-translate-y-0.5 ${
                        petId === p.id ? 'border-violet-600 bg-violet-50 shadow' : 'border-gray-200'
                      }`}
                    >
                      <span className="block text-3xl">{p.emoji}</span>
                      <span className="block text-[11px] font-bold text-gray-700 mt-0.5">{p.name}</span>
                      <span className="block text-[9px] text-violet-600">{p.power}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-violet-50 border border-violet-100 p-3">
                  <PetPreview pet={pet} name={petName} />
                  <div className="flex-1">
                    <label htmlFor="pet-name-start" className="text-[11px] font-bold text-violet-700">Dê um nome ao seu pet</label>
                    <input
                      id="pet-name-start"
                      value={petName}
                      onChange={(e) => setPetName(e.target.value.slice(0, 18))}
                      placeholder={pet?.name || 'Ex.: Bolt'}
                      className="mt-1 w-full h-10 rounded-xl border border-violet-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    />
                    <p className="text-[10px] text-gray-500 mt-1">{pet?.desc}</p>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-100 p-3 text-center">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Seu avatar</p>
                    <div className="text-4xl my-1">{avatar}</div>
                    <p className="text-xs font-bold text-gray-700">{user?.name || 'Explorador'}</p>
                    <div className="flex justify-center gap-1 mt-1">
                      <span className="w-3 h-3 rounded-full" style={{ background: theme.shirt }} />
                      <span className="w-3 h-3 rounded-full" style={{ background: theme.pants }} />
                      <span className="w-3 h-3 rounded-full" style={{ background: theme.hair }} />
                      <span className="w-3 h-3 rounded-full" style={{ background: theme.skin }} />
                    </div>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 p-3 flex flex-col items-center justify-center">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Seu pet</p>
                    <div className="text-4xl my-1">{pet?.emoji}</div>
                    <p className="text-xs font-bold text-gray-700">{petName.trim() || pet?.name}</p>
                    <p className="text-[10px] text-amber-700 font-bold">{pet?.power}</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-gray-50 border border-gray-200 p-3">
                  <p className="text-xs font-bold text-gray-700 mb-2">🎮 No Mundo 3D você vai:</p>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600">
                    <p>🚶 Explorar com WASD</p>
                    <p>🧠 Fazer atividades nas 9 estações</p>
                    <p>🌉 Reconstruir a ponte</p>
                    <p>🐾 Passear com seu pet</p>
                    <p>✨ Melhorar avatar no Estúdio</p>
                    <p>🏆 Ganhar XP, moedas e medalhas</p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-[11px] text-emerald-800 text-center">
                  ✅ Você começa no <b>nível 1 com 0 XP</b>. Todo o seu progresso será construído agora!
                </div>
                {error && <p className="text-xs text-rose-600 font-bold text-center">{error}</p>}
              </div>
            )}
          </div>

          <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between gap-2 bg-white">
            <button
              onClick={() => (step === 0 ? navigate('/acesso') : setStep(step - 1))}
              className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-bold hover:bg-gray-200"
            >
              {step === 0 ? 'Sair' : 'Voltar'}
            </button>
            {step < STEPS.length - 1 ? (
              <div className="flex items-center gap-2">
                <button onClick={goPanel} className="text-xs font-bold text-gray-400 hover:text-gray-600 px-2">
                  Pular
                </button>
                <button
                  onClick={() => setStep(step + 1)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold hover:opacity-90"
                >
                  Continuar ➜
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={enterWorld}
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 shadow-lg shadow-emerald-500/30"
                >
                  {saving ? 'Preparando…' : '🌍 Entrar no Mundo 3D'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="text-center mt-4">
          <button onClick={restartFresh} className="text-[11px] text-white/70 hover:text-white underline underline-offset-2">
            🔄 Quero recomeçar do zero outra vez
          </button>
        </div>
      </div>
    </div>
  );
}
