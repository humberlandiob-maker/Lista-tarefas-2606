import React, { useState } from 'react';
import type { User } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { Lock, ArrowRight, User as UserIcon, X } from 'lucide-react';

interface RegisterViewProps {
  /**
   * Called when registration succeeds and a new user object is ready.
   */
  onRegister: (user: User) => void;
  /**
   * Called when the user cancels the registration flow.
   */
  onCancel: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({ onRegister, onCancel }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Preencha email e senha.');
      return;
    }
    setLoading(true);
    const { error: signUpError, data } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (signUpError) {
      setError('Falha ao registrar: ' + signUpError.message);
      return;
    }
    // O Supabase retorna o usuário em data.user
    const newUser = data?.user;
    if (newUser) {
      onRegister({ name: newUser.email ?? '', isGuest: false });
    } else {
      setError('Não foi possível obter informações do usuário.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-100 p-8 shadow-soft-lg relative">
        {/* Close button */}
        <button
          onClick={onCancel}
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-3 border border-emerald-100">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">
            Criar Conta
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Cadastre-se para começar a organizar suas tarefas.
          </p>
        </div>
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-600 mb-1.5">
                Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); if (error) setError(''); }}
                  placeholder="exemplo@email.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all"
                  disabled={loading}
                />
              </div>
            </div>
            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-600 mb-1.5">
                Senha
              </label>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); if (error) setError(''); }}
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
            {loading ? 'Criando...' : 'Criar Conta'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
