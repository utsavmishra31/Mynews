'use client';

import React from 'react';

interface CampaignSlotConfigProps {
  slot: 'sidebar' | 'in_article' | 'leaderboard';
  setSlot: (val: 'sidebar' | 'in_article' | 'leaderboard') => void;
  leaderboardPosition: 'above_navbar' | 'below_navbar';
  setLeaderboardPosition: (val: 'above_navbar' | 'below_navbar') => void;
  sizeFormat: string;
  setSizeFormat: (val: string) => void;
  mobileSizeFormat: string;
  setMobileSizeFormat: (val: string) => void;
  customWidth: number;
  setCustomWidth: (val: number) => void;
  customHeight: number;
  setCustomHeight: (val: number) => void;
  paragraphIndex: number;
  setParagraphIndex: (val: number) => void;
}

export default function CampaignSlotConfig({
  slot,
  setSlot,
  leaderboardPosition,
  setLeaderboardPosition,
  sizeFormat,
  setSizeFormat,
  mobileSizeFormat,
  setMobileSizeFormat,
  customWidth,
  setCustomWidth,
  customHeight,
  setCustomHeight,
  paragraphIndex,
  setParagraphIndex,
}: CampaignSlotConfigProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="border-b border-neutral-100 pb-3">
        <h3 className="text-sm font-bold text-neutral-900">Placement Slot &amp; Layout Formatting</h3>
        <p className="text-xs text-neutral-500">Configure where and how this ad banner appears on desktop &amp; mobile.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Slot 1: Leaderboard */}
        <button
          type="button"
          onClick={() => {
            setSlot('leaderboard');
            if (sizeFormat === '300x250') setSizeFormat('728x90');
          }}
          className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
            slot === 'leaderboard'
              ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
              : 'bg-neutral-50 text-neutral-800 border-neutral-200 hover:bg-neutral-100'
          }`}
        >
          <div className="font-bold text-xs">Top Leaderboard</div>
          <div className={`text-[11px] mt-1 ${slot === 'leaderboard' ? 'text-neutral-300' : 'text-neutral-500'}`}>
            Header banner placed above or below navbar
          </div>
        </button>

        {/* Slot 2: Sidebar */}
        <button
          type="button"
          onClick={() => {
            setSlot('sidebar');
            setSizeFormat('300x250');
            setMobileSizeFormat('300x250');
          }}
          className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
            slot === 'sidebar'
              ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
              : 'bg-neutral-50 text-neutral-800 border-neutral-200 hover:bg-neutral-100'
          }`}
        >
          <div className="font-bold text-xs">Right Sidebar</div>
          <div className={`text-[11px] mt-1 ${slot === 'sidebar' ? 'text-neutral-300' : 'text-neutral-500'}`}>
            Standard 300x250 / 16:9 rectangle in story sidebars
          </div>
        </button>

        {/* Slot 3: In-Article */}
        <button
          type="button"
          onClick={() => {
            setSlot('in_article');
            if (sizeFormat === '300x250') setSizeFormat('728x90');
          }}
          className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
            slot === 'in_article'
              ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
              : 'bg-neutral-50 text-neutral-800 border-neutral-200 hover:bg-neutral-100'
          }`}
        >
          <div className="font-bold text-xs">In-Article Break</div>
          <div className={`text-[11px] mt-1 ${slot === 'in_article' ? 'text-neutral-300' : 'text-neutral-500'}`}>
            Banner placed dynamically between story paragraphs
          </div>
        </button>
      </div>

      {/* Leaderboard Position Options */}
      {slot === 'leaderboard' && (
        <div className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-neutral-900">Leaderboard Position</div>
            <div className="text-[11px] text-neutral-500">Above or below primary navigation bar</div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLeaderboardPosition('above_navbar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                leaderboardPosition === 'above_navbar'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Above Navbar
            </button>
            <button
              type="button"
              onClick={() => setLeaderboardPosition('below_navbar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                leaderboardPosition === 'below_navbar'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Below Navbar
            </button>
          </div>
        </div>
      )}

      {/* In-Article Paragraph Index */}
      {slot === 'in_article' && (
        <div className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-neutral-900">Paragraph Insertion Point</div>
            <div className="text-[11px] text-neutral-500">Ad banner will be inserted right after this paragraph</div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-neutral-600">After Paragraph #</span>
            <input
              type="number"
              min={1}
              max={20}
              value={paragraphIndex}
              onChange={(e) => setParagraphIndex(parseInt(e.target.value, 10) || 1)}
              className="w-16 px-2 py-1 bg-white border border-neutral-300 rounded-lg text-xs font-bold text-center"
            />
          </div>
        </div>
      )}

      {/* Desktop & Mobile Dimensions Formats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        {/* Desktop Format */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">Desktop Size Format</label>
          <select
            value={sizeFormat}
            onChange={(e) => setSizeFormat(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
          >
            <option value="728x90">728 × 90 (Standard Leaderboard)</option>
            <option value="970x250">970 × 250 (Billboard / Billboard Top)</option>
            <option value="300x250">300 × 250 (Medium Rectangle / Sidebar)</option>
            <option value="16:9">16 : 9 (Fluid Responsive Video/Image)</option>
            <option value="fluid">Fluid (100% Width Auto Height)</option>
            <option value="custom">Custom Dimensions (Pixel Specified)</option>
          </select>
        </div>

        {/* Mobile Format */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">Mobile Size Format</label>
          <select
            value={mobileSizeFormat}
            onChange={(e) => setMobileSizeFormat(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
          >
            <option value="300x250">300 × 250 (Medium Rectangle - Recommended for Mobile)</option>
            <option value="16:9">16 : 9 (Responsive Mobile Video/Image)</option>
            <option value="fluid">Fluid (100% Width Mobile Auto)</option>
          </select>
        </div>
      </div>

      {/* Custom Pixel Dimensions */}
      {sizeFormat === 'custom' && (
        <div className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-neutral-600">Custom Width (px)</label>
            <input
              type="number"
              value={customWidth}
              onChange={(e) => setCustomWidth(parseInt(e.target.value, 10) || 728)}
              className="w-full px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-xs font-bold"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-neutral-600">Custom Height (px)</label>
            <input
              type="number"
              value={customHeight}
              onChange={(e) => setCustomHeight(parseInt(e.target.value, 10) || 90)}
              className="w-full px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-xs font-bold"
            />
          </div>
        </div>
      )}
    </div>
  );
}
