import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { DEMO_ACCOUNTS } from '@/api/demoAccounts';
import { roleLabel, gradeLabel } from '@/lib/utils';
import { gradeLevels } from '@/api/subjects';
import { Button } from '@/components/ui/button';
import { MermaidLogo } from '@/components/ui/MermaidLogo';
import { Input, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Lock, Mail, User, Rocket, LogIn } from 'lucide-react';

const Acesso = () => {
  const { login, startFresh, registerStudentAccount, authError, clearAuthError } = useAuth();
  const [mode, setMode] = useState('entrar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', grade: '6_ano_fund' });
  const [formError, setFormError] = useState('');
  const demoUsers = DEMO_ACCOUNTS;

  const doLogin = (mail) => {
    if (!mail) return;
    login(mail.trim().toLowerCase(), password);
  };

  const doFreshStart = () => {
    if (!email) return;
    const ok = window.confirm(
      'Recomeçar do zero?\n\nSua experiência (XP), medalhas, tentativas e o progresso do Mundo 3D serão apagados. Você vai montar o avatar, escolher um pet e entrar de novo no mundo 3D.',
    );
    if (ok) startFresh(email.trim().toLowerCase(), password);
  };

  const doRegister = () => {
    if (form.password !== form.confirm) {
      clearAuthError();
      setFormError('As senhas não coincidem. Confira e tente de novo!');
      return;
    }
    setFormError('');
    registerStudentAccount({
      name: form.name, email: form.email, password: form.password, grade_level: form.grade,
    });
  };

  const switchMode = (m) => {
    setMode(m);
    clearAuthError();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mesh p-4">
      <div className="w-full max-w-md space-y-6 animate-pop-in">
        {/* Brand */}
        <div className="text-center space-y-2">
          <MermaidLogo className="w-20 h-20 mx-auto rounded-3xl shadow-xl shadow-primary/30 mb-1" />
          <h1 className="text-4xl font-display font-bold text-foreground">IARA EDU</h1>
          <p className="text-muted-foreground">Aprender jogando é muito mais divertido! 🚜✨</p>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-500 p-5 text-white shadow-xl shadow-indigo-500/25">
          <div className="flex items-start gap-3">
            <span className="text-3xl">🐾</span>
            <div className="flex-1">
              <p className="font-display font-bold text-lg leading-tight">Comece do zero até o Mundo 3D</p>
              <p className="text-xs text-white/85 mt-1">
                Monte seu avatar, adote um pet e entre no mundo 3D para explorar, estudar e evoluir.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3 text-center text-[10px] font-bold">
            <div className="rounded-xl bg-white/15 py-2">🎭 Avatar</div>
            <div className="rounded-xl bg-white/15 py-2">🐾 Pet</div>
            <div className="rounded-xl bg-white/15 py-2">🌍 Mundo 3D</div>
          </div>
          <button
            onClick={() => { switchMode('cadastro'); setEmail(''); clearAuthError(); }}
            className="mt-3 w-full rounded-xl bg-white text-indigo-700 font-bold text-sm py-2.5 hover:bg-indigo-50 transition-colors"
          >
            🚀 Criar minha conta e começar
          </button>
          <p className="text-[10px] text-white/70 text-center mt-2">
            Já tem conta? Entre abaixo e use “Entrar e recomeçar do zero”.
          </p>
        </div>

        <div className="card-playful p-6 space-y-5">
          {/* Modes */}
          <div className="flex items-center gap-1.5 bg-muted/70 rounded-2xl p-1.5">
            {[
              { id: 'entrar', label: 'Entrar' },
              { id: 'cadastro', label: 'Criar minha conta' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => switchMode(m.id)}
                className={cn(
                  'flex-1 py-2.5 rounded-xl text-sm font-bold transition-all',
                  mode === m.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          {mode === 'entrar' ? (
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); doLogin(email); }}>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); clearAuthError(); }}
                  placeholder="Seu e-mail institucional"
                  className="pl-10 h-12"
                />
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearAuthError(); }}
                  placeholder="Sua senha (se criou a conta)"
                  className="pl-10 h-12"
                />
              </div>
              {authError?.type === 'user_not_registered' && (
                <p className="text-sm text-destructive font-semibold bg-destructive/10 rounded-xl p-3">
                  Este e-mail não está cadastrado. Crie sua conta na guia “Criar minha conta” ou use uma conta de demonstração abaixo.
                </p>
              )}
              {authError?.type === 'invalid_password' && (
                <p className="text-sm text-destructive font-semibold bg-destructive/10 rounded-xl p-3">
                  Senha incorreta. Tente de novo. 🔒
                </p>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={!email}>
                <LogIn size={16} /> Entrar
              </Button>
              <button
                type="button"
                onClick={doFreshStart}
                disabled={!email}
                className="w-full rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/60 px-3 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 transition-colors"
              >
                🔄 Entrar e recomeçar do zero (apaga o progresso)
              </button>
              <p className="text-xs text-muted-foreground text-center">
                💡 As contas de demonstração entram sem senha — basta tocar no perfil abaixo.
              </p>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={form.name}
                  onChange={(e) => { setForm({ ...form, name: e.target.value }); clearAuthError(); setFormError(''); }}
                  placeholder="Seu nome completo"
                  className="pl-10 h-12"
                />
              </div>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => { setForm({ ...form, email: e.target.value }); clearAuthError(); setFormError(''); }}
                  placeholder="Seu e-mail (ex.: joao.souza@email.com)"
                  className="pl-10 h-12"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="password"
                    value={form.password}
                    onChange={(e) => { setForm({ ...form, password: e.target.value }); clearAuthError(); setFormError(''); }}
                    placeholder="Crie uma senha (mín. 4 caracteres)"
                    className="pl-10 h-12"
                  />
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="password"
                    value={form.confirm}
                    onChange={(e) => { setForm({ ...form, confirm: e.target.value }); clearAuthError(); setFormError(''); }}
                    placeholder="Confirme a senha"
                    className="pl-10 h-12"
                  />
                </div>
              </div>
              <Select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="h-12">
                {gradeLevels.map((g) => (
                  <option key={g} value={g}>Estou no {gradeLabel(g)}</option>
                ))}
              </Select>
              {authError?.type === 'register_error' && (
                <p className="text-sm text-destructive font-semibold bg-destructive/10 rounded-xl p-3">
                  {authError.message}
                </p>
              )}
              {formError && (
                <p className="text-sm text-destructive font-semibold bg-destructive/10 rounded-xl p-3">
                  {formError}
                </p>
              )}
              <Button size="lg" className="w-full" onClick={doRegister} disabled={!form.name || !form.email || !form.password || !form.confirm}>
                <Rocket size={16} /> Criar conta e montar meu avatar
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Depois de criar a conta você escolhe o avatar e o pet e entra no Mundo 3D. 🎉
              </p>
            </div>
          )}
        </div>

        {/* Demo accounts */}
        <div className="card-playful p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold">🚀 Contas de demonstração</p>
            <Badge tone="neutral">clique para entrar</Badge>
          </div>
          <div className="space-y-2">
            {demoUsers.map((u) => (
              <button
                key={u.id}
                onClick={() => doLogin(u.email)}
                className="w-full flex items-center gap-3 rounded-xl border border-border bg-card p-3 hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
              >
                <span className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-lg shrink-0">
                  {u.role === 'aluno' ? '🎒' : u.role === 'professor' ? '🧑‍🏫' : u.role === 'pai' ? '👨‍👩‍👦' : '🏫'}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-bold text-sm truncate">{u.name}</span>
                  <span className="block text-xs text-muted-foreground truncate">{u.email}</span>
                  {u.role === 'aluno' && (
                    <span className="block text-[10px] font-bold text-indigo-500">🔁 recomeça do zero no acesso</span>
                  )}
                </span>
                <span className="text-xs font-bold text-muted-foreground shrink-0">{roleLabel(u.role)}</span>
              </button>
            ))}
          </div>
        </div>

        <a
          href="/baixar"
          className="block text-center rounded-2xl border border-border bg-card p-3 text-sm font-bold text-primary hover:bg-primary/5 transition-colors"
        >
          📥 Baixar o app (Android, Windows) · QR code · logins de demonstração
        </a>
      </div>
    </div>
  );
};

export default Acesso;