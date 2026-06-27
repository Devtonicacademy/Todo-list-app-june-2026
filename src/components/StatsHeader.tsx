import React from 'react';
import { Task } from '../types';
import { CheckCircle2, Clock, AlertCircle, Layers, Plus } from 'lucide-react';
import { isOverdue } from '../utils/dateUtils';

interface StatsHeaderProps {
  tasks: Task[];
  onNewTaskClick: () => void;
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({ tasks, onNewTaskClick }) => {
  const total = tasks.length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const overdue = tasks.filter(t => isOverdue(t.plannedEndTime, t.status)).length;

  return (
    <div id="stats-header" className="mb-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Task Tracker</h1>
          <p className="text-sm text-slate-400 mt-1">
            Organize, categorize, and track execution time across your team.
          </p>
        </div>
        <button
          id="btn-create-task-header"
          onClick={onNewTaskClick}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Task Card</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div id="stat-total" className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-slate-200/70 flex items-center justify-center text-slate-700 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Tasks</div>
            <div className="text-xl font-bold text-slate-800 mt-0.5">{total}</div>
          </div>
        </div>

        <div id="stat-in-progress" className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">In Progress</div>
            <div className="text-xl font-bold text-slate-800 mt-0.5">{inProgress}</div>
          </div>
        </div>

        <div id="stat-completed" className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Completed</div>
            <div className="text-xl font-bold text-slate-800 mt-0.5">{completed}</div>
          </div>
        </div>

        <div id="stat-overdue" className={`border rounded-xl p-4 flex items-center gap-3.5 ${
          overdue > 0 ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
            overdue > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-200/70 text-slate-500'
          }`}>
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className={`text-xs font-semibold uppercase tracking-wider ${overdue > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
              Overdue / Urgent
            </div>
            <div className="text-xl font-bold text-slate-800 mt-0.5">{overdue}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
