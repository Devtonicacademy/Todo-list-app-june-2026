/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { Task, Category, TaskStatus } from './types';
import { DEFAULT_TASKS, DEFAULT_CATEGORIES, DEFAULT_ASSIGNEES } from './data';
import { StatsHeader } from './components/StatsHeader';
import { TaskFilterBar } from './components/TaskFilterBar';
import { TaskCard } from './components/TaskCard';
import { TaskFormModal } from './components/TaskFormModal';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { Plus, Search, CheckCircle2, Layers, Clock, Users, Menu, X, Tag } from 'lucide-react';

export default function App() {
  // Persistence via localStorage
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('quanta_tasks');
      return saved ? JSON.parse(saved) : DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('quanta_categories');
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  const [assignees, setAssignees] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('quanta_assignees');
      return saved ? JSON.parse(saved) : DEFAULT_ASSIGNEES;
    } catch {
      return DEFAULT_ASSIGNEES;
    }
  });

  // Save changes
  useEffect(() => {
    localStorage.setItem('quanta_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('quanta_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('quanta_assignees', JSON.stringify(assignees));
  }, [assignees]);

  // Filters & Sorting state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedAssignee, setSelectedAssignee] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState<'plannedEndTime' | 'createdAt' | 'status'>('plannedEndTime');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Filter & sort logic
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => {
        if (selectedCategory !== 'All' && t.category !== selectedCategory) return false;
        if (selectedAssignee !== 'All' && t.assignee !== selectedAssignee) return false;
        if (selectedStatus !== 'All' && t.status !== selectedStatus) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'plannedEndTime') {
          const timeA = a.plannedEndTime ? new Date(a.plannedEndTime).getTime() : Number.MAX_SAFE_INTEGER;
          const timeB = b.plannedEndTime ? new Date(b.plannedEndTime).getTime() : Number.MAX_SAFE_INTEGER;
          return timeA - timeB;
        }
        if (sortBy === 'createdAt') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'status') {
          const order = { in_progress: 1, pending: 2, completed: 3 };
          return order[a.status] - order[b.status];
        }
        return 0;
      });
  }, [tasks, selectedCategory, selectedAssignee, selectedStatus, search, sortBy]);

  // Handlers
  const handleCreateOrEditTask = (taskData: Omit<Task, 'id' | 'createdAt'>, existingId?: string) => {
    if (existingId) {
      setTasks(prev => prev.map(t => t.id === existingId ? { ...t, ...taskData } : t));
    } else {
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setTasks(prev => [newTask, ...prev]);
    }
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updates: Partial<Task> = { status: newStatus };
      if (newStatus === 'in_progress' && !t.actualStartTime) {
        updates.actualStartTime = new Date().toISOString();
      }
      if (newStatus === 'completed' && !t.actualCompletedTime) {
        updates.actualCompletedTime = new Date().toISOString();
      }
      return { ...t, ...updates };
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleAddCategory = (newCat: Category) => {
    setCategories(prev => [...prev, newCat]);
  };

  const handleDeleteCategory = (catId: string) => {
    const targetCat = categories.find(c => c.id === catId);
    if (!targetCat) return;
    setCategories(prev => prev.filter(c => c.id !== catId));
    // Reassign tasks in deleted category to first available
    const fallbackCat = categories.find(c => c.id !== catId)?.name || 'Personal';
    setTasks(prev => prev.map(t => t.category === targetCat.name ? { ...t, category: fallbackCat } : t));
  };

  const handleAddNewAssignee = (newAssignee: string) => {
    if (!assignees.includes(newAssignee)) {
      setAssignees(prev => [newAssignee, ...prev]);
    }
  };

  // Efficiency percentage calculation for Geometric Balance sidebar
  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const efficiency = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 100;

  // Current Date display string
  const currentDateFormatted = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date());
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-800">
      {/* Mobile Sidebar Backdrop */}
      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-3xs z-40 md:hidden"
        />
      )}

      {/* Sidebar Navigation (Geometric Balance Theme) */}
      <aside className={`fixed md:sticky top-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col z-50 transition-transform duration-200 shrink-0 ${
        isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="p-8 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-xs">Q</div>
              <span className="font-bold text-xl tracking-tight text-slate-800">QUANTA</span>
            </div>
            <button 
              onClick={() => setIsMobileSidebarOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-600 md:hidden rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-8">
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Categories</h3>
              <ul className="space-y-2">
                <li 
                  onClick={() => { setSelectedCategory('All'); setIsMobileSidebarOpen(false); }}
                  className={`flex items-center justify-between p-2 rounded-lg text-sm font-medium cursor-pointer transition ${
                    selectedCategory === 'All' 
                      ? 'bg-indigo-50 text-indigo-600 font-semibold' 
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Layers className="w-4 h-4 text-slate-400" />
                    <span>All Tasks</span>
                  </div>
                  <span className="text-xs bg-white px-2 py-0.5 rounded border border-slate-200 font-semibold text-slate-700">
                    {tasks.length}
                  </span>
                </li>

                {categories.map(cat => {
                  const count = tasks.filter(t => t.category === cat.name).length;
                  const isSelected = selectedCategory === cat.name;
                  return (
                    <li 
                      key={cat.id}
                      onClick={() => { setSelectedCategory(cat.name); setIsMobileSidebarOpen(false); }}
                      className={`flex items-center justify-between p-2 rounded-lg text-sm font-medium cursor-pointer transition ${
                        isSelected 
                          ? 'bg-slate-100 text-indigo-600 font-semibold' 
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${cat.color.split(' ')[0] || 'bg-indigo-600'}`}></span>
                        <span className="truncate">{cat.name}</span>
                      </div>
                      <span className="text-xs bg-white px-2 py-0.5 rounded border border-slate-200 font-medium text-slate-600 shrink-0">
                        {count}
                      </span>
                    </li>
                  );
                })}

                <li 
                  onClick={() => { setIsCategoryModalOpen(true); setIsMobileSidebarOpen(false); }}
                  className="mt-4 flex items-center gap-2 p-2 text-indigo-600 font-semibold cursor-pointer hover:underline text-xs"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Manage Categories</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Team Members</h3>
              <div className="space-y-2.5">
                <div 
                  onClick={() => { setSelectedAssignee('All'); setIsMobileSidebarOpen(false); }}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                    selectedAssignee === 'All' ? 'bg-slate-100 text-indigo-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span className="text-sm">Entire Team</span>
                  </div>
                </div>

                {assignees.map(member => {
                  const initials = member.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                  const isSelected = selectedAssignee === member;
                  const count = tasks.filter(t => t.assignee === member && t.status !== 'completed').length;
                  return (
                    <div 
                      key={member}
                      onClick={() => { setSelectedAssignee(member); setIsMobileSidebarOpen(false); }}
                      className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                        isSelected ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {initials}
                        </div>
                        <span className="text-sm truncate">{member}</span>
                      </div>
                      {count > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                          {count}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </nav>
        </div>

        {/* Bottom Efficiency Card */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100/60">
            <p className="text-xs text-indigo-700 font-semibold mb-1">Team Completion</p>
            <p className="text-2xl font-bold text-indigo-950">{efficiency}%</p>
            <div className="w-full bg-indigo-200 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${efficiency}%` }}></div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-6 md:px-8 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-500 hover:text-slate-800 md:hidden rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
                {selectedCategory === 'All' ? 'All Development Tasks' : `${selectedCategory} Tasks`}
              </h1>
              <p className="text-xs md:text-sm text-slate-400">{currentDateFormatted}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <input 
                type="text" 
                placeholder="Search tasks..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-slate-100 hover:bg-slate-200/60 rounded-lg text-sm border-none focus:bg-white focus:ring-2 focus:ring-indigo-500 w-56 md:w-64 transition focus:outline-none"
              />
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button 
              id="btn-new-task-header"
              onClick={() => { setEditingTask(null); setIsTaskModalOpen(true); }}
              className="bg-indigo-600 text-white px-4 md:px-5 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition shadow-xs cursor-pointer shrink-0 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        {/* Content View */}
        <section className="flex-1 p-6 md:p-8 overflow-y-auto space-y-8 max-w-7xl mx-auto w-full">
          {/* Stats Header Overview */}
          <StatsHeader 
            tasks={filteredTasks}
            onNewTaskClick={() => { setEditingTask(null); setIsTaskModalOpen(true); }}
          />

          {/* Filter & Search Bar */}
          <TaskFilterBar
            search={search}
            onSearchChange={setSearch}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedAssignee={selectedAssignee}
            onAssigneeChange={setSelectedAssignee}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            sortBy={sortBy}
            onSortChange={setSortBy}
            categories={categories}
            assignees={assignees}
            onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
          />

          {/* Task Grid (Geometric Balance layout pattern) */}
          {filteredTasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs my-8">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">No tasks match your filters</h3>
              <p className="text-sm text-slate-400 mb-6 max-w-sm mx-auto">
                Try resetting your search query or selecting a different category or assignee.
              </p>
              <button
                onClick={() => { setSearch(''); setSelectedCategory('All'); setSelectedAssignee('All'); setSelectedStatus('All'); }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg cursor-pointer transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Showing {filteredTasks.length} {filteredTasks.length === 1 ? 'Task Card' : 'Task Cards'}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    categories={categories}
                    onStatusChange={handleStatusChange}
                    onEdit={t => { setEditingTask(t); setIsTaskModalOpen(true); }}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Task Creation / Edit Modal */}
      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => { setIsTaskModalOpen(false); setEditingTask(null); }}
        onSubmit={handleCreateOrEditTask}
        initialTask={editingTask}
        categories={categories}
        assignees={assignees}
        onAddNewAssignee={handleAddNewAssignee}
      />

      {/* Category Manager Modal */}
      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
      />
    </div>
  );
}

