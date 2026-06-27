import React from 'react';
import { Category } from '../types';
import { Search, Filter, User, Tag, Plus, SlidersHorizontal } from 'lucide-react';

interface TaskFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  selectedAssignee: string;
  onAssigneeChange: (assignee: string) => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  sortBy: 'plannedEndTime' | 'createdAt' | 'status';
  onSortChange: (sort: 'plannedEndTime' | 'createdAt' | 'status') => void;
  categories: Category[];
  assignees: string[];
  onOpenCategoryModal: () => void;
}

export const TaskFilterBar: React.FC<TaskFilterBarProps> = ({
  search,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedAssignee,
  onAssigneeChange,
  selectedStatus,
  onStatusChange,
  sortBy,
  onSortChange,
  categories,
  assignees,
  onOpenCategoryModal,
}) => {
  return (
    <div id="filter-bar" className="mb-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      {/* Search & Main Dropdowns */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="input-search-tasks"
            type="text"
            placeholder="Search task titles or descriptions..."
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-200/60 px-1.5 py-0.5 rounded cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-2.5 shrink-0">
          {/* Assignee Filter */}
          <div className="relative inline-flex items-center">
            <User className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
            <select
              id="select-assignee-filter"
              value={selectedAssignee}
              onChange={e => onAssigneeChange(e.target.value)}
              className="appearance-none pl-9 pr-8 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="All">All Assignees</option>
              {assignees.map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="relative inline-flex items-center">
            <SlidersHorizontal className="absolute left-3 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <select
              id="select-sort-by"
              value={sortBy}
              onChange={e => onSortChange(e.target.value as any)}
              className="appearance-none pl-8 pr-8 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="plannedEndTime">Sort by Deadline</option>
              <option value="createdAt">Sort by Created Date</option>
              <option value="status">Sort by Status</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 overflow-x-auto pb-1 no-scrollbar">
        <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 mr-1 shrink-0">
          <Tag className="w-3.5 h-3.5" />
          <span>Category:</span>
        </div>
        
        <button
          onClick={() => onCategoryChange('All')}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer shrink-0 ${
            selectedCategory === 'All'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
          }`}
        >
          All
        </button>

        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(cat.name)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer shrink-0 border ${
              selectedCategory === cat.name
                ? 'ring-2 ring-slate-900 ring-offset-1 font-semibold ' + cat.color
                : 'opacity-70 hover:opacity-100 ' + cat.color
            }`}
          >
            {cat.name}
          </button>
        ))}

        <button
          id="btn-open-category-modal"
          onClick={onOpenCategoryModal}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-medium transition cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Category</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex gap-1 bg-slate-100/80 p-1 rounded-xl">
          {[
            { id: 'All', label: 'All Status' },
            { id: 'pending', label: 'Pending' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'completed', label: 'Completed' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => onStatusChange(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                selectedStatus === tab.id
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
