import React from 'react';
import type { Task, Category } from '../../types';
import { BarChart3, CheckCircle2, Clock, AlertTriangle, ListTodo, Sparkles } from 'lucide-react';

interface AnalyticsViewProps {
  tasks: Task[];
  categories: Category[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ tasks, categories }) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  
  // Calcular atrasadas
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdue = tasks.filter(task => {
    if (task.completed) return false;
    const taskDate = new Date(task.dueDate);
    taskDate.setHours(24, 0, 0, 0);
    return taskDate < today;
  }).length;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Estatísticas por Categoria
  const categoryStats = categories.map(cat => {
    const catTasks = tasks.filter(t => t.category === cat.id);
    const catTotal = catTasks.length;
    const catCompleted = catTasks.filter(t => t.completed).length;
    const catRate = catTotal > 0 ? Math.round((catCompleted / catTotal) * 100) : 0;
    
    return {
      category: cat,
      total: catTotal,
      completed: catCompleted,
      rate: catRate
    };
  });

  // Estatísticas por Prioridade
  const priorities = ['alta', 'media', 'baixa'] as const;
  const priorityStats = priorities.map(priority => {
    const priTasks = tasks.filter(t => t.priority === priority);
    const priTotal = priTasks.length;
    const priCompleted = priTasks.filter(t => t.completed).length;
    
    const labels = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
    const colors = { 
      alta: 'bg-rose-500 text-rose-700 hover:bg-rose-600', 
      media: 'bg-amber-500 text-amber-700 hover:bg-amber-600', 
      baixa: 'bg-sky-500 text-sky-700 hover:bg-sky-600' 
    };
    
    return {
      id: priority,
      label: labels[priority],
      color: colors[priority],
      total: priTotal,
      completed: priCompleted,
      pending: priTotal - priCompleted
    };
  });

  // Mensagem motivacional
  const getMotivationalMessage = () => {
    if (total === 0) return 'Crie sua primeira tarefa para ver suas métricas de produtividade!';
    if (completionRate === 100) return 'Excelente trabalho! Você concluiu todas as suas tarefas!';
    if (completionRate >= 70) return 'Você está indo muito bem! Continue assim para bater suas metas!';
    if (completionRate >= 40) return 'Bom progresso. Que tal focar nas tarefas pendentes hoje?';
    if (overdue > 0) return 'Atenção! Você possui tarefas atrasadas. Que tal dar uma olhada nelas?';
    return 'Mantenha o foco! Passo a passo você atinge seus objetivos.';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Mensagem Motivacional Premium */}
      <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-2xl p-5 flex items-center gap-4 shadow-soft">
        <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Status de Produtividade</h3>
          <p className="text-xs text-slate-500 mt-0.5">{getMotivationalMessage()}</p>
        </div>
      </div>

      {/* Grid de KPIs principais */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total de Tarefas */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-soft flex items-center gap-4">
          <div className="w-10 h-10 bg-slate-50 text-slate-500 rounded-xl flex items-center justify-center shrink-0">
            <ListTodo className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Total</span>
            <span className="text-xl font-bold text-slate-700">{total}</span>
          </div>
        </div>

        {/* Concluídas */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-soft flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Concluídas</span>
            <span className="text-xl font-bold text-slate-700">
              {completed} <span className="text-xs font-semibold text-emerald-600 ml-1">({completionRate}%)</span>
            </span>
          </div>
        </div>

        {/* Pendentes */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-soft flex items-center gap-4">
          <div className="w-10 h-10 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Pendentes</span>
            <span className="text-xl font-bold text-slate-700">{pending}</span>
          </div>
        </div>

        {/* Atrasadas */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-soft flex items-center gap-4">
          <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Atrasadas</span>
            <span className="text-xl font-bold text-slate-700">
              {overdue}
              {overdue > 0 && (
                <span className="text-xs font-semibold text-rose-600 ml-1">Atenção!</span>
              )}
            </span>
          </div>
        </div>

      </div>

      {/* Grid de Gráficos e Distribuições */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Distribuição por Categoria (Lado Esquerdo - 7 Colunas) */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 shadow-soft space-y-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            <h3 className="text-md font-semibold text-slate-800">Conclusão por Categoria</h3>
          </div>

          <div className="space-y-4">
            {categoryStats.map(({ category, total: catTotal, completed: catCompleted, rate }) => (
              <div key={category.id} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700">{category.name}</span>
                  <span className="text-slate-400 font-medium">
                    {catCompleted}/{catTotal} concluídas ({rate}%)
                  </span>
                </div>
                
                {/* Barra de Progresso Elegante */}
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out`}
                    style={{
                      width: `${catTotal > 0 ? rate : 0}%`,
                      backgroundColor: category.id === 'trabalho' ? '#0ea5e9' : category.id === 'pessoal' ? '#10b981' : category.id === 'estudos' ? '#f59e0b' : '#f43f5e'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Distribuição por Prioridade (Lado Direito - 5 Colunas) */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-soft space-y-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            <h3 className="text-md font-semibold text-slate-800">Status por Prioridade</h3>
          </div>

          <div className="space-y-4">
            {priorityStats.map(stat => (
              <div key={stat.id} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Prioridade {stat.label}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    {stat.total} tarefas no total
                  </p>
                </div>
                
                {/* Indicadores Mini */}
                <div className="flex gap-4 text-center">
                  <div>
                    <span className="block text-xs font-bold text-slate-700">{stat.completed}</span>
                    <span className="block text-[8px] font-bold text-emerald-600 uppercase">Feitas</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-700">{stat.pending}</span>
                    <span className="block text-[8px] font-bold text-slate-450 uppercase">Pendentes</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
