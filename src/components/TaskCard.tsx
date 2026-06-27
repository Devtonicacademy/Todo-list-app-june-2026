import React from 'react';
import { Task, Category } from '../types';
import { getCategoryStyle } from '../data';
import { formatDateTime, calculateDuration, isOverdue } from '../utils/dateUtils';
import { Calendar, Clock, CheckCircle2, Play, RotateCcw, Edit2, Trash2, User, AlertCircle, Timer } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  categories: Category[];
  onStatusChange: (taskId: string, newStatus: 'pending' | 'in_progress' | 'completed') => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  categories,
  onStatusChange,
  onEdit,
  onDelete,
}) => {
  const catStyle = getCategoryStyle(task.category, categories);
  const overdue = isOverdue(task.plannedEndTime, task.status);
  const duration = calculateDuration(task.actualStartTime, task.actualCompletedTime);

  const handleStart = () => {
    onStatusChange(task.id, 'in_progress');
  };

  const handleComplete = () => {
    onStatusChange(task.id, 'completed');
  };

  const handleReopen = () => {
    onStatusChange(task.id, 'pending');
  };

  // Get initials for avatar
  const initials = task.assignee
    ? task.assignee.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  return (
    <div
      id={`task-card-${task.id}`}
      className={`group relative bg-white border rounded-2xl p-6 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between ${
        task.status === 'completed'
          ? 'border-slate-200 opacity-75 bg-white'
          : overdue
          ? 'border-rose-200 bg-rose-50/10'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Top Meta Row: Category & Assignee */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${catStyle}`}>
            {task.category}
          </span>
          <div className="flex items-center gap-2 max-w-[150px]" title={`Assignee: ${task.assignee}`}>
            <span className="text-xs font-semibold text-slate-600 truncate">{task.assignee || 'Unassigned'}</span>
            <div className="w-6 h-6 rounded-full bg-indigo-100 border border-white text-indigo-600 flex items-center justify-center text-[10px] font-bold shrink-0 shadow-2xs">
              {initials}
            </div>
          </div>
        </div>

        {/* Title & Description */}
        <h4 className={`font-bold text-slate-800 text-lg mb-2 tracking-tight ${
          task.status === 'completed' ? 'line-through text-slate-400' : ''
        }`}>
          {task.title}
        </h4>
        {task.description && (
          <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mb-4">
            {task.description}
          </p>
        )}
      </div>

      {/* Time Tracking & Execution Block (Geometric Balance layout) */}
      <div className="space-y-3 pt-4 mt-auto border-t border-slate-100">
        <div className="grid grid-cols-3 gap-2">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-medium">Start</p>
            <p className="text-xs font-mono font-bold text-slate-700 truncate">{formatDateTime(task.plannedStartTime)}</p>
          </div>
          <div>
            <p className={`text-[10px] uppercase font-medium ${overdue ? 'text-rose-500' : 'text-slate-400'}`}>End</p>
            <p className={`text-xs font-mono font-bold truncate ${overdue ? 'text-rose-600' : 'text-slate-700'}`}>{formatDateTime(task.plannedEndTime)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-medium text-right">Completed</p>
            <p className={`text-xs font-mono font-bold text-right truncate ${task.actualCompletedTime ? 'text-emerald-600' : 'text-slate-400'}`}>
              {task.actualCompletedTime ? formatDateTime(task.actualCompletedTime) : '—'}
            </p>
          </div>
        </div>

        {/* Duration / Status Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-50">
          {/* Status badge */}
          <div className="flex items-center gap-1.5">
            {task.status === 'pending' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                Pending
              </span>
            )}
            {task.status === 'in_progress' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-semibold">
                <Clock className="w-3 h-3 animate-spin text-blue-600" />
                In Progress
              </span>
            )}
            {task.status === 'completed' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Completed
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
            {task.status === 'pending' && (
              <button
                onClick={handleStart}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer shadow-2xs transition"
                title="Start Task"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Start</span>
              </button>
            )}

            {task.status !== 'completed' && (
              <button
                onClick={handleComplete}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium cursor-pointer shadow-2xs transition"
                title="Mark Completed"
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>Complete</span>
              </button>
            )}

            {task.status === 'completed' && (
              <button
                onClick={handleReopen}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium cursor-pointer transition"
                title="Reopen Task"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reopen</span>
              </button>
            )}

            <div className="w-[1px] h-4 bg-slate-200 mx-0.5"></div>

            <button
              onClick={() => onEdit(task)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              title="Edit Task Card"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onDelete(task.id)}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
              title="Delete Task Card"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
