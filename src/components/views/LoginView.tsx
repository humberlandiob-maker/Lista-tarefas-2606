import React, { useState } from 'react';
import type { User } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { Lock, CheckSquare, ArrowRight, User as UserIcon, UserPlus } from 'lucide-react';
import { RegisterView } from './RegisterView';
interface LoginViewProps {
  onLogin: (user: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Por favor, preencha email e senha.');
      return;
    }
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (signInError) {
      setError('Falha ao fazer login: ' + signInError.message);
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      onLogin({ name: user.email ?? '', isGuest: false });
    } else {
      setError('Usuário não encontrado.');
    }
  };

  const handleGuestAccess = () => {
    onLogin({
      name: 'Convidado',
      isGuest: true,
    });
  };

  const [showRegister, setShowRegister] = useState(false);

  const handleShowRegister = () => setShowRegister(true);

  const handleRegisterSuccess = (newUser: User) => {
    setShowRegister(false);
    onLogin(newUser);
  };

  if (showRegister) {
    return <RegisterView onRegister={handleRegisterSuccess} onCancel={() => setShowRegister(false)} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-100 p-8 shadow-soft-lg">
        {/* Cabeçalho */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-3 border border-emerald-100">
            <CheckSquare className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">Fazer Login</h1>
          <p className="text-slate-500 text-sm mt-1">
            Organize suas tarefas de forma simples e produtiva.
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-600 mb-1.5">Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
                  placeholder="exemplo@email.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all"
                  disabled={loading}
                />
              </div>
            </div>
            {/* Senha */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-600 mb-1.5">Senha</label>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (error) setError(''); }}
                  placeholder="******"
                  className="w-full pl-4 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all"
                  disabled={loading}
                />
              </div>
            </div>
            {error && (
              <p className="text-rose-500 text-xs mt-1.5 font-medium">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition-colors shadow-sm shadow-emerald-600/10 btn-animate cursor-pointer disabled:opacity-50"
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Entrar'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Separador */}
        <div className="relative my-6 flex items-center">
          <div className="flex-grow border-t border-slate-100"></div>
          <span className="flex-shrink mx-4 text-slate-400 text-xs font-medium bg-white">ou</span>
          <div className="flex-grow border-t border-slate-100"></div>
        </div>

        {/* Acesso como Convidado */}
        {/* Botão para acesso como convidado */}
        <button
          onClick={handleGuestAccess}
          className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl text-sm transition-colors btn-animate cursor-pointer"
        >
          Acessar como Convidado
        </button>
        {/* Botão criar conta */}
        <button
          onClick={handleShowRegister}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition-colors btn-animate cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Criar Conta
        </button>
      </div>
    </div>
  );
};
