import React, { useEffect, useMemo, useState } from 'react';
import { AVATARS } from '@/api/integrations';
import { AVATAR_PALETTES, AVATAR_ACCESSORIES, avatarThemeFor } from './avatarTheme';
import { PETS, petById } from './pets';

const Overlay = ({ children, onClose, title }) => (
  <div className="absolute inset-0 z-[97] bg-black/55 backdrop-blur-sm flex items-center justify-center p-3">
    <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[94vh] flex flex-col">
      <div className="flex items-center justify-between px-5 py-3 bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 text-white">
        <div>
          <h2 className="font-bold text-sm">{title}</h2>
          <p className="text-[10px] text-white/70">Monte seu visual e escolha o pet que vai explorar com você</p>
        </div>
        <button onClick={onClose} className="text-white/80 hover:text-white font-black text-xl leading-none px-1">✕</button>
      </div>
      {children}
    </div>
  </div>
);

const VoxelPreview = ({ theme }) => (
  <div className="relative w-32 h-40 mx-auto" aria-hidden="true">
    <div className="absolute left-1/2 -translate-x-1/2 top-2 w-16 h-16 rounded-2xl border-2 border-black/10 shadow-inner" style={{ background: theme.skin }} />
    <div className="absolute left-1/2 -translate-x-1/2 top-1 w-[4.4rem] h-5 rounded-t-xl" style={{ background: theme.hair }} />
    <div className="absolute left-1/2 -translate-x-1/2 top-11 flex gap-3">
      <span className="w-2 h-2.5 rounded-sm bg-gray-900" />
      <span className="w-2 h-2.5 rounded-sm bg-gray-900" />
    </div>
    <div className="absolute left-1/2 -translate-x-1/2 top-[4.6rem] w-20 h-16 rounded-xl border-2 border-black/10" style={{ background: theme.shirt }} />
    <div className="absolute left-1/2 -translate-x-1/2 top-[9.4rem] w-16 h-10 rounded-b-xl" style={{ background: theme.pants }} />
    <div className="absolute left-1/2 -translate-x-1/2 top-[13.2rem] flex gap-5">
      <span className="w-5 h-2.5 rounded-md bg-gray-800" />
      <span className="w-5 h-2.5 rounded-md bg-gray-800" />
    </div>
    {theme.accessory === 'hat' && <span className="absolute left-1/2 -translate-x-1/2 -top-2 text-3xl">🤠</span>}
    {theme.accessory === 'cap' && <span className="absolute left-1/2 -translate-x-1/2 -top-1 text-3xl">🧢</span>}
    {theme.accessory === 'crown' && <span className="absolute left-1/2 -translate-x-1/2 -top-2 text-3xl">👑</span>}
    {theme.accessory === 'glasses' && <span className="absolute left-1/2 -translate-x-1/2 top-9 text-2xl">👓</span>}
    {theme.accessory === 'headphones' && <span className="absolute left-1/2 -translate-x-1/2 top-1 text-3xl">🎧</span>}
    {theme.accessory === 'backpack' && <span className="absolute right-1 top-20 text-2xl">🎒</span>}
  </div>
);

const ColorRow = ({ label, value, options, onChange }) => (
  <div>
    <p className="text-[11px] font-bold text-gray-500 mb-1.5">{label}</p>
    <div className="flex flex-wrap gap-2">
      {options.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`w-8 h-8 rounded-lg border-2 transition-transform ${value === c ? 'border-gray-900 scale-110' : 'border-white shadow'}`}
          style={{ background: c }}
          aria-label={`${label}: ${c}`}
        />
      ))}
    </div>
  </div>
);

export default function AvatarStudioModal({ character, onSave, onClose }) {
  const theme = useMemo(() => avatarThemeFor(character, 'iara'), [character]);
  const [tab, setTab] = useState('avatar');
  const [emoji, setEmoji] = useState(character?.avatar_emoji || '🦊');
  const [shirt, setShirt] = useState(theme.shirt);
  const [pants, setPants] = useState(theme.pants);
  const [hair, setHair] = useState(theme.hair);
  const [skin, setSkin] = useState(theme.skin);
  const [accessory, setAccessory] = useState(character?.avatar_accessory || 'none');
  const [petId, setPetId] = useState(character?.pet_id || '');
  const [petName, setPetName] = useState(character?.pet_name || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEmoji(character?.avatar_emoji || '🦊');
    setShirt(theme.shirt);
    setPants(theme.pants);
    setHair(theme.hair);
    setSkin(theme.skin);
    setAccessory(character?.avatar_accessory || 'none');
    setPetId(character?.pet_id || '');
    setPetName(character?.pet_name || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character?.id]);

  const pet = petById(petId);
  const previewTheme = { shirt, pants, hair, skin, accessory };

  const save = async () => {
    setSaving(true);
    const chosen = petById(petId);
    await onSave({
      avatar_emoji: emoji,
      avatar_colors: { shirt, pants, hair, skin },
      avatar_accessory: accessory,
      pet_id: petId || null,
      pet_name: chosen ? (petName.trim() || chosen.name) : null,
    });
    setSaving(false);
  };

  return (
    <Overlay title="✨ Estúdio do Explorador" onClose={onClose}>
      <div className="flex gap-1 px-4 pt-3">
        {[
          { id: 'avatar', label: '🎭 Meu avatar' },
          { id: 'pet', label: '🐾 Meu pet' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${tab === t.id ? 'bg-violet-600 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-[14rem_1fr] gap-4 p-4 overflow-y-auto">
        <div className="rounded-2xl bg-gradient-to-b from-violet-50 to-indigo-50 border border-violet-100 p-4 flex flex-col items-center justify-center min-h-[16rem]">
          {tab === 'avatar' ? (
            <>
              <VoxelPreview theme={previewTheme} />
              <p className="mt-2 text-3xl">{emoji}</p>
              <p className="text-[11px] font-bold text-violet-700">Seu avatar no Mundo 3D</p>
            </>
          ) : pet ? (
            <>
              <div className="text-7xl mb-2 animate-bounce-soft">{pet.emoji}</div>
              <p className="font-display font-bold text-lg text-gray-800">{petName.trim() || pet.name}</p>
              <p className="text-[11px] font-bold text-violet-700">{pet.power}</p>
              <p className="text-[11px] text-gray-500 text-center mt-1">{pet.desc}</p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-2 opacity-40">🐾</div>
              <p className="text-sm font-bold text-gray-500 text-center">Escolha um pet para acompanhar você no mundo!</p>
            </>
          )}
        </div>

        <div className="space-y-4">
          {tab === 'avatar' && (
            <>
              <section>
                <p className="text-[11px] font-bold text-gray-500 mb-1.5">Escolha seu avatar</p>
                <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {AVATARS.map((a) => (
                    <button
                      key={a}
                      onClick={() => setEmoji(a)}
                      className={`aspect-square rounded-xl border-2 text-xl flex items-center justify-center transition-transform hover:-translate-y-0.5 ${emoji === a ? 'border-violet-600 bg-violet-50 scale-110' : 'border-gray-200'}`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </section>
              <div className="grid grid-cols-2 gap-3">
                <ColorRow label="Camisa" value={shirt} options={AVATAR_PALETTES.shirt} onChange={setShirt} />
                <ColorRow label="Calça" value={pants} options={AVATAR_PALETTES.pants} onChange={setPants} />
                <ColorRow label="Cabelo" value={hair} options={AVATAR_PALETTES.hair} onChange={setHair} />
                <ColorRow label="Pele" value={skin} options={AVATAR_PALETTES.skin} onChange={setSkin} />
              </div>
              <section>
                <p className="text-[11px] font-bold text-gray-500 mb-1.5">Acessório</p>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                  {AVATAR_ACCESSORIES.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => setAccessory(a.id)}
                      className={`rounded-xl border-2 p-2 text-center transition-colors ${accessory === a.id ? 'border-violet-600 bg-violet-50' : 'border-gray-200 hover:bg-gray-50'}`}
                      title={a.label}
                    >
                      <span className="block text-lg leading-none">{a.emoji}</span>
                      <span className="block text-[8px] text-gray-500 mt-1 leading-tight">{a.label}</span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {tab === 'pet' && (
            <>
              <section>
                <p className="text-[11px] font-bold text-gray-500 mb-1.5">Adote seu pet (acompanha você no Mundo 3D)</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[15rem] overflow-y-auto pr-1">
                  {PETS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setPetId(p.id);
                        if (!petName.trim()) setPetName(p.name);
                      }}
                      className={`rounded-2xl border-2 p-2 text-center transition-all hover:-translate-y-0.5 ${petId === p.id ? 'border-violet-600 bg-violet-50 shadow' : 'border-gray-200'}`}
                    >
                      <span className="block text-3xl">{p.emoji}</span>
                      <span className="block text-[11px] font-bold text-gray-700 mt-0.5">{p.name}</span>
                      <span className="block text-[9px] text-violet-600">{p.power}</span>
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <label className="text-[11px] font-bold text-gray-500 block mb-1" htmlFor="pet-name">Nome do pet</label>
                <input
                  id="pet-name"
                  value={petName}
                  onChange={(e) => setPetName(e.target.value.slice(0, 18))}
                  placeholder={pet ? pet.name : 'Ex.: Bolt'}
                  className="w-full h-10 rounded-xl border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <p className="text-[10px] text-gray-400 mt-1">Máximo 18 caracteres.</p>
              </section>
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-800">
                🐾 O pet escolhido caminha ao seu lado no mundo, aparece no seu perfil e pode ser trocado quando quiser.
              </div>
            </>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-gray-100 flex items-center justify-between gap-2">
        <button onClick={onClose} className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-bold hover:bg-gray-200">
          Cancelar
        </button>
        <button
          onClick={save}
          disabled={saving}
          className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50"
        >
          {saving ? 'Salvando…' : 'Salvar e voltar ao mundo ✨'}
        </button>
      </div>
    </Overlay>
  );
}
