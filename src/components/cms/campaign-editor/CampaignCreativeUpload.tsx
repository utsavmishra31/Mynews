'use client';

import React from 'react';
import { Upload, X } from 'lucide-react';

interface CampaignCreativeUploadProps {
  type: 'image' | 'code';
  imageUrl: string;
  setImageUrl: (val: string) => void;
  mobileImageUrl: string;
  setMobileImageUrl: (val: string) => void;
  htmlCode: string;
  setHtmlCode: (val: string) => void;
  mobileHtmlCode: string;
  setMobileHtmlCode: (val: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>, onSuccess: (url: string) => void) => void;
}

export default function CampaignCreativeUpload({
  type,
  imageUrl,
  setImageUrl,
  mobileImageUrl,
  setMobileImageUrl,
  htmlCode,
  setHtmlCode,
  mobileHtmlCode,
  setMobileHtmlCode,
  onFileUpload,
}: CampaignCreativeUploadProps) {
  if (type === 'code') {
    return (
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="border-b border-neutral-100 pb-3">
          <h3 className="text-sm font-bold text-neutral-900">Custom HTML / AdSense Code</h3>
          <p className="text-xs text-neutral-500">Paste your Google AdSense, prebid, or script tags below.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-neutral-700">Desktop Ad Code</label>
            <textarea
              rows={6}
              placeholder="<script async src='https://pagead2.googlesyndication.com/...'></script>"
              value={htmlCode}
              onChange={(e) => setHtmlCode(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-neutral-900 text-neutral-100 font-mono text-xs rounded-xl focus:outline-hidden focus:ring-2 focus:ring-neutral-950 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-neutral-700">Mobile Ad Code (Optional)</label>
            <textarea
              rows={6}
              placeholder="<script async src='https://pagead2.googlesyndication.com/...'></script>"
              value={mobileHtmlCode}
              onChange={(e) => setMobileHtmlCode(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-neutral-900 text-neutral-100 font-mono text-xs rounded-xl focus:outline-hidden focus:ring-2 focus:ring-neutral-950 resize-none"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="border-b border-neutral-100 pb-3">
        <h3 className="text-sm font-bold text-neutral-900">Creative Media Assets</h3>
        <p className="text-xs text-neutral-500">Upload or provide high-resolution banner images for Desktop &amp; Mobile.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Desktop Creative */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-neutral-700">Desktop Creative Banner</label>
            {imageUrl && (
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="relative border-2 border-dashed border-neutral-300 rounded-xl p-4 bg-neutral-50 flex flex-col items-center justify-center text-center space-y-2 min-h-36">
            {imageUrl ? (
              <div className="w-full relative group">
                <img
                  src={imageUrl}
                  alt="Desktop Banner Preview"
                  className="w-full h-28 object-contain rounded-lg bg-neutral-900/5"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-6 h-6 text-neutral-400 mx-auto" />
                <span className="text-xs text-neutral-500 block">Drag &amp; drop or browse banner</span>
              </div>
            )}

            <div className="flex gap-2 w-full pt-1">
              <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-neutral-950 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Banner</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onFileUpload(e, (url) => setImageUrl(url))}
                />
              </label>
            </div>
          </div>

          <input
            type="url"
            placeholder="Or enter direct image URL..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-lg text-xs"
          />
        </div>

        {/* Mobile Creative */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-neutral-700">Mobile Creative Banner (Optional)</label>
            {mobileImageUrl && (
              <button
                type="button"
                onClick={() => setMobileImageUrl('')}
                className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="relative border-2 border-dashed border-neutral-300 rounded-xl p-4 bg-neutral-50 flex flex-col items-center justify-center text-center space-y-2 min-h-36">
            {mobileImageUrl ? (
              <div className="w-full relative group">
                <img
                  src={mobileImageUrl}
                  alt="Mobile Banner Preview"
                  className="w-full h-28 object-contain rounded-lg bg-neutral-900/5"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-6 h-6 text-neutral-400 mx-auto" />
                <span className="text-xs text-neutral-500 block">Fallback to Desktop banner if not set</span>
              </div>
            )}

            <div className="flex gap-2 w-full pt-1">
              <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-neutral-950 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Mobile Banner</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onFileUpload(e, (url) => setMobileImageUrl(url))}
                />
              </label>
            </div>
          </div>

          <input
            type="url"
            placeholder="Or enter direct mobile image URL..."
            value={mobileImageUrl}
            onChange={(e) => setMobileImageUrl(e.target.value)}
            className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-lg text-xs"
          />
        </div>
      </div>
    </div>
  );
}
