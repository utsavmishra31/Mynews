'use client';

import React from 'react';

export interface CampaignPlacementSectionProps {
  slot: 'sidebar' | 'in_article' | 'leaderboard';
  setSlot: (slot: 'sidebar' | 'in_article' | 'leaderboard') => void;
  linkUrl: string;
  setLinkUrl: (url: string) => void;
  leaderboardPosition: 'above_navbar' | 'below_navbar';
  setLeaderboardPosition: (pos: 'above_navbar' | 'below_navbar') => void;
  autoDimensionFromImage: boolean;
  setAutoDimensionFromImage: (auto: boolean) => void;
  customWidth: number;
  setCustomWidth: (w: number) => void;
  customHeight: number;
  setCustomHeight: (h: number) => void;
  paragraphIndex: number;
  setParagraphIndex: (idx: number) => void;
  sizeFormat: string;
  setSizeFormat: (fmt: string) => void;
  mobileSizeFormat: string;
  setMobileSizeFormat: (fmt: string) => void;
}

export default function CampaignPlacementSection({
  slot,
  setSlot,
  linkUrl,
  setLinkUrl,
  leaderboardPosition,
  setLeaderboardPosition,
  autoDimensionFromImage,
  setAutoDimensionFromImage,
  customWidth,
  setCustomWidth,
  customHeight,
  setCustomHeight,
  paragraphIndex,
  setParagraphIndex,
  sizeFormat,
  setSizeFormat,
  mobileSizeFormat,
  setMobileSizeFormat,
}: CampaignPlacementSectionProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
      <div className="border-b border-neutral-200 pb-3">
        <h2 className="text-sm font-bold text-neutral-950 font-serif">2. Target Editorial Placement Slot</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">Target Placement Slot</label>
          <select
            value={slot}
            onChange={(e) => setSlot(e.target.value as any)}
            className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
          >
            <option value="leaderboard">Leaderboard Header (Home, Sections &amp; Blogs)</option>
            <option value="in_article">In-Article Mid-Story (Blog Story Body)</option>
            <option value="sidebar">Blog Sidebar (Right Column)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">Destination Sponsor URL</label>
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
          />
        </div>
      </div>

      {/* Leaderboard Specific Options: Position (Above vs Below Navbar) & Custom Dimensions */}
      {slot === 'leaderboard' && (
        <div className="space-y-4 p-5 bg-neutral-50 border border-neutral-200 rounded-2xl">
          {/* Leaderboard Position: Above Navbar vs Below Navbar */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-neutral-800">
              Leaderboard Display Position
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLeaderboardPosition('above_navbar')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  leaderboardPosition === 'above_navbar'
                    ? 'bg-white border-neutral-950 ring-2 ring-neutral-950 shadow-xs'
                    : 'bg-white/60 border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <div className="text-xs font-bold text-neutral-900">Above Navbar (Page Top)</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">
                  Scrolls away naturally when scrolling down
                </div>
              </button>

              <button
                type="button"
                onClick={() => setLeaderboardPosition('below_navbar')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  leaderboardPosition === 'below_navbar'
                    ? 'bg-white border-neutral-950 ring-2 ring-neutral-950 shadow-xs'
                    : 'bg-white/60 border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <div className="text-xs font-bold text-neutral-900">Below Navbar (Sub Header)</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">
                  Renders underneath the sticky navigation bar
                </div>
              </button>
            </div>
          </div>

          {/* Dynamic Desktop Dimensions (Width & Height) */}
          <div className="space-y-3 pt-3 border-t border-neutral-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="block text-xs font-bold text-neutral-800">
                Desktop Banner Dimensions (Pixels)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAutoDimensionFromImage(true);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    autoDimensionFromImage
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300'
                  }`}
                >
                  Auto from Image (Full Dynamic)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoDimensionFromImage(false);
                    setCustomWidth(728);
                    setCustomHeight(90);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    !autoDimensionFromImage && customWidth === 728 && customHeight === 90
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300'
                  }`}
                >
                  728x90 (Default)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoDimensionFromImage(false);
                    setCustomWidth(970);
                    setCustomHeight(250);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    !autoDimensionFromImage && customWidth === 970 && customHeight === 250
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300'
                  }`}
                >
                  970x250 (Billboard)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoDimensionFromImage(false);
                    setCustomWidth(970);
                    setCustomHeight(90);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    !autoDimensionFromImage && customWidth === 970 && customHeight === 90
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300'
                  }`}
                >
                  970x90
                </button>
              </div>
            </div>

            {autoDimensionFromImage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-semibold flex items-center gap-2">
                <span><strong>Full Dynamic Mode Enabled:</strong> Whichever desktop image size you upload, the leaderboard will automatically adopt its exact natural width &amp; height.</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[11px] text-neutral-600 font-semibold">
                  Width (px) {autoDimensionFromImage && '(Auto-Detected)'}
                </span>
                <input
                  type="number"
                  min={100}
                  max={1920}
                  value={customWidth}
                  onChange={(e) => {
                    setAutoDimensionFromImage(false);
                    setCustomWidth(Math.max(50, parseInt(e.target.value) || 728));
                  }}
                  className="w-full px-3.5 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] text-neutral-600 font-semibold">
                  Height (px) {autoDimensionFromImage && '(Auto-Detected)'}
                </span>
                <input
                  type="number"
                  min={30}
                  max={800}
                  value={customHeight}
                  onChange={(e) => {
                    setAutoDimensionFromImage(false);
                    setCustomHeight(Math.max(20, parseInt(e.target.value) || 90));
                  }}
                  className="w-full px-3.5 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* In-Article Mid-Story Options (Paragraph Selector & 3 Desktop Size Options) */}
      {slot === 'in_article' && (
        <div className="space-y-4 p-5 bg-neutral-50 border border-neutral-200 rounded-2xl">
          {/* Paragraph Number Selector */}
          <div className="space-y-1.5 p-4 bg-amber-50/80 border border-amber-200 rounded-xl">
            <label className="block text-xs font-bold text-amber-950">
              Insert After Paragraph Number
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                min={1}
                max={50}
                value={paragraphIndex}
                onChange={(e) => setParagraphIndex(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-24 px-3.5 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-[11px] text-amber-800 leading-snug">
                Shows after Paragraph {paragraphIndex}. If that paragraph has an inline image attached, the ad renders <strong>above that inline image</strong>.
              </span>
            </div>
          </div>

          {/* 3 Desktop Size Options */}
          <div className="space-y-3 pt-3 border-t border-neutral-200">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-800">
                Desktop Banner Dimensions (Choose Size)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Option 1: 728x90 */}
                <button
                  type="button"
                  onClick={() => {
                    setSizeFormat('728x90');
                    setCustomWidth(728);
                    setCustomHeight(90);
                  }}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                    sizeFormat === '728x90' || (customWidth === 728 && customHeight === 90 && sizeFormat !== '300x250' && sizeFormat !== '16:9')
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                      : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="text-xs font-bold">728 × 90 px</div>
                  <div className={`text-[11px] mt-0.5 ${sizeFormat === '728x90' || (customWidth === 728 && customHeight === 90 && sizeFormat !== '300x250' && sizeFormat !== '16:9') ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    Standard horizontal banner
                  </div>
                </button>

                {/* Option 2: 300x250 */}
                <button
                  type="button"
                  onClick={() => {
                    setSizeFormat('300x250');
                    setCustomWidth(300);
                    setCustomHeight(250);
                  }}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                    sizeFormat === '300x250' || (customWidth === 300 && customHeight === 250)
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                      : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="text-xs font-bold">300 × 250 px</div>
                  <div className={`text-[11px] mt-0.5 ${sizeFormat === '300x250' || (customWidth === 300 && customHeight === 250) ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    Sidebar ad size (Rectangle)
                  </div>
                </button>

                {/* Option 3: 16:9 */}
                <button
                  type="button"
                  onClick={() => {
                    setSizeFormat('16:9');
                    setCustomWidth(800);
                    setCustomHeight(450);
                  }}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                    sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                      : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="text-xs font-bold">16:9 Aspect Ratio</div>
                  <div className={`text-[11px] mt-0.5 ${sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450) ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    Same size as inline news image
                  </div>
                </button>
              </div>
            </div>

            {sizeFormat === '16:9' && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs font-semibold flex items-center gap-2">
                <span><strong>16:9 Aspect Ratio Selected:</strong> Ad takes the exact layout space and proportion of an inline editorial news photo.</span>
              </div>
            )}

            {sizeFormat === '300x250' && (
              <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-purple-900 text-xs font-semibold flex items-center gap-2">
                <span><strong>300x250 Medium Rectangle Selected:</strong> Compact box banner rendered centered inside the story body.</span>
              </div>
            )}

            {(sizeFormat === '728x90' || (!sizeFormat && customWidth === 728)) && (
              <div className="p-3 bg-neutral-100 border border-neutral-200 rounded-xl text-neutral-800 text-xs font-semibold flex items-center gap-2">
                <span><strong>728x90 Standard Leaderboard Selected:</strong> Classic horizontal mid-article banner.</span>
              </div>
            )}
          </div>

          {/* Mobile Size Options for In-Article Slot (300x250 Box vs 16:9 Aspect Ratio) */}
          <div className="space-y-3 pt-3 border-t border-neutral-200">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-800">
                Mobile View Banner Dimensions (Choose Size)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Mobile Option 1: 300x250 */}
                <button
                  type="button"
                  onClick={() => setMobileSizeFormat('300x250')}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                    mobileSizeFormat === '300x250'
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                      : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="text-xs font-bold">300 × 250 px</div>
                  <div className={`text-[11px] mt-0.5 ${mobileSizeFormat === '300x250' ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    Standard mobile rectangle box ad
                  </div>
                </button>

                {/* Mobile Option 2: 16:9 Aspect Ratio */}
                <button
                  type="button"
                  onClick={() => setMobileSizeFormat('16:9')}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                    mobileSizeFormat === '16:9'
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                      : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="text-xs font-bold">16:9 Aspect Ratio</div>
                  <div className={`text-[11px] mt-0.5 ${mobileSizeFormat === '16:9' ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    Same size as mobile view inline news image
                  </div>
                </button>
              </div>
            </div>

            {mobileSizeFormat === '16:9' && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs font-semibold flex items-center gap-2">
                <span><strong>Mobile 16:9 Aspect Ratio:</strong> Ad takes the exact layout space and full-width proportions of a mobile inline news image.</span>
              </div>
            )}

            {mobileSizeFormat === '300x250' && (
              <div className="p-3 bg-neutral-100 border border-neutral-200 rounded-xl text-neutral-800 text-xs font-semibold flex items-center gap-2">
                <span><strong>Mobile 300x250 Box:</strong> Standard centered mobile ad banner.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
