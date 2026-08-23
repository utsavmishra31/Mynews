'use client';

import React from 'react';
import { RefreshCw } from 'lucide-react';

interface CampaignSchedulePickerProps {
  startInput: string;
  setStartInput: (val: string) => void;
  endInput: string;
  setEndInput: (val: string) => void;
  onSetQuickRange: (days: number) => void;
}

export default function CampaignSchedulePicker({
  startInput,
  setStartInput,
  endInput,
  setEndInput,
  onSetQuickRange,
}: CampaignSchedulePickerProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-neutral-900">Flight Dates &amp; Scheduling</h3>
          <p className="text-xs text-neutral-500">
            Select start and end dates. Stored in standard UTC format.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSetQuickRange(30)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Next 30 Days</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">Start Date &amp; Time</label>
          <input
            type="datetime-local"
            value={startInput}
            onChange={(e) => setStartInput(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">End Date &amp; Time</label>
          <input
            type="datetime-local"
            value={endInput}
            onChange={(e) => setEndInput(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {[7, 14, 30, 60, 90].map((days) => (
          <button
            key={days}
            type="button"
            onClick={() => onSetQuickRange(days)}
            className="px-3 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg text-xs font-medium cursor-pointer transition-colors"
          >
            +{days} Days
          </button>
        ))}
      </div>
    </div>
  );
}
