'use client';

import React from 'react';
import { RefreshCw } from 'lucide-react';

import CustomDateTimePicker from '@/components/common/CustomDateTimePicker';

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
          <CustomDateTimePicker
            value={startInput}
            onChange={setStartInput}
            placeholder="Select flight start date & time"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-neutral-700">End Date &amp; Time</label>
          <CustomDateTimePicker
            value={endInput}
            onChange={setEndInput}
            placeholder="Select flight end date & time"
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
