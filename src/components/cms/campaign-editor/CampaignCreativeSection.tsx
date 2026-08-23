'use client';

import React from 'react';
import {
  Upload,
  X,
  Code,
  Image as ImageIcon,
  Smartphone,
  Monitor,
  Eye,
  RefreshCw,
  Maximize2,
} from 'lucide-react';

export interface CampaignCreativeSectionProps {
  type: 'image' | 'code';
  setType: (t: 'image' | 'code') => void;
  slot: 'sidebar' | 'in_article' | 'leaderboard';
  autoDimensionFromImage: boolean;
  customWidth: number;
  customHeight: number;
  mobileSizeFormat: string;
  imageUrl: string;
  setImageUrl: (url: string) => void;
  mobileImageUrl: string;
  setMobileImageUrl: (url: string) => void;
  htmlCode: string;
  setHtmlCode: (code: string) => void;
  mobileHtmlCode: string;
  setMobileHtmlCode: (code: string) => void;
  handleDesktopFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleMobileFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenPreview: (tab?: 'desktop' | 'mobile') => void;
}

export default function CampaignCreativeSection({
  type,
  setType,
  slot,
  autoDimensionFromImage,
  customWidth,
  customHeight,
  mobileSizeFormat,
  imageUrl,
  setImageUrl,
  mobileImageUrl,
  setMobileImageUrl,
  htmlCode,
  setHtmlCode,
  mobileHtmlCode,
  setMobileHtmlCode,
  handleDesktopFileUpload,
  handleMobileFileUpload,
  onOpenPreview,
}: CampaignCreativeSectionProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
        <h2 className="text-sm font-bold text-neutral-950 font-serif">4. Ad Creative &amp; Media Assets</h2>
        <button
          type="button"
          onClick={() => onOpenPreview('desktop')}
          className="inline-flex items-center gap-1 text-xs font-bold text-neutral-700 hover:text-neutral-950 underline cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Real Size Preview</span>
        </button>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-bold text-neutral-700">Creative Format Type</label>
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => setType('image')}
            className={`py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              type === 'image'
                ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Image Banner</span>
          </button>

          <button
            type="button"
            onClick={() => setType('code')}
            className={`py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              type === 'code'
                ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>HTML Embed</span>
          </button>
        </div>
      </div>

      {/* Image Creatives (Desktop & Mobile upload placeholders) */}
      {type === 'image' && (
        <div className="space-y-5 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            {/* Desktop Upload Box & Premium Preview */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
                <div className="flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-neutral-500" />
                  <span>
                    Desktop View Banner (
                    {autoDimensionFromImage && slot === 'leaderboard'
                      ? 'Auto Dimension / Any Size'
                      : slot === 'sidebar'
                      ? '300x250'
                      : `${customWidth || 728}x${customHeight || 90}`}
                    )
                  </span>
                </div>
                {imageUrl && (
                  <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                    Uploaded
                  </span>
                )}
              </div>

              {imageUrl ? (
                <div className="relative border border-neutral-300 overflow-hidden bg-neutral-100 aspect-16/9 flex items-center justify-center group shadow-xs">
                  <img
                    src={imageUrl}
                    alt="Desktop Banner Preview"
                    className="w-full h-full object-contain"
                  />
                  {/* Interactive Action Toolbar directly inside the box */}
                  <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenPreview('desktop')}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <label className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Change</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleDesktopFileUpload}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shadow-sm transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <label className="border-2 border-dashed border-neutral-300 hover:border-neutral-400 bg-neutral-50 hover:bg-neutral-100 aspect-16/9 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-colors">
                  <Upload className="w-6 h-6 text-neutral-400 mb-1" />
                  <span className="text-xs font-semibold text-neutral-700">
                    Upload Desktop Banner (
                    {autoDimensionFromImage && slot === 'leaderboard'
                      ? 'Auto Dimension / Any Size'
                      : slot === 'sidebar'
                      ? '300x250'
                      : `${customWidth || 728}x${customHeight || 90}`}
                    )
                  </span>
                  <span className="text-[10px] text-neutral-400 mt-0.5">PNG, JPG, WebP</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleDesktopFileUpload}
                  />
                </label>
              )}
            </div>

            {/* Mobile Upload Box & Premium Preview */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
                <div className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-neutral-500" />
                  <span>
                    Mobile View Banner (
                    {slot === 'in_article' && mobileSizeFormat === '16:9' ? '16:9 Aspect Ratio / 640x360' : '300x250'}
                    )
                  </span>
                </div>
                {mobileImageUrl && (
                  <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                    Uploaded
                  </span>
                )}
              </div>

              {mobileImageUrl ? (
                <div className="relative border border-neutral-300 overflow-hidden bg-neutral-100 aspect-16/9 flex items-center justify-center group shadow-xs">
                  <img
                    src={mobileImageUrl}
                    alt="Mobile Banner Preview"
                    className="w-full h-full object-contain"
                  />
                  {/* Interactive Action Toolbar directly inside the box */}
                  <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenPreview('mobile')}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <label className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Change</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleMobileFileUpload}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setMobileImageUrl('')}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shadow-sm transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <label className="border-2 border-dashed border-neutral-300 hover:border-neutral-400 bg-neutral-50 hover:bg-neutral-100 aspect-16/9 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-colors">
                  <Upload className="w-6 h-6 text-neutral-400 mb-1" />
                  <span className="text-xs font-semibold text-neutral-700">
                    Upload Mobile Banner ({slot === 'in_article' && mobileSizeFormat === '16:9' ? '16:9 Aspect Ratio / e.g. 640x360' : '300x250 Box'})
                  </span>
                  <span className="text-[10px] text-neutral-400 mt-0.5">PNG, JPG, WebP</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleMobileFileUpload}
                  />
                </label>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Code Creatives (Two HTML Embeds: Desktop & Mobile) */}
      {type === 'code' && (
        <div className="space-y-5 pt-2">
          {/* Desktop Embed */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
              <div className="flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-neutral-500" />
                <span>Desktop HTML / AdSense Embed Code</span>
              </div>
              {htmlCode && (
                <button
                  type="button"
                  onClick={() => onOpenPreview('desktop')}
                  className="text-[11px] font-bold text-neutral-900 underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3 h-3" /> Preview Code
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={htmlCode}
              onChange={(e) => setHtmlCode(e.target.value)}
              className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950 resize-none"
            />
          </div>

          {/* Mobile Embed */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
              <div className="flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-neutral-500" />
                <span>Mobile HTML / AdSense Embed Code</span>
              </div>
              {mobileHtmlCode && (
                <button
                  type="button"
                  onClick={() => onOpenPreview('mobile')}
                  className="text-[11px] font-bold text-neutral-900 underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3 h-3" /> Preview Code
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={mobileHtmlCode}
              onChange={(e) => setMobileHtmlCode(e.target.value)}
              className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950 resize-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
