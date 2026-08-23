'use client';

import React, { useRef, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import CustomDateTimePicker from '@/components/common/CustomDateTimePicker';
import { SurveyStatus } from '@/lib/surveys/types';

export interface SurveyDetailsStepProps {
  title: string;
  setTitle: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  startTime: string;
  setStartTime: (val: string) => void;
  endTime: string;
  setEndTime: (val: string) => void;
  status: SurveyStatus;
  setStatus: (val: SurveyStatus) => void;
  showStatusDropdown: boolean;
  setShowStatusDropdown: React.Dispatch<React.SetStateAction<boolean>>;
  maxResponses: number | '';
  setMaxResponses: (val: number | '') => void;
  collectEmails: boolean;
  setCollectEmails: (val: boolean) => void;
  step1Errors: Record<string, string>;
  setStep1Errors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  goNext: () => void;
  saving: boolean;
}

const STATUS_OPTIONS: SurveyStatus[] = ['draft', 'active', 'paused', 'closed'];

export default function SurveyDetailsStep({
  title,
  setTitle,
  description,
  setDescription,
  startTime,
  setStartTime,
  endTime,
  setEndTime,
  status,
  setStatus,
  showStatusDropdown,
  setShowStatusDropdown,
  maxResponses,
  setMaxResponses,
  collectEmails,
  setCollectEmails,
  step1Errors,
  setStep1Errors,
  goNext,
  saving,
}: SurveyDetailsStepProps) {
  const statusDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target as Node)) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [setShowStatusDropdown]);

  return (
    <div className="space-y-6">
      {/* Title & Description Card */}
      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
        <div className="h-2.5 w-full bg-neutral-950" />
        <div className="p-6 sm:p-8 space-y-3">
          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Survey Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xl sm:text-2xl font-bold font-serif border-0 border-b-2 border-neutral-200 focus:border-neutral-950 focus:outline-none pb-1.5 bg-transparent transition-colors text-neutral-950 placeholder:text-neutral-400 placeholder:font-normal placeholder:font-sans"
            />
            {step1Errors.title && (
              <p className="text-red-500 text-xs font-medium mt-1">{step1Errors.title}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Description &amp; Instructions
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the purpose of this survey for your readers..."
              className="w-full text-xs border-0 border-b border-neutral-200 focus:border-neutral-950 focus:outline-none py-1 bg-transparent text-neutral-700 leading-normal placeholder:text-neutral-400 resize-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Schedule & Settings Card */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-950 border-b border-neutral-100 pb-3">
          Schedule &amp; Target Controls
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-neutral-800 mb-1.5">
              Start Date &amp; Time <span className="text-red-500">*</span>
            </label>
            <CustomDateTimePicker
              value={startTime}
              onChange={(val) => {
                setStartTime(val);
                if (step1Errors.startTime) {
                  setStep1Errors((prev) => {
                    const next = { ...prev };
                    delete next.startTime;
                    return next;
                  });
                }
              }}
              placeholder="Select start date & time"
              error={step1Errors.startTime}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 mb-1.5">
              End Date &amp; Time <span className="text-red-500">*</span>
            </label>
            <CustomDateTimePicker
              value={endTime}
              onChange={(val) => {
                setEndTime(val);
                if (step1Errors.endTime) {
                  setStep1Errors((prev) => {
                    const next = { ...prev };
                    delete next.endTime;
                    return next;
                  });
                }
              }}
              placeholder="Select end date & time"
              error={step1Errors.endTime}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-neutral-800 mb-1.5">Initial Status</label>
            <div className="relative" ref={statusDropdownRef}>
              <button
                type="button"
                onClick={() => setShowStatusDropdown((v) => !v)}
                className="w-full border border-neutral-300 bg-white px-3.5 py-2.5 rounded-lg flex items-center justify-between text-xs text-left cursor-pointer hover:border-neutral-950 transition-colors"
              >
                <span className="capitalize font-semibold text-neutral-900">{status}</span>
                <span className="text-neutral-400 text-xs">▼</span>
              </button>
              {showStatusDropdown && (
                <div className="absolute top-full mt-1.5 left-0 right-0 bg-white border border-neutral-200 rounded-lg shadow-lg z-20 overflow-hidden">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setStatus(opt);
                        setShowStatusDropdown(false);
                      }}
                      className={`w-full px-3.5 py-2.5 text-left text-xs capitalize hover:bg-neutral-100 cursor-pointer ${
                        status === opt ? 'bg-neutral-100 font-bold text-neutral-950' : 'text-neutral-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 mb-1.5">
              Max Responses
            </label>
            <input
              type="number"
              min={1}
              value={maxResponses}
              onChange={(e) => setMaxResponses(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="Unlimited"
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-xs font-medium focus:outline-none focus:border-neutral-950 bg-white transition-colors"
            />
            <p className="text-[10px] text-neutral-400 mt-1">Leave empty to accept unlimited responses</p>
          </div>
        </div>

        <div className="pt-4 border-t border-neutral-100">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              id="collectEmails"
              checked={collectEmails}
              onChange={(e) => setCollectEmails(e.target.checked)}
              className="w-4 h-4 accent-neutral-950 cursor-pointer rounded"
            />
            <div>
              <span className="text-xs font-semibold text-neutral-900 block">
                Collect respondent email address
              </span>
            </div>
          </label>
        </div>

        <div className="flex justify-end pt-4 border-t border-neutral-100">
          <button
            type="button"
            onClick={goNext}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <span>Next: Questions</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
