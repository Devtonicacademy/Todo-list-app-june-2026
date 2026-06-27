export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  assignee: string;
  status: TaskStatus;
  plannedStartTime?: string; // ISO string or datetime-local format YYYY-MM-DDTHH:mm
  plannedEndTime?: string;
  actualStartTime?: string;
  actualCompletedTime?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string; // Tailwind color class or hex
}
