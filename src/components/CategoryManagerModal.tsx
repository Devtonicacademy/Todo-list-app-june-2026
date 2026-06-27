import React, { useState } from 'react';
import { Category } from '../types';
import { X, Plus, Tag } from 'lucide-react';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
}

const COLOR_PRESETS = [
  { label: 'Blue', class: 'bg-blue-50 text-blue-700 border-blue-200' },
  { label: 'Purple', class: 'bg-purple-50 text-purple-700 border-purple-200' },
  { label: 'Emerald', class: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { label: 'Amber', class: 'bg-amber-50 text-amber-700 border-amber-200' },
  { label: 'Rose', class: 'bg-rose-50 text-rose-700 border-rose-200' },
  { label: 'Indigo', class: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { label: 'Cyan', class: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  { label: 'Slate', class: 'bg-slate-100 text-slate-700 border-slate-300' },
];

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  onAddCategory,
  onDeleteCategory,
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0].class);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setError('Please enter a category name');
      return;
    }
    if (categories.some(c => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('Category already exists');
      return;
    }

    onAddCategory({
      id: `cat-${Date.now()}`,
      name: trimmed,
      color: selectedColor,
    });
    setNewCatName('');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div id="modal-category-manager" className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-slate-900 font-semibold">
            <Tag className="w-4 h-4 text-slate-500" />
            <span>Manage Categories</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <form onSubmit={handleCreate} className="mb-6 bg-slate-50 border border-slate-100 rounded-xl p-4">
            <label className="block text-xs font-semibold text-slate-700 mb-2">Create New Category</label>
            <div className="flex gap-2 mb-3">
              <input
                id="input-new-category-name"
                type="text"
                placeholder="e.g. Research, Urgent, Client"
                value={newCatName}
                onChange={e => { setNewCatName(e.target.value); setError(''); }}
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
              />
              <button
                id="btn-submit-new-category"
                type="submit"
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            <div className="mb-2">
              <span className="text-[11px] font-medium text-slate-500 block mb-1.5">Badge Color</span>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedColor(p.class)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition cursor-pointer ${p.class} ${
                      selectedColor === p.class ? 'ring-2 ring-slate-900 ring-offset-1' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-rose-600 mt-1 font-medium">{error}</p>}
          </form>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Existing Categories ({categories.length})
            </h4>
            <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
              {categories.map(cat => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-2.5 bg-white border border-slate-100 rounded-lg hover:border-slate-200 transition"
                >
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${cat.color}`}>
                    {cat.name}
                  </span>
                  <button
                    onClick={() => onDeleteCategory(cat.id)}
                    className="text-xs text-slate-400 hover:text-rose-600 p-1 rounded transition cursor-pointer"
                    title="Delete category"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg cursor-pointer transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
