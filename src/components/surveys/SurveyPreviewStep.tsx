'use client';

import React from 'react';
import { SurveyQuestion, SurveyStatus } from '@/lib/surveys/types';

export interface SurveyPreviewStepProps {
  title: string;
  description: string;
  collectEmails: boolean;
  questions: SurveyQuestion[];
  saving: boolean;
  handleSubmit: (publishStatus?: SurveyStatus) => void;
  setStep: (step: number) => void;
}

export default function SurveyPreviewStep({
  title,
  description,
  collectEmails,
  questions,
  saving,
  handleSubmit,
  setStep,
}: SurveyPreviewStepProps) {
  return (
    <div className="space-y-6">
      {/* Top Action Ribbon */}
      <div className="flex items-center justify-between bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
        <div>
          <h3 className="text-base font-bold text-neutral-900 font-serif">Ready to Publish</h3>
          <p className="text-xs text-neutral-500 mt-0.5">Review your survey presentation before publishing.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            disabled={saving}
            className="px-4 py-2 border border-neutral-300 rounded-lg text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('active')}
            disabled={saving}
            className="px-5 py-2 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Publishing…' : 'Publish Survey'}
          </button>
        </div>
      </div>

      {/* Live Preview Form */}
      <div className="space-y-5">
        {/* Title Card */}
        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="h-2.5 w-full bg-neutral-950" />
          <div className="p-6 sm:p-8 space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 leading-tight">
              {title || 'Untitled Survey'}
            </h1>
            {description && (
              <p className="text-sm text-neutral-600 leading-relaxed">{description}</p>
            )}
            <p className="text-xs text-red-500 font-medium pt-1">* Required</p>
          </div>
        </div>

        {/* Email prompt preview if collecting emails */}
        {collectEmails && (
          <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-7 space-y-3 shadow-sm">
            <label className="block text-sm font-semibold text-neutral-900">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="w-full border-b-2 border-neutral-200 py-2 text-sm text-neutral-400 italic">
              name@example.com
            </div>
          </div>
        )}

        {/* Questions Preview */}
        {questions.map((q, idx) => (
          <div
            key={q.questionId}
            className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-7 space-y-4 shadow-sm"
          >
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-neutral-900 leading-snug">
                {idx + 1}. {q.text || 'Untitled Question'}{' '}
                {q.required && <span className="text-red-500">*</span>}
              </h3>
              {q.description && (
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{q.description}</p>
              )}
            </div>

            {/* Single Choice (Radio) */}
            {q.type === 'single_choice' && (
              <div className="space-y-2 pt-2">
                {(q.options || []).map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center gap-3.5 p-2 rounded-lg -mx-2 hover:bg-neutral-50 transition-colors"
                  >
                    <div className="w-5 h-5 rounded-full border-2 border-neutral-300 bg-white" />
                    <span className="text-sm text-neutral-800">{opt.label || 'Option'}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Multiple Choice (Checkboxes) */}
            {q.type === 'multiple_choice' && (
              <div className="space-y-2 pt-2">
                {(q.options || []).map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center gap-3.5 p-2 rounded-lg -mx-2 hover:bg-neutral-50 transition-colors"
                  >
                    <div className="w-5 h-5 rounded-md border-2 border-neutral-300 bg-white" />
                    <span className="text-sm text-neutral-800">{opt.label || 'Option'}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Dropdown */}
            {q.type === 'dropdown' && (
              <div className="pt-2">
                <div className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-sm bg-white text-neutral-400 flex items-center justify-between">
                  <span>Choose an option</span>
                  <span className="text-xs text-neutral-400">▼</span>
                </div>
              </div>
            )}

            {/* Rating Scale */}
            {q.type === 'rating_scale' && (
              <div className="flex items-center gap-3 pt-2 flex-wrap">
                {[1, 2, 3, 4, 5].map((num) => (
                  <div
                    key={num}
                    className="w-11 h-11 rounded-full border-2 border-neutral-200 text-sm font-semibold flex items-center justify-center text-neutral-700 bg-white shadow-2xs"
                  >
                    {num}
                  </div>
                ))}
              </div>
            )}

            {/* Text Inputs */}
            {q.type === 'short_text' && (
              <div className="pt-2">
                <div className="w-full border-b-2 border-neutral-200 py-2 text-sm text-neutral-400 italic">
                  Short answer text…
                </div>
              </div>
            )}

            {q.type === 'paragraph' && (
              <div className="pt-2">
                <div className="w-full border-b-2 border-neutral-200 py-4 text-sm text-neutral-400 italic">
                  Long response text area…
                </div>
              </div>
            )}

            {/* Grid Tables */}
            {(q.type === 'multiple_choice_grid' || q.type === 'checkbox_grid') && (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-xs text-left border-collapse min-w-[360px]">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="py-2.5 px-3 font-normal text-neutral-400 w-1/3"></th>
                      {(q.options || []).map((opt) => (
                        <th key={opt.id} className="py-2.5 px-3 font-semibold text-neutral-800 text-center">
                          {opt.label || 'Column'}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(q.rows || []).map((row, ri) => (
                      <tr key={row.id} className={`border-b border-neutral-100 ${ri % 2 === 0 ? 'bg-neutral-50/50' : 'bg-white'}`}>
                        <td className="py-3 px-3 font-medium text-neutral-900 text-xs">{row.label || 'Row'}</td>
                        {(q.options || []).map((opt) => (
                          <td key={opt.id} className="py-3 px-3 text-center">
                            <div
                              className={`w-4 h-4 mx-auto border border-neutral-300 bg-white ${
                                q.type === 'multiple_choice_grid' ? 'rounded-full' : 'rounded'
                              }`}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer Nav */}
      <div className="flex justify-between pt-3 pb-8">
        <button
          type="button"
          onClick={() => setStep(2)}
          className="px-5 py-2.5 border border-neutral-300 rounded-lg text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          Back to Questions
        </button>
      </div>
    </div>
  );
}
