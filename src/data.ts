import { Task, Category } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Development', color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  { id: 'cat-2', name: 'Design', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  { id: 'cat-3', name: 'Marketing', color: 'bg-amber-50 text-amber-600 border-amber-200' },
  { id: 'cat-4', name: 'Operations', color: 'bg-cyan-50 text-cyan-600 border-cyan-200' },
  { id: 'cat-5', name: 'Personal', color: 'bg-purple-50 text-purple-600 border-purple-200' },
];

export const DEFAULT_ASSIGNEES: string[] = [
  'Alex Rivers',
  'Sarah Jenkins',
  'Elvis E.',
  'David Kim',
  'Unassigned'
];

const now = new Date();
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

function formatInputDate(date: Date): string {
  return date.toISOString().slice(0, 16);
}

export const DEFAULT_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Design mobile navigation system',
    description: 'Create wireframes and interactive prototypes for the new bottom navigation bar.',
    category: 'Design',
    assignee: 'Sarah Jenkins',
    status: 'in_progress',
    plannedStartTime: formatInputDate(yesterday),
    plannedEndTime: formatInputDate(tomorrow),
    actualStartTime: new Date(yesterday.getTime() + 2 * 3600 * 1000).toISOString(),
    createdAt: yesterday.toISOString(),
  },
  {
    id: 'task-2',
    title: 'Refactor authentication API middleware',
    description: 'Upgrade JWT token validation and improve error responses for expired sessions.',
    category: 'Development',
    assignee: 'Alex Rivers',
    status: 'pending',
    plannedStartTime: formatInputDate(now),
    plannedEndTime: formatInputDate(new Date(now.getTime() + 48 * 3600 * 1000)),
    createdAt: now.toISOString(),
  },
  {
    id: 'task-3',
    title: 'Publish Q3 Product Roadmap announcement',
    description: 'Finalize blog copy, review graphic assets, and schedule social media blasts.',
    category: 'Marketing',
    assignee: 'Elvis E.',
    status: 'completed',
    plannedStartTime: formatInputDate(yesterday),
    plannedEndTime: formatInputDate(now),
    actualStartTime: yesterday.toISOString(),
    actualCompletedTime: now.toISOString(),
    createdAt: yesterday.toISOString(),
  },
  {
    id: 'task-4',
    title: 'Audit cloud infrastructure costs',
    description: 'Review unassigned storage buckets and optimize container instance sizing.',
    category: 'Operations',
    assignee: 'David Kim',
    status: 'pending',
    plannedStartTime: formatInputDate(tomorrow),
    plannedEndTime: formatInputDate(new Date(tomorrow.getTime() + 24 * 3600 * 1000)),
    createdAt: now.toISOString(),
  }
];

export function getCategoryStyle(categoryName: string, categories: Category[]): string {
  const cat = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
  if (cat) return cat.color;
  
  // Hash fallback for custom categories
  const colors = [
    'bg-indigo-50 text-indigo-600 border-indigo-200',
    'bg-emerald-50 text-emerald-600 border-emerald-200',
    'bg-amber-50 text-amber-600 border-amber-200',
    'bg-cyan-50 text-cyan-600 border-cyan-200',
    'bg-purple-50 text-purple-600 border-purple-200',
  ];
  let hash = 0;
  for (let i = 0; i < categoryName.length; i++) {
    hash = categoryName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}
