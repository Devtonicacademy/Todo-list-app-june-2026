import React, { useState, useEffect } from 'react';
import { Task, Category, TaskStatus } from '../types';
import { X, Calendar, Clock, User, Tag, Plus } from 'lucide-react';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskData: Omit<Task, 'id' | 'createdAt'>, existingId?: string) => void;
  initialTask?: Task | null;
  categories: Category[];
  assignees: string[];
  onAddNewAssignee: (newAssignee: string) => void;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialTask,
  categories,
  assignees,
  onAddNewAssignee,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [assignee, setAssignee] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [plannedStartTime, setPlannedStartTime] = useState('');
  const [plannedEndTime, setPlannedEndTime] = useState('');
  
  const [customAssignee, setCustomAssignee] = useState('');
  const [showCustomAssignee, setShowCustomAssignee] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description || '');
      setCategory(initialTask.category);
      setAssignee(initialTask.assignee);
      setStatus(initialTask.status);
      setPlannedStartTime(initialTask.plannedStartTime || '');
      setPlannedEndTime(initialTask.plannedEndTime || '');
    } else {
      // Default to first category & current hour
      setTitle('');
      setDescription('');
      setCategory(categories[0]?.name || 'Personal');
      setAssignee(assignees[0] || 'Unassigned');
      setStatus('pending');
      
      const now = new Date();
      now.setMinutes(0, 0, 0);
      setPlannedStartTime(now.toISOString().slice(0, 16));
      
      const later = new Date(now.getTime() + 24 * 3600 * 1000);
      setPlannedEndTime(later.toISOString().slice(0, 16));
    }
    setShowCustomAssignee(false);
    setCustomAssignee('');
    setError('');
  }, [initialTask, isOpen, categories, assignees]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    let finalAssignee = assignee;
    if (showCustomAssignee && customAssignee.trim()) {
      finalAssignee = customAssignee.trim();
      onAddNewAssignee(finalAssignee);
    }

    const actualStartTime = status === 'in_progress' && !initialTask?.actualStartTime ? new Date().toISOString() : initialTask?.actualStartTime;
    const actualCompletedTime = status === 'completed' && !initialTask?.actualCompletedTime ? new Date().toISOString() : initialTask?.actualCompletedTime;

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category: category || categories[0]?.name || 'Personal',
      assignee: finalAssignee || 'Unassigned',
      status,
      plannedStartTime: plannedStartTime || undefined,
      plannedEndTime: plannedEndTime || undefined,
      actualStartTime,
      actualCompletedTime,
    }, initialTask?.id);

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
      <div id="modal-task-form" className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-900">
            {initialTask ? 'Edit Task Card' : 'Create New Task Card'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-xl">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Task Title *</label>
            <input
              id="input-task-title"
              type="text"
              placeholder="What needs to be accomplished?"
              value={title}
              onChange={e => { setTitle(e.target.value); setError(''); }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description & Notes</label>
            <textarea
              id="textarea-task-desc"
              rows={3}
              placeholder="Provide extra details, requirements, or links..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 resize-none"
            ></textarea>
          </div>

          {/* Category & Assignee Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                <span>Category</span>
              </label>
              <select
                id="select-task-category"
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 cursor-pointer"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Assign To</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCustomAssignee(!showCustomAssignee)}
                  className="text-[11px] text-blue-600 hover:underline cursor-pointer"
                >
                  {showCustomAssignee ? 'Pick Existing' : '+ New Person'}
                </button>
              </label>

              {showCustomAssignee ? (
                <input
                  type="text"
                  placeholder="Type person's name..."
                  value={customAssignee}
                  onChange={e => setCustomAssignee(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white"
                />
              ) : (
                <select
                  id="select-task-assignee"
                  value={assignee}
                  onChange={e => setAssignee(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 cursor-pointer"
                >
                  {assignees.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Time Tracking Planned Start & Planned End */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Planned Start Time</span>
              </label>
              <input
                type="datetime-local"
                value={plannedStartTime}
                onChange={e => setPlannedStartTime(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Target End Time / Deadline</span>
              </label>
              <input
                type="datetime-local"
                value={plannedEndTime}
                onChange={e => setPlannedEndTime(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          {/* Status */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Initial Status</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'pending', label: 'Pending', bg: 'bg-amber-50 text-amber-800 border-amber-200' },
                { val: 'in_progress', label: 'In Progress', bg: 'bg-blue-50 text-blue-800 border-blue-200' },
                { val: 'completed', label: 'Completed', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
              ].map(st => (
                <button
                  key={st.val}
                  type="button"
                  onClick={() => setStatus(st.val as any)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${st.bg} ${
                    status === st.val ? 'ring-2 ring-slate-900 ring-offset-1 shadow-2xs' : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-submit-task-form"
              type="submit"
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer"
            >
              {initialTask ? 'Save Changes' : 'Create Task Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
