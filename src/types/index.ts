export type Priority = 'alta' | 'media' | 'baixa';

export interface Category {
  id: string;
  name: string;
  color: string;      // Classe CSS de fundo (ex: 'bg-blue-100 text-blue-700')
  borderColor: string; // Classe CSS de borda
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string; // ISO String ou yyyy-MM-dd
  category: string; // Nome ou ID da categoria
  priority: Priority;
  createdAt: string;
  user_id?: string; // opcional, associado ao usuário
}

export interface User {
  name: string;
  isGuest: boolean;
}
