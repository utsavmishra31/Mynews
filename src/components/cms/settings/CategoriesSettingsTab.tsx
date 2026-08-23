'use client';

import React, { useState } from 'react';
import { Tag, Plus, Edit2, Trash2, Check, X } from 'lucide-react';

interface CategoriesSettingsTabProps {
  categories: string[];
  onAddCategory: (cat: string) => void;
  onEditCategory: (index: number, newVal: string) => void;
  onDeleteCategory: (cat: string) => void;
}

export default function CategoriesSettingsTab({
  categories,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
}: CategoriesSettingsTabProps) {
  const [newCategory, setNewCategory] = useState<string>('');
  const [editingCategoryIndex, setEditingCategoryIndex] = useState<number | null>(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState<string>('');

  const handleAdd = () => {
    if (!newCategory.trim()) return;
    onAddCategory(newCategory.trim());
    setNewCategory('');
  };

  const handleSaveEdit = (index: number) => {
    if (!editingCategoryValue.trim()) return;
    onEditCategory(index, editingCategoryValue.trim());
    setEditingCategoryIndex(null);
    setEditingCategoryValue('');
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl shadow-xs overflow-hidden">
      {/* Table Header Controls */}
      <div className="p-6 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-neutral-800" />
            <h2 className="text-base font-bold text-neutral-950">
              Editorial Desks &amp; Categories Table
            </h2>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Add, edit, or delete categories shown in the Story Creator Category dropdown.
          </p>
        </div>

        {/* Add Category Form */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="New category name..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAdd();
              }
            }}
            className="px-3.5 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-neutral-950 w-48 sm:w-60"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Categories Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3.5 px-4 w-16">#</th>
              <th className="py-3.5 px-4">Desk / Category Name</th>
              <th className="py-3.5 px-4">Badge Preview</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-neutral-400">
                  No categories configured yet. Add your first category above.
                </td>
              </tr>
            ) : (
              categories.map((cat, idx) => (
                <tr key={cat} className="hover:bg-neutral-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-neutral-400 text-[11px]">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-neutral-950">
                    {editingCategoryIndex === idx ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingCategoryValue}
                          onChange={(e) => setEditingCategoryValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEdit(idx);
                            if (e.key === 'Escape') setEditingCategoryIndex(null);
                          }}
                          className="px-2.5 py-1 bg-white border border-neutral-300 rounded-lg text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(idx)}
                          className="p-1 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                          title="Save"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategoryIndex(null)}
                          className="p-1 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <span>{cat}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-block px-2.5 py-0.5 bg-neutral-100 border border-neutral-200 text-neutral-800 text-[11px] font-bold uppercase tracking-wider">
                      {cat}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategoryIndex(idx);
                          setEditingCategoryValue(cat);
                        }}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer"
                        title="Edit category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCategory(cat)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
