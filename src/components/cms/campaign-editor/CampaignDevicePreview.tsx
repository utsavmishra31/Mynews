'use client';

import React from 'react';
import { Monitor, Smartphone, Maximize2, ExternalLink } from 'lucide-react';

interface CampaignDevicePreviewProps {
  type: 'image' | 'code';
  imageUrl: string;
  mobileImageUrl: string;
  linkUrl: string;
  htmlCode: string;
  mobileHtmlCode: string;
  sizeFormat: string;
  mobileSizeFormat: string;
  previewTab: 'desktop' | 'mobile';
  setPreviewTab: (val: 'desktop' | 'mobile') => void;
  onOpenModal: () => void;
}

export default function CampaignDevicePreview({
  type,
  imageUrl,
  mobileImageUrl,
  linkUrl,
  htmlCode,
  mobileHtmlCode,
  sizeFormat,
  mobileSizeFormat,
  previewTab,
  setPreviewTab,
  onOpenModal,
}: CampaignDevicePreviewProps) {
  const activeImageUrl = previewTab === 'mobile' && mobileImageUrl ? mobileImageUrl : imageUrl;
  const activeHtmlCode = previewTab === 'mobile' && mobileHtmlCode ? mobileHtmlCode : htmlCode;

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-neutral-900">Live Device Simulation &amp; Preview</h3>
          <p className="text-xs text-neutral-500">Preview creative responsive rendering across devices.</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Tabs */}
          <div className="flex bg-neutral-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setPreviewTab('desktop')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                previewTab === 'desktop' ? 'bg-white text-neutral-950 shadow-xs' : 'text-neutral-600'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('mobile')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                previewTab === 'mobile' ? 'bg-white text-neutral-950 shadow-xs' : 'text-neutral-600'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenModal}
            className="p-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg cursor-pointer transition-colors"
            title="Expand Full Preview"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Frame Preview Container */}
      <div className="bg-neutral-900/5 rounded-2xl p-6 flex items-center justify-center min-h-64 border border-neutral-200/60 overflow-hidden">
        {previewTab === 'desktop' ? (
          /* Desktop Browser Window Frame */
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg border border-neutral-200 overflow-hidden">
            <div className="bg-neutral-100 px-3 py-2 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="text-[10px] font-mono text-neutral-400">mynews.com (Desktop)</div>
              <div className="w-8" />
            </div>

            <div className="p-4 flex flex-col items-center justify-center">
              {type === 'image' && activeImageUrl ? (
                <div className="relative group max-w-full">
                  <img
                    src={activeImageUrl}
                    alt="Preview"
                    className="max-h-48 object-contain rounded-lg mx-auto"
                  />
                  {linkUrl && (
                    <div className="text-[10px] text-neutral-400 text-center mt-1 flex items-center justify-center gap-1">
                      <ExternalLink className="w-3 h-3" />
                      <span>{linkUrl}</span>
                    </div>
                  )}
                </div>
              ) : type === 'code' && activeHtmlCode ? (
                <div
                  className="w-full flex justify-center overflow-auto"
                  dangerouslySetInnerHTML={{ __html: activeHtmlCode }}
                />
              ) : (
                <div className="text-xs text-neutral-400 py-8">Upload creative to view preview</div>
              )}
            </div>
          </div>
        ) : (
          /* Mobile Phone Frame */
          <div className="w-64 bg-white rounded-3xl shadow-xl border-4 border-neutral-800 overflow-hidden">
            <div className="bg-neutral-800 text-white text-[9px] px-3 py-1 flex justify-between items-center">
              <span>9:41</span>
              <div className="w-12 h-2.5 bg-neutral-900 rounded-full" />
              <span>5G</span>
            </div>
            <div className="p-3 flex flex-col items-center justify-center min-h-56 bg-neutral-50">
              {type === 'image' && activeImageUrl ? (
                <div className="w-full">
                  <img
                    src={activeImageUrl}
                    alt="Mobile Preview"
                    className="w-full object-contain rounded-md"
                  />
                </div>
              ) : type === 'code' && activeHtmlCode ? (
                <div
                  className="w-full flex justify-center overflow-auto scale-90 origin-top"
                  dangerouslySetInnerHTML={{ __html: activeHtmlCode }}
                />
              ) : (
                <div className="text-[11px] text-neutral-400 text-center py-6">
                  Mobile preview banner
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
