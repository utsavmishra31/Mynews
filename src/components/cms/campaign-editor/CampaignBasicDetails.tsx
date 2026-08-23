'use client';

import React from 'react';
import { Building2, Tag, ExternalLink, Image as ImageIcon, Code } from 'lucide-react';

interface CampaignBasicDetailsProps {
  name: string;
  setName: (val: string) => void;
  companyName: string;
  setCompanyName: (val: string) => void;
  type: 'image' | 'code';
  setType: (val: 'image' | 'code') => void;
  linkUrl: string;
  setLinkUrl: (val: string) => void;
}

export default function CampaignBasicDetails({
  name,
  setName,
  companyName,
  setCompanyName,
  type,
  setType,
  linkUrl,
  setLinkUrl,
}: CampaignBasicDetailsProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="border-b border-neutral-100 pb-3">
        <h3 className="text-sm font-bold text-neutral-900">Campaign Basic Details</h3>
        <p className="text-xs text-neutral-500">Provide campaign identification, sponsor, and type.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Campaign Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">
            Campaign Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Tag className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="e.g. Global Tech Summit 2026 Q3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
            />
          </div>
        </div>

        {/* Sponsor / Company Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">
            Company / Brand Sponsor <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="e.g. Microsoft Azure / Stripe"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
            />
          </div>
        </div>
      </div>

      {/* Creative Type Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">Creative Format Type</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType('image')}
              className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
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
              className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                type === 'code'
                  ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                  : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              <Code className="w-4 h-4" />
              <span>Custom HTML / AdSense</span>
            </button>
          </div>
        </div>

        {/* Click Destination URL */}
        {type === 'image' && (
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-neutral-700">Click Destination URL</label>
            <div className="relative">
              <ExternalLink className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
              <input
                type="url"
                placeholder="https://sponsor.example.com/promo"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
