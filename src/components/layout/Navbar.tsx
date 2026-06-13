import React from 'react';
import type { User } from '../../types';
import { CheckSquare, Calendar, BarChart3, ListTodo, LogOut, Menu, X } from 'lucide-react';

interface NavbarProps {
  user: User;
  activeTab: 'tasks' | 'analytics' | 'calendar';
  setActiveTab: (tab: 'tasks' | 'analytics' | 'calendar') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const menuItems = [
    { id: 'tasks', label: 'Tarefas', icon: ListTodo },
    { id: 'analytics', label: 'Análises', icon: BarChart3 },
    { id: 'calendar', label: 'Calendário', icon: Calendar },
  ] as const;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo e abas principais */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-emerald-600 text-white rounded-lg flex items-center justify-center shadow-sm shadow-emerald-600/20">
                <CheckSquare className="w-5 h-5" />
              </div>
              <span className="font-semibold text-slate-800 text-lg tracking-tight">TarefasApp</span>
            </div>

            {/* Abas - Desktop */}
            <div className="hidden md:flex items-center gap-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Usuário e Logout - Desktop */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex flex-col text-right">
              <span className="text-sm font-medium text-slate-700">{user.name}</span>
              <span className="text-xs text-slate-400">
                {user.isGuest ? 'Acesso Convidado' : 'Usuário Logado'}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center justify-center p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

          {/* Botão do Menu Mobile */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-2 animate-fadeIn">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
          <div className="border-t border-slate-100 pt-3 mt-3 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-slate-700">{user.name}</span>
              <span className="text-xs text-slate-400">
                {user.isGuest ? 'Acesso Convidado' : 'Usuário Logado'}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all font-medium text-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
