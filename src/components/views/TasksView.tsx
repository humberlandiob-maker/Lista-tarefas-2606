import React, { useState, useEffect } from 'react';
import type { Task, Category, Priority } from '../../types';
import { Calendar, Trash2, Edit3, Plus, Search, Check, AlertCircle, X } from 'lucide-react';

interface TasksViewProps {
  tasks: Task[];
  categories: Category[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  categories,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}) => {
  // Estados do Formulário
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState<Priority>('media');
  const [dueDate, setDueDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  
  // Define categoria padrão quando as categorias são carregadas
  useEffect(() => {
    if (categories.length > 0 && !category) {
      setCategory(categories[0].id);
    }
  }, [categories, category]);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Estados de Filtros e Busca
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'createdAt' | 'priority'>('dueDate');

  // Submissão do Formulário (Criar / Editar)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingId) {
      const existingTask = tasks.find(t => t.id === editingId);
      if (existingTask) {
        onUpdateTask({
          ...existingTask,
          title: title.trim(),
          category,
          priority,
          dueDate,
        });
      }
      setEditingId(null);
    } else {
      onAddTask({
        title: title.trim(),
        completed: false,
        dueDate,
        category,
        priority,
      });
    }

    // Resetar campos simples
    setTitle('');
  };

  // Carregar tarefa para edição
  const handleStartEdit = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setCategory(task.category);
    setPriority(task.priority);
    setDueDate(task.dueDate);
  };

  // Cancelar edição
  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setCategory(categories[0]?.id || 'pessoal');
    setPriority('media');
    setDueDate(new Date().toISOString().split('T')[0]);
  };

  // Alternar estado de conclusão
  const handleToggleComplete = (task: Task) => {
    onUpdateTask({
      ...task,
      completed: !task.completed,
    });
  };

  // Auxiliares de prioridade
  const priorityDetails = {
    alta: { label: 'Alta', color: 'bg-rose-50 text-rose-700 border border-rose-200' },
    media: { label: 'Média', color: 'bg-amber-50 text-amber-700 border border-amber-200' },
    baixa: { label: 'Baixa', color: 'bg-sky-50 text-sky-700 border border-sky-200' },
  };

  // Mapeamento de prioridades para valores numéricos para ordenação
  const priorityWeight = {
    alta: 3,
    media: 2,
    baixa: 1,
  };

  // Filtragem e Ordenação
  const filteredTasks = tasks
    .filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'completed'
          ? task.completed
          : !task.completed;
      const matchesPriority = priorityFilter === 'all' ? true : task.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'all' ? true : task.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'dueDate') {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortBy === 'createdAt') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else {
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
    });

  // Verificar se a tarefa está atrasada
  const isOverdue = (task: Task) => {
    if (task.completed) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(task.dueDate);
    taskDate.setHours(24, 0, 0, 0); // Considerar até o final do dia
    return taskDate < today;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Formulário de Criação/Edição - Lado Esquerdo (Desktop 4 colunas) */}
        <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-soft sticky top-20">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            {editingId ? (
              <>
                <Edit3 className="w-5 h-5 text-emerald-600" />
                Editar Tarefa
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-emerald-600" />
                Nova Tarefa
              </>
            )}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Título */}
            <div>
              <label htmlFor="task-title" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Título da Tarefa
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="O que precisa ser feito?"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                required
              />
            </div>

            {/* Categoria */}
            <div>
              <label htmlFor="task-category" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Categoria
              </label>
              <select
                id="task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Prioridade */}
            <div>
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Prioridade
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['baixa', 'media', 'alta'] as const).map((p) => {
                  const isActive = priority === p;
                  const colors = {
                    baixa: isActive ? 'bg-sky-100 text-sky-800 border-sky-300' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100',
                    media: isActive ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100',
                    alta: isActive ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100',
                  };
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2 px-3 border rounded-xl text-xs font-medium capitalize transition-all cursor-pointer ${colors[p]}`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Data de Vencimento */}
            <div>
              <label htmlFor="task-date" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Data de Vencimento
              </label>
              <input
                id="task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
                required
              />
            </div>

            {/* Botões Ação */}
            <div className="flex gap-2 pt-2">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium rounded-xl text-sm transition-all btn-animate flex items-center justify-center gap-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  Cancelar
                </button>
              )}
              <button
                type="submit"
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition-all shadow-sm shadow-emerald-600/10 btn-animate flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {editingId ? (
                  <>
                    <Check className="w-4 h-4" />
                    Salvar
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Adicionar
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Lista de Tarefas - Lado Direito (Desktop 8 colunas) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Barra de Filtros e Busca */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-soft space-y-4">
            
            {/* Linha 1: Pesquisa e Ordenação */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Pesquisar tarefas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-400 whitespace-nowrap">Ordenar:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
                >
                  <option value="dueDate">Data de Vencimento</option>
                  <option value="createdAt">Data de Criação</option>
                  <option value="priority">Prioridade</option>
                </select>
              </div>
            </div>

            {/* Linha 2: Filtros Rápidos */}
            <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs">
              
              {/* Filtro Status */}
              <div className="flex gap-1 bg-slate-100/80 p-0.5 rounded-xl">
                {(['all', 'pending', 'completed'] as const).map((filter) => {
                  const isActive = statusFilter === filter;
                  const label = filter === 'all' ? 'Todas' : filter === 'pending' ? 'Pendentes' : 'Concluídas';
                  return (
                    <button
                      key={filter}
                      onClick={() => setStatusFilter(filter)}
                      className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                        isActive ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Filtros Dropdown adicionais (Categoria e Prioridade) */}
              <div className="flex flex-wrap gap-2 ml-auto">
                {/* Filtro Categoria */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-600 focus:outline-none hover:border-slate-300 transition-all cursor-pointer"
                >
                  <option value="all">Todas Categorias</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* Filtro Prioridade */}
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-600 focus:outline-none hover:border-slate-300 transition-all cursor-pointer"
                >
                  <option value="all">Todas Prioridades</option>
                  <option value="alta">Alta</option>
                  <option value="media">Média</option>
                  <option value="baixa">Baixa</option>
                </select>
              </div>

            </div>
          </div>

          {/* Lista de Itens */}
          <div className="space-y-3">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-12 bg-white border border-slate-100 rounded-2xl shadow-soft">
                <p className="text-slate-400 text-sm">Nenhuma tarefa encontrada.</p>
              </div>
            ) : (
              filteredTasks.map((task) => {
                const categoryObj = categories.find((c) => c.id === task.category);
                const priorityInfo = priorityDetails[task.priority];
                const overdue = isOverdue(task);

                return (
                  <div
                    key={task.id}
                    className={`flex items-center gap-4 bg-white border p-4 rounded-2xl shadow-soft transition-all duration-300 ${
                      task.completed ? 'task-completed border-slate-100' : 'hover:border-slate-200 border-slate-100'
                    }`}
                  >
                    {/* Checkbox Customizado */}
                    <div className="flex items-center justify-center select-none">
                      <input
                        id={`check-${task.id}`}
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleToggleComplete(task)}
                        className="sr-only"
                      />
                      <label htmlFor={`check-${task.id}`} className="custom-checkbox" />
                    </div>

                    {/* Conteúdo da Tarefa */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        {/* Categoria Tag */}
                        {categoryObj && (
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border uppercase tracking-wider ${categoryObj.color} ${categoryObj.borderColor}`}>
                            {categoryObj.name}
                          </span>
                        )}

                        {/* Prioridade Tag */}
                        {priorityInfo && (
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider ${priorityInfo.color}`}>
                            {priorityInfo.label}
                          </span>
                        )}

                        {/* Atrasado Alert */}
                        {overdue && (
                          <span className="flex items-center gap-0.5 text-[10px] text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md font-semibold uppercase tracking-wider animate-pulse">
                            <AlertCircle className="w-3 h-3" />
                            Atrasada
                          </span>
                        )}
                      </div>

                      {/* Título com Risco */}
                      <h3
                        className={`text-sm font-semibold text-slate-800 truncate task-strike-through ${
                          task.completed ? 'text-slate-400' : ''
                        }`}
                      >
                        {task.title}
                      </h3>

                      {/* Data de Vencimento */}
                      <div className="flex items-center gap-1.5 mt-2 text-xs">
                        <Calendar className={`w-3.5 h-3.5 ${overdue ? 'text-rose-500' : 'text-slate-400'}`} />
                        <span className={`font-medium ${overdue ? 'text-rose-600' : 'text-slate-500'}`}>
                          {new Date(task.dueDate + 'T12:00:00').toLocaleDateString('pt-BR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Botões Ação */}
                    <div className="flex items-center gap-1">
                      {!task.completed && (
                        <button
                          onClick={() => handleStartEdit(task)}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all cursor-pointer"
                          title="Editar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
