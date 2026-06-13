import React, { useState } from 'react';
import type { Task, Category } from '../../types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2, Circle } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, categories }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => {
    return currentDate.toISOString().split('T')[0];
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  // Lógica nativa de geração de dias do calendário
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysInCurrentMonth = getDaysInMonth(year, month);
  const daysInPrevMonth = getDaysInMonth(year, month - 1);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  const calendarCells: { day: number; type: 'prev' | 'current' | 'next'; dateStr: string }[] = [];

  // Dias do mês anterior para preenchimento
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevDay = daysInPrevMonth - i;
    const prevMonthDate = new Date(year, month - 1, prevDay);
    const dateStr = prevMonthDate.toISOString().split('T')[0];
    calendarCells.push({ day: prevDay, type: 'prev', dateStr });
  }

  // Dias do mês atual
  for (let i = 1; i <= daysInCurrentMonth; i++) {
    const currentMonthDate = new Date(year, month, i);
    const dateStr = currentMonthDate.toISOString().split('T')[0];
    calendarCells.push({ day: i, type: 'current', dateStr });
  }

  // Dias do próximo mês para completar a grid
  const remainingCells = 42 - calendarCells.length; // Garante grid de 6 linhas
  for (let i = 1; i <= remainingCells; i++) {
    const nextMonthDate = new Date(year, month + 1, i);
    const dateStr = nextMonthDate.toISOString().split('T')[0];
    calendarCells.push({ day: i, type: 'next', dateStr });
  }

  // Navegar meses
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Filtrar tarefas por dia no calendário
  const getTasksForDate = (dateStr: string) => {
    return tasks.filter(task => task.dueDate === dateStr);
  };

  const selectedTasks = tasks.filter(task => task.dueDate === selectedDateStr);

  const priorityColors = {
    alta: 'bg-rose-500',
    media: 'bg-amber-500',
    baixa: 'bg-sky-500'
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Calendário Grid - Lado Esquerdo */}
        <div className="lg:col-span-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-soft">
          {/* Header do Calendário */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-slate-800">
                {monthNames[month]} {year}
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-2.5 py-1 text-xs font-semibold hover:bg-slate-100 text-slate-600 rounded-lg transition-colors cursor-pointer"
              >
                Hoje
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Dias da Semana */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {daysOfWeek.map((day) => (
              <div key={day} className="text-xs font-semibold text-slate-400 py-2 uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>

          {/* Células do Calendário */}
          <div className="grid grid-cols-7 gap-1 bg-slate-100 rounded-xl overflow-hidden p-0.5">
            {calendarCells.map((cell, idx) => {
              const dayTasks = getTasksForDate(cell.dateStr);
              const isSelected = selectedDateStr === cell.dateStr;
              const isCurrentDay = cell.dateStr === new Date().toISOString().split('T')[0];

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDateStr(cell.dateStr)}
                  className={`min-h-[90px] p-2 flex flex-col items-start justify-between bg-white text-left transition-all duration-150 relative focus:outline-none hover:bg-slate-50/80 cursor-pointer ${
                    cell.type !== 'current' ? 'bg-slate-50/50 text-slate-350' : 'text-slate-850'
                  } ${isSelected ? 'ring-2 ring-emerald-500 ring-inset z-10' : ''}`}
                >
                  {/* Número do Dia e Indicador de Hoje */}
                  <div className="w-full flex justify-between items-center">
                    <span
                      className={`text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center ${
                        isCurrentDay
                          ? 'bg-emerald-600 text-white font-bold'
                          : cell.type !== 'current'
                          ? 'text-slate-400'
                          : 'text-slate-700'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {dayTasks.length > 0 && (
                      <span className="text-[10px] text-slate-450 font-bold bg-slate-100 px-1 py-0.2 rounded-md">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {/* Tarefas Simplificadas na Célula */}
                  <div className="w-full mt-2 space-y-1 flex-1 overflow-hidden no-scrollbar">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        className={`text-[9px] font-semibold px-1 py-0.5 rounded flex items-center gap-1 truncate ${
                          task.completed
                            ? 'bg-slate-100 text-slate-400 line-through'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${priorityColors[task.priority]}`} />
                        <span className="truncate">{task.title}</span>
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <div className="text-[8px] text-slate-400 font-bold pl-1">
                        + {dayTasks.length - 2} mais
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detalhes do Dia Selecionado - Lado Direito */}
        <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-soft h-fit">
          <h3 className="text-md font-semibold text-slate-800 mb-1 flex items-center gap-2">
            Tarefas do Dia
          </h3>
          <p className="text-xs text-slate-400 font-medium mb-4">
            {new Date(selectedDateStr + 'T12:00:00').toLocaleDateString('pt-BR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          </p>

          <div className="space-y-3">
            {selectedTasks.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-slate-100 rounded-xl">
                <p className="text-slate-400 text-xs">Nenhuma tarefa agendada.</p>
              </div>
            ) : (
              selectedTasks.map((task) => {
                const categoryObj = categories.find(c => c.id === task.category);
                return (
                  <div
                    key={task.id}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 transition-all ${
                      task.completed ? 'bg-slate-50/50 opacity-60' : 'bg-slate-50'
                    }`}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4.5 h-4.5 text-slate-350 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold text-slate-700 leading-tight ${
                        task.completed ? 'line-through text-slate-400' : ''
                      }`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        {categoryObj && (
                          <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${categoryObj.color}`}>
                            {categoryObj.name}
                          </span>
                        )}
                        <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-slate-200 text-slate-600`}>
                          Prioridade: {task.priority}
                        </span>
                      </div>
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
