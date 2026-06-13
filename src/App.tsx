import { useState, useEffect } from 'react';
import type { User, Task, Category } from './types';
import * as db from './services/db';
import { Navbar } from './components/layout/Navbar';
import { LoginView } from './components/views/LoginView';
import { TasksView } from './components/views/TasksView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { CalendarView } from './components/views/CalendarView';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<'tasks' | 'analytics' | 'calendar'>('tasks');
  const [loading, setLoading] = useState(true);

  // Carregar dados no início
  useEffect(() => {
    const loadData = async () => {
      const loadedUser = await db.getUser();
      setUser(loadedUser);
      const loadedCategories = await db.getCategories();
      setCategories(loadedCategories);
      const loadedTasks = await db.getTasks();
      setTasks(loadedTasks);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleLogin = async (newUser: User) => {
    await db.saveUser(newUser);
    setUser(newUser);
    setActiveTab('tasks');
  };

  const handleLogout = async () => {
    await db.clearUser();
    setUser(null);
  };

  // CRUD Actions
  const handleAddTask = async (newTaskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    const updatedTasks = [newTask, ...tasks];
    setTasks(updatedTasks);
    await db.saveTasks(updatedTasks);
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    const updatedTasks = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
    setTasks(updatedTasks);
    await db.saveTasks(updatedTasks);
  };

  const handleDeleteTask = async (id: string) => {
    const updatedTasks = tasks.filter((t) => t.id !== id);
    setTasks(updatedTasks);
    await db.saveTasks(updatedTasks);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full">Carregando...</div>;
  }
  if (!user) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
      />
      
      <main className="flex-grow">
        {activeTab === 'tasks' && (
          <TasksView
            tasks={tasks}
            categories={categories}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsView
            tasks={tasks}
            categories={categories}
          />
        )}
        {activeTab === 'calendar' && (
          <CalendarView
            tasks={tasks}
            categories={categories}
          />
        )}
      </main>
    </div>
  );
}

export default App;
