import { supabase } from './supabaseClient';
import type { Task, Category, User } from '../types';

/**
 * Obtém o usuário autenticado do Supabase.
 * Retorna null se não houver sessão ativa.
 */
export const getUser = async (): Promise<User | null> => {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { name: data.user.email ?? '', isGuest: false };
};

/**
 * Salva (ou registra) um usuário.
 * Para login tradicional não é necessário, mas mantido para compatibilidade.
 */
export const saveUser = async (user: User): Promise<void> => {
  // Não há Persistência extra; a sessão já está gerenciada pelo Supabase.
  // Função mantida para a interface existente.
  return;
};

/**
 * Remove a sessão do usuário.
 */
export const clearUser = async (): Promise<void> => {
  await supabase.auth.signOut();
};

export const getCategories = async (): Promise<Category[]> => {
  const { data, error } = await supabase.from('categories').select('*');
  if (error) {
    console.error('Erro ao buscar categorias:', error);
    return [];
  }
  // Map snake_case columns to camelCase fields expected by the frontend
  return (data ?? []).map((cat: any) => ({
    id: cat.id,
    name: cat.name,
    color: cat.color,
    borderColor: cat.border_color,
  }));
};

/**
 * Busca todas as tarefas.
 */
export const getTasks = async (): Promise<Task[]> => {
  // Obtém o usuário atual
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    console.error('Erro ao obter usuário para tarefas:', userError);
    return [];
  }
  const userId = userData.user.id;

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Erro ao buscar tarefas do usuário:', error);
    return [];
  }
  console.log('Tarefas recebidas do Supabase:', data);
  // Converte dates e mapeia category_id para category
  return (data ?? []).map((t: any) => ({
    ...t,
    category: t.category_id,
    createdAt: t.created_at,
    dueDate: t.due_date,
  })) as Task[];
};

/**
 * Salva (upsert) a lista completa de tarefas.
 */
export const saveTasks = async (tasks: Task[]): Promise<void> => {
  // Obtém o usuário atual para associar as tasks
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const userId = userData?.user?.id;
  if (userError || !userId) {
    console.error('Erro ao obter usuário para salvar tarefas:', userError);
    return;
  }

  // Constrói objetos com nomes de colunas corretas do Supabase
  const tasksWithUser = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    is_complete: t.completed,
    user_id: userId,
    created_at: t.createdAt,
    due_date: t.dueDate,
    category_id: t.category,
    priority: t.priority,
  }));

  // Upsert baseado nas colunas da tabela
  const { data: upsertData, error } = await supabase.from('tasks').upsert(tasksWithUser);
  if (error) {
    console.error('Erro ao salvar tarefas:', error);
  } else {
    console.log('Tarefas salvas/atualizadas com sucesso:', upsertData);
  }
};

/**
 * Opcional: funções individuais de CRUD podem ser adicionadas futuramente.
 */
