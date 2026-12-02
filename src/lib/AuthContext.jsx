import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUserByEmail, getOrCreateCharacter, registerStudent, hashPassword, resetDemoProgress, resetStudentProgress } from '@/api/integrations';
import { getOrCreateFarm } from '@/api/farm';
import { isDemoEmail } from '@/api/demoAccounts';
import { syncUsersAll, pushUsers, pullUsers } from '@/lib/sync';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [character, setCharacter] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(false);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    // Restore session from localStorage (demo)
    try {
      const stored = localStorage.getItem('iara_edu_session');
      if (stored) {
        const email = JSON.parse(stored).email;
        const found = getUserByEmail(email);
        if (found) {
          setUser(found);
          setCharacter(getOrCreateCharacter(found));
          if (found.role === 'aluno') getOrCreateFarm(found);
        }
      }
    } catch (e) {
      // ignore
    }
    setIsLoadingAuth(false);
    // sincroniza as contas com o servidor (best-effort, não bloqueia a interface)
    syncUsersAll();
  }, []);

  const navigateToLogin = () => {
    window.location.href = '/acesso';
  };

  const clearAuthError = () => setAuthError(null);

  const completeLogin = (found, password, opts = {}) => {
    // contas de demonstração entram sempre sem senha
    if (found.password_hash && !isDemoEmail(found.email)) {
      const pw = String(password || '');
      if (!pw || hashPassword(pw) !== found.password_hash) {
        setUser(null);
        setAuthError({ type: 'invalid_password' });
        return false;
      }
    }
    try {
      localStorage.setItem('iara_edu_session', JSON.stringify({ email: found.email, role: found.role }));
    } catch (e) {
      // ignore
    }
    setAuthError(null);
    setUser(found);
    let freshStart = opts.fresh === true;
    try {
      if (freshStart) localStorage.setItem('iara_fresh_start', '1');
      if (localStorage.getItem('iara_fresh_start') === '1') freshStart = true;
    } catch (e) {
      // ignore
    }
    if (found.role === 'aluno' || found.role === 'pai') {
      // contas de demonstração sempre recomeçam do nível inicial
      if (isDemoEmail(found.email)) {
        resetDemoProgress(found.email);
        try { localStorage.removeItem('iara_onboarding_done'); } catch (e) { /* ignore */ }
        freshStart = true;
      } else if (opts.fresh) {
        resetStudentProgress(found.email);
      }
      setCharacter(getOrCreateCharacter(found));
      if (found.role === 'aluno') getOrCreateFarm(found);
    }
    pushUsers();
    let needsSetup = false;
    try {
      needsSetup = found.role === 'aluno' && (freshStart || !localStorage.getItem('iara_onboarding_done'));
    } catch (e) {
      needsSetup = found.role === 'aluno';
    }
    // Alunos novos ou que pediram para recomeçar entram direto no fluxo
    // avatar → pet → Mundo 3D.
    window.location.href = needsSetup ? '/Comecar' : '/';
    return true;
  };

  const login = (email, password = '', opts = {}) => {
    const found = getUserByEmail(email);
    if (!found) {
      // usuário pode ter cadastrado em outro aparelho: busca a versão remota antes de negar
      pullUsers().then((merged) => {
        const again = merged ? (getUserByEmail(email) || merged.find((u) => u.email === email)) : null;
        if (!again) {
          setUser(null);
          setAuthError({ type: 'user_not_registered' });
          return;
        }
        completeLogin(again, password, opts);
      });
      return;
    }
    completeLogin(found, password, opts);
  };

  /** Recomeça do zero: zera XP/progresso e entra direto no fluxo do Mundo 3D. */
  const startFresh = (email, password = '') => {
    const found = getUserByEmail(email);
    if (!found) {
      setAuthError({ type: 'user_not_registered' });
      return false;
    }
    try { localStorage.setItem('iara_fresh_start', '1'); } catch (e) { /* ignore */ }
    return completeLogin(found, password, { fresh: true });
  };

  const registerStudentAccount = (data) => {
    const res = registerStudent(data);
    if (!res.ok) {
      setUser(null);
      setAuthError({ type: 'register_error', message: res.error });
      return false;
    }
    login(res.user.email, data.password);
    return true;
  };

  const logout = () => {
    try {
      localStorage.removeItem('iara_edu_session');
    } catch (e) {
      // ignore
    }
    setUser(null);
    setCharacter(null);
    navigateToLogin();
  };

  const refreshUser = () => {
    if (!user) return;
    const fresh = getUserByEmail(user.email);
    if (fresh) {
      setUser(fresh);
      if (fresh.role === 'aluno') setCharacter(getOrCreateCharacter(fresh));
    }
  };

  const value = {
    user,
    character,
    isAuthenticated: !!user,
    isLoadingAuth,
    isLoadingPublicSettings,
    authError,
    clearAuthError,
    navigateToLogin,
    login,
    startFresh,
    registerStudentAccount,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};