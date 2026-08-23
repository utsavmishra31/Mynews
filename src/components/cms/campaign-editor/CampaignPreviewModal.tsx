'use client';

import React from 'react';
import { X, Monitor, Smartphone, ExternalLink } from 'lucide-react';

export interface CampaignPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  companyName: string;
  slot: 'sidebar' | 'in_article' | 'leaderboard';
  customWidth: number;
  customHeight: number;
  sizeFormat: string;
  mobileSizeFormat: string;
  previewTab: 'desktop' | 'mobile';
  setPreviewTab: (tab: 'desktop' | 'mobile') => void;
  type: 'image' | 'code';
  imageUrl: string;
  mobileImageUrl: string;
  linkUrl: string;
  htmlCode: string;
  mobileHtmlCode: string;
}

export default function CampaignPreviewModal({
  isOpen,
  onClose,
  name,
  companyName,
  slot,
  customWidth,
  customHeight,
  sizeFormat,
  mobileSizeFormat,
  previewTab,
  setPreviewTab,
  type,
  imageUrl,
  mobileImageUrl,
  linkUrl,
  htmlCode,
  mobileHtmlCode,
}: CampaignPreviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-neutral-200 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div>
            <h3 className="font-bold text-base text-neutral-950 font-serif">
              Ad Creative Real-Size Preview
            </h3>
            <span className="text-xs text-neutral-500">
              {name || 'Untitled Campaign'} • {companyName || 'Sponsor'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Tabs (Desktop vs Mobile) */}
        <div className="flex items-center gap-2 border-b border-neutral-200 pb-2">
          <button
            type="button"
            onClick={() => setPreviewTab('desktop')}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              previewTab === 'desktop'
                ? 'bg-neutral-950 text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>Desktop View ({slot === 'sidebar' ? '300x250' : `${customWidth || 728}x${customHeight || 90}`})</span>
          </button>

          <button
            type="button"
            onClick={() => setPreviewTab('mobile')}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              previewTab === 'mobile'
                ? 'bg-neutral-950 text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Mobile View (300x250)</span>
          </button>
        </div>

        {/* Rendered Preview Box */}
        <div className="p-6 bg-neutral-100 border border-neutral-200 rounded-2xl flex flex-col items-center justify-center min-h-[300px]">
          {previewTab === 'desktop' ? (
            <div className="space-y-2 w-full max-w-[980px] text-center">
              <div className="text-[10px] uppercase font-bold text-neutral-400">
                Advertisement
              </div>

              {type === 'image' ? (
                imageUrl ? (
                  <div className={`border border-neutral-300 overflow-hidden bg-white inline-block shadow-sm ${
                    (sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)) ? 'aspect-16/9 w-[800px] max-w-full' : ''
                  }`}>
                    <a
                      href={linkUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block group relative w-full h-full"
                    >
                      <img
                        src={imageUrl}
                        alt={name}
                        style={{
                          width: (sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)) ? '100%' : `${slot === 'sidebar' ? 300 : (customWidth || 728)}px`,
                          maxHeight: (sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)) ? '450px' : `${slot === 'sidebar' ? 250 : (customHeight || 90)}px`,
                          maxWidth: '100%',
                        }}
                        className={(sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)) ? 'w-full h-full object-cover' : 'object-contain'}
                      />
                      <div className="absolute top-1 right-1 p-1 bg-neutral-900/70 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    </a>
                  </div>
                ) : (
                  <div className="p-8 text-neutral-400 text-xs font-sans">
                    No Desktop Banner image uploaded yet.
                  </div>
                )
              ) : htmlCode ? (
                <div
                  className="border border-neutral-300 bg-white p-4 overflow-hidden shadow-sm inline-block min-w-[300px]"
                  dangerouslySetInnerHTML={{ __html: htmlCode }}
                />
              ) : (
                <div className="p-8 text-neutral-400 text-xs font-sans">
                  No Desktop HTML code entered yet.
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2 max-w-[340px] w-full text-center">
              <div className="text-[10px] uppercase font-bold text-neutral-400">
                Advertisement
              </div>

              {type === 'image' ? (
                (mobileImageUrl || imageUrl) ? (
                  <div className={`border border-neutral-300 overflow-hidden bg-white inline-block shadow-sm ${
                    (slot === 'in_article' && mobileSizeFormat === '16:9') ? 'aspect-16/9 w-full max-w-[340px]' : ''
                  }`}>
                    <a
                      href={linkUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block group relative w-full h-full"
                    >
                      <img
                        src={mobileImageUrl || imageUrl}
                        alt={name}
                        className={`w-full ${(slot === 'in_article' && mobileSizeFormat === '16:9') ? 'h-full object-cover' : 'w-[300px] h-[250px] object-cover'}`}
                      />
                      <div className="absolute top-1 right-1 p-1 bg-neutral-900/70 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    </a>
                  </div>
                ) : (
                  <div className="p-8 text-neutral-400 text-xs font-sans">
                    No Mobile Banner image uploaded yet.
                  </div>
                )
              ) : (mobileHtmlCode || htmlCode) ? (
                <div
                  className="border border-neutral-300 bg-white p-4 rounded overflow-hidden shadow-sm inline-block w-[300px]"
                  dangerouslySetInnerHTML={{ __html: mobileHtmlCode || htmlCode }}
                />
              ) : (
                <div className="p-8 text-neutral-400 text-xs font-sans">
                  No Mobile HTML code entered yet.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-between pt-2">
          {linkUrl && (
            <a
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-neutral-700 hover:text-neutral-950 underline inline-flex items-center gap-1"
            >
              <span>Test Destination Link</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}
