'use client';

import React from 'react';
import { ArticleRecord } from '@/lib/db/types';

interface StorySidebarPickerProps {
  availableArticles: ArticleRecord[];
  sidebarStory1: string;
  setSidebarStory1: (val: string) => void;
  sidebarStory2: string;
  setSidebarStory2: (val: string) => void;
  sidebarStory3: string;
  setSidebarStory3: (val: string) => void;
  sidebarStory4: string;
  setSidebarStory4: (val: string) => void;
  sidebarStory5: string;
  setSidebarStory5: (val: string) => void;
}

export default function StorySidebarPicker({
  availableArticles,
  sidebarStory1,
  setSidebarStory1,
  sidebarStory2,
  setSidebarStory2,
  sidebarStory3,
  setSidebarStory3,
  sidebarStory4,
  setSidebarStory4,
  sidebarStory5,
  setSidebarStory5,
}: StorySidebarPickerProps) {
  const selectors = [
    { label: 'Sidebar Story 1', val: sidebarStory1, set: setSidebarStory1 },
    { label: 'Sidebar Story 2', val: sidebarStory2, set: setSidebarStory2 },
    { label: 'Sidebar Story 3', val: sidebarStory3, set: setSidebarStory3 },
    { label: 'Sidebar Story 4', val: sidebarStory4, set: setSidebarStory4 },
    { label: 'Sidebar Story 5', val: sidebarStory5, set: setSidebarStory5 },
  ];

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4 font-sans">
      <div className="border-b border-neutral-100 pb-3">
        <h3 className="text-sm font-bold text-neutral-900">Sidebar Curated Recommendations</h3>
        <p className="text-xs text-neutral-500">
          Pick 5 companion stories to display in the right sidebar of this article.
        </p>
      </div>

      <div className="space-y-3">
        {selectors.map((item, idx) => (
          <div key={idx} className="space-y-1">
            <label className="block text-xs font-bold text-neutral-700">{item.label}</label>
            <select
              value={item.val}
              onChange={(e) => item.set(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
            >
              <option value="">-- Automatic Top Story --</option>
              {availableArticles.map((art) => (
                <option key={art.slug} value={art.slug}>
                  [{art.category}] {art.title}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
