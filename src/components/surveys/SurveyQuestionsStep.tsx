'use client';

import React from 'react';
import { Plus, Trash2, ShieldAlert, X } from 'lucide-react';
import {
  SurveyQuestion,
  QuestionType,
  QUESTION_TYPE_LABELS,
  ValidationType,
  NumberValidationSubType,
  LengthValidationSubType,
  RegexValidationSubType,
} from '@/lib/surveys/types';

export interface SurveyQuestionsStepProps {
  title: string;
  description: string;
  questions: SurveyQuestion[];
  activeQuestionId: string | null;
  setActiveQuestionId: (id: string | null) => void;
  updateQuestion: (id: string, updates: Partial<SurveyQuestion>) => void;
  removeQuestion: (id: string) => void;
  addQuestion: () => void;
  addOption: (qId: string) => void;
  updateOption: (qId: string, optId: string, label: string) => void;
  removeOption: (qId: string, optId: string) => void;
  addRow: (qId: string) => void;
  updateRow: (qId: string, rowId: string, label: string) => void;
  removeRow: (qId: string, rowId: string) => void;
  setStep: (step: number) => void;
  QUESTION_TYPES: QuestionType[];
  NEEDS_OPTIONS: Set<QuestionType>;
  NEEDS_ROWS: Set<QuestionType>;
}

export default function SurveyQuestionsStep({
  title,
  description,
  questions,
  activeQuestionId,
  setActiveQuestionId,
  updateQuestion,
  removeQuestion,
  addQuestion,
  addOption,
  updateOption,
  removeOption,
  addRow,
  updateRow,
  removeRow,
  setStep,
  QUESTION_TYPES,
  NEEDS_OPTIONS,
  NEEDS_ROWS,
}: SurveyQuestionsStepProps) {
  return (
    <div className="space-y-5">
      {/* Form Title Banner */}
      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
        <div className="h-2.5 w-full bg-neutral-950" />
        <div className="px-6 py-5">
          <h2 className="text-xl font-bold text-neutral-950 font-serif">
            {title || 'Untitled Survey'}
          </h2>
          {description && <p className="text-xs text-neutral-600 mt-1">{description}</p>}
        </div>
      </div>

      {/* Questions List */}
      {questions.map((q, idx) => {
        const isActive = activeQuestionId === q.questionId;
        return (
          <div
            key={q.questionId}
            onClick={() => setActiveQuestionId(q.questionId)}
            className={`bg-white border rounded-xl shadow-sm overflow-hidden transition-all ${
              isActive ? 'border-l-4 border-l-neutral-950 border-neutral-300' : 'border-neutral-200'
            }`}
          >
            <div className="p-6 sm:p-7 space-y-5">
              <div className="flex items-start gap-3">
                <span className="text-xs font-bold font-mono text-neutral-400 mt-2 w-5 shrink-0">
                  Q{idx + 1}.
                </span>
                <div className="flex-1 space-y-3">
                  <input
                    type="text"
                    value={q.text}
                    onChange={(e) => updateQuestion(q.questionId, { text: e.target.value })}
                    placeholder="Question text..."
                    className="w-full text-sm sm:text-base font-semibold border-0 border-b-2 border-neutral-200 focus:border-neutral-950 focus:outline-none pb-1.5 bg-transparent text-neutral-900 transition-colors placeholder:font-normal placeholder:text-neutral-400"
                  />
                  <input
                    type="text"
                    value={q.description || ''}
                    onChange={(e) =>
                      updateQuestion(q.questionId, { description: e.target.value })
                    }
                    placeholder="Description / Helper text (optional)"
                    className="w-full text-xs border-0 border-b border-neutral-200 focus:border-neutral-950 focus:outline-none pb-1 bg-transparent text-neutral-600 transition-colors placeholder:text-neutral-400"
                  />
                </div>

                {/* Question Type Switcher */}
                <div className="shrink-0">
                  <select
                    value={q.type}
                    onChange={(e) =>
                      updateQuestion(q.questionId, { type: e.target.value as QuestionType })
                    }
                    className="px-3 py-2 border border-neutral-300 rounded-lg text-xs bg-white text-neutral-900 font-semibold focus:outline-none focus:border-neutral-950 cursor-pointer hover:border-neutral-950 transition-colors"
                  >
                    {QUESTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {QUESTION_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Options List */}
              {NEEDS_OPTIONS.has(q.type) && (
                <div className="pl-8 space-y-2.5 pt-1">
                  <p className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">
                    {NEEDS_ROWS.has(q.type) ? 'Columns' : 'Options'}
                  </p>
                  {(q.options || []).map((opt, optIdx) => (
                    <div key={opt.id} className="flex items-center gap-2.5">
                      <span className="text-xs text-neutral-400 font-mono w-5 shrink-0">
                        {optIdx + 1}.
                      </span>
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) => updateOption(q.questionId, opt.id, e.target.value)}
                        placeholder={`Option ${optIdx + 1}`}
                        className="flex-1 px-3.5 py-1.5 border border-neutral-200 rounded-lg text-xs focus:outline-none focus:border-neutral-950 bg-white transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => removeOption(q.questionId, opt.id)}
                        disabled={(q.options || []).length <= 1}
                        className="text-neutral-400 hover:text-red-600 disabled:opacity-20 cursor-pointer p-1.5 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addOption(q.questionId)}
                    className="text-xs font-bold text-neutral-950 hover:underline flex items-center gap-1.5 mt-2 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add option</span>
                  </button>
                </div>
              )}

              {/* Rows List for Grids */}
              {NEEDS_ROWS.has(q.type) && (
                <div className="pl-8 space-y-2.5 pt-3 border-t border-neutral-100">
                  <p className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Rows</p>
                  {(q.rows || []).map((row, rowIdx) => (
                    <div key={row.id} className="flex items-center gap-2.5">
                      <span className="text-xs text-neutral-400 font-mono w-5 shrink-0">
                        {rowIdx + 1}.
                      </span>
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) => updateRow(q.questionId, row.id, e.target.value)}
                        placeholder={`Row ${rowIdx + 1}`}
                        className="flex-1 px-3.5 py-1.5 border border-neutral-200 rounded-lg text-xs focus:outline-none focus:border-neutral-950 bg-white transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => removeRow(q.questionId, row.id)}
                        disabled={(q.rows || []).length <= 1}
                        className="text-neutral-400 hover:text-red-600 disabled:opacity-20 cursor-pointer p-1.5 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addRow(q.questionId)}
                    className="text-xs font-bold text-neutral-950 hover:underline flex items-center gap-1.5 mt-2 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add row</span>
                  </button>
                </div>
              )}

              {/* Response Validation Box (For Short Text & Paragraph) */}
              {q.validation && (q.type === 'short_text' || q.type === 'paragraph') && (
                <div className="ml-8 mt-3 p-4 bg-neutral-50/80 border border-neutral-200 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldAlert size={14} className="text-neutral-700" />
                      Response Validation
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuestion(q.questionId, { validation: undefined })}
                      className="text-neutral-400 hover:text-red-600 cursor-pointer p-1"
                      title="Remove validation"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                        Rule Type
                      </label>
                      <select
                        value={q.validation.type}
                        onChange={(e) => {
                          const newType = e.target.value as ValidationType;
                          let defaultSubType: any = undefined;
                          let defaultMsg = '';
                          if (newType === 'email') defaultMsg = 'Please enter a valid email address';
                          else if (newType === 'phone') defaultMsg = 'Please enter a valid phone number';
                          else if (newType === 'number') {
                            defaultSubType = 'is_number';
                            defaultMsg = 'Must be a valid number';
                          } else if (newType === 'length') {
                            defaultSubType = 'min_length';
                            defaultMsg = 'Minimum character count not met';
                          } else if (newType === 'regex') {
                            defaultSubType = 'matches';
                            defaultMsg = 'Must match the required format';
                          }
                          updateQuestion(q.questionId, {
                            validation: {
                              type: newType,
                              subType: defaultSubType,
                              errorMessage: defaultMsg,
                              min: newType === 'length' ? 5 : undefined,
                              regex: newType === 'regex' ? '' : undefined,
                            },
                          });
                        }}
                        className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg text-xs bg-white font-medium focus:outline-none focus:border-neutral-950"
                      >
                        <option value="email">Email format</option>
                        <option value="phone">Phone number format</option>
                        <option value="number">Numeric Constraints</option>
                        <option value="length">Length / Character count</option>
                        <option value="regex">Regular expression</option>
                      </select>
                    </div>

                    {/* Condition / SubType */}
                    {q.validation.type === 'number' && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">Condition</label>
                        <select
                          value={q.validation.subType || 'is_number'}
                          onChange={(e) => {
                            const subType = e.target.value as NumberValidationSubType;
                            updateQuestion(q.questionId, {
                              validation: {
                                ...q.validation!,
                                subType,
                                min: subType === 'greater_than' || subType === 'between' ? (q.validation?.min ?? 0) : undefined,
                                max: subType === 'less_than' || subType === 'between' ? (q.validation?.max ?? 100) : undefined,
                              },
                            });
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded px-2 py-1.5 focus:outline-none focus:border-neutral-950"
                        >
                          <option value="is_number">Is a number (numeric only)</option>
                          <option value="greater_than">Greater than or equal to (Min)</option>
                          <option value="less_than">Less than or equal to (Max)</option>
                          <option value="between">Between (Min &amp; Max)</option>
                        </select>
                      </div>
                    )}

                    {q.validation.type === 'length' && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">Condition</label>
                        <select
                          value={q.validation.subType || 'min_length'}
                          onChange={(e) => {
                            const subType = e.target.value as LengthValidationSubType;
                            updateQuestion(q.questionId, {
                              validation: {
                                ...q.validation!,
                                subType,
                                min: subType === 'min_length' ? (q.validation?.min ?? 5) : undefined,
                                max: subType === 'max_length' ? (q.validation?.max ?? 100) : undefined,
                              },
                            });
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded px-2 py-1.5 focus:outline-none focus:border-neutral-950"
                        >
                          <option value="min_length">Minimum character count</option>
                          <option value="max_length">Maximum character count</option>
                        </select>
                      </div>
                    )}

                    {q.validation.type === 'regex' && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">Condition</label>
                        <select
                          value={q.validation.subType || 'matches'}
                          onChange={(e) => {
                            const subType = e.target.value as RegexValidationSubType;
                            updateQuestion(q.questionId, {
                              validation: {
                                ...q.validation!,
                                subType,
                              },
                            });
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded px-2 py-1.5 focus:outline-none focus:border-neutral-950"
                        >
                          <option value="matches">Matches pattern</option>
                          <option value="contains">Contains</option>
                          <option value="not_contains">Doesn&apos;t contain</option>
                        </select>
                      </div>
                    )}

                    {/* Parameter Values */}
                    {q.validation.type === 'number' && (q.validation.subType === 'greater_than' || q.validation.subType === 'between') && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">Min Number</label>
                        <input
                          type="number"
                          value={q.validation.min ?? ''}
                          onChange={(e) =>
                            updateQuestion(q.questionId, {
                              validation: {
                                ...q.validation!,
                                min: e.target.value === '' ? undefined : Number(e.target.value),
                              },
                            })
                          }
                          placeholder="e.g. 18"
                          className="w-full text-xs bg-white border border-neutral-300 rounded px-2 py-1.5 focus:outline-none focus:border-neutral-950"
                        />
                      </div>
                    )}

                    {q.validation.type === 'number' && (q.validation.subType === 'less_than' || q.validation.subType === 'between') && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">Max Number</label>
                        <input
                          type="number"
                          value={q.validation.max ?? ''}
                          onChange={(e) =>
                            updateQuestion(q.questionId, {
                              validation: {
                                ...q.validation!,
                                max: e.target.value === '' ? undefined : Number(e.target.value),
                              },
                            })
                          }
                          placeholder="e.g. 100"
                          className="w-full text-xs bg-white border border-neutral-300 rounded px-2 py-1.5 focus:outline-none focus:border-neutral-950"
                        />
                      </div>
                    )}

                    {q.validation.type === 'length' && q.validation.subType === 'min_length' && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">Min Characters</label>
                        <input
                          type="number"
                          min="1"
                          value={q.validation.min ?? ''}
                          onChange={(e) =>
                            updateQuestion(q.questionId, {
                              validation: {
                                ...q.validation!,
                                min: e.target.value === '' ? undefined : Number(e.target.value),
                              },
                            })
                          }
                          placeholder="e.g. 10"
                          className="w-full text-xs bg-white border border-neutral-300 rounded px-2 py-1.5 focus:outline-none focus:border-neutral-950"
                        />
                      </div>
                    )}

                    {q.validation.type === 'length' && q.validation.subType === 'max_length' && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">Max Characters</label>
                        <input
                          type="number"
                          min="1"
                          value={q.validation.max ?? ''}
                          onChange={(e) =>
                            updateQuestion(q.questionId, {
                              validation: {
                                ...q.validation!,
                                max: e.target.value === '' ? undefined : Number(e.target.value),
                              },
                            })
                          }
                          placeholder="e.g. 500"
                          className="w-full text-xs bg-white border border-neutral-300 rounded px-2 py-1.5 focus:outline-none focus:border-neutral-950"
                        />
                      </div>
                    )}

                    {q.validation.type === 'regex' && (
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">
                          {q.validation.subType === 'contains'
                            ? 'Text to contain'
                            : q.validation.subType === 'not_contains'
                            ? 'Text not to contain'
                            : 'Regular expression pattern'}
                        </label>
                        <input
                          type="text"
                          value={q.validation.regex ?? ''}
                          onChange={(e) =>
                            updateQuestion(q.questionId, {
                              validation: {
                                ...q.validation!,
                                regex: e.target.value,
                              },
                            })
                          }
                          placeholder={
                            q.validation.subType === 'contains'
                              ? 'e.g. https://'
                              : q.validation.subType === 'not_contains'
                              ? 'e.g. spam'
                              : 'e.g. ^[A-Z]{3}-\\d{4}$'
                          }
                          className="w-full text-xs font-mono bg-white border border-neutral-300 rounded px-2 py-1.5 focus:outline-none focus:border-neutral-950"
                        />
                      </div>
                    )}
                  </div>

                  {/* Custom Error Message */}
                  <div className="pt-1">
                    <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-1">Custom error text</label>
                    <input
                      type="text"
                      value={q.validation.errorMessage ?? ''}
                      onChange={(e) =>
                        updateQuestion(q.questionId, {
                          validation: {
                            ...q.validation!,
                            errorMessage: e.target.value,
                          },
                        })
                      }
                      placeholder="Custom error message (e.g. Enter a valid email address)"
                      className="w-full text-xs bg-white border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-neutral-950 placeholder:text-neutral-400"
                    />
                  </div>
                </div>
              )}

              {/* Question Card Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-neutral-100 text-xs">
                <div>
                  {(q.type === 'short_text' || q.type === 'paragraph') && (
                    <button
                      type="button"
                      onClick={() => {
                        if (q.validation) {
                          updateQuestion(q.questionId, { validation: undefined });
                        } else {
                          updateQuestion(q.questionId, {
                            validation: {
                              type: 'email',
                              errorMessage: 'Please enter a valid email address',
                            },
                          });
                        }
                      }}
                      className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded transition-colors cursor-pointer ${
                        q.validation
                          ? 'bg-neutral-950 text-white'
                          : 'text-neutral-600 hover:bg-neutral-100 border border-neutral-200'
                      }`}
                    >
                      <ShieldAlert size={13} />
                      <span>{q.validation ? 'Validation Active' : 'Response validation'}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) => updateQuestion(q.questionId, { required: e.target.checked })}
                      className="w-3.5 h-3.5 accent-neutral-950 rounded cursor-pointer"
                    />
                    <span className="font-semibold text-neutral-700">Required</span>
                  </label>

                  <div className="w-px h-4 bg-neutral-200" />

                  <button
                    type="button"
                    onClick={() => removeQuestion(q.questionId)}
                    disabled={questions.length <= 1}
                    className="text-neutral-400 hover:text-red-600 disabled:opacity-20 cursor-pointer p-1"
                    title="Delete question"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Add Question Button */}
      <button
        type="button"
        onClick={addQuestion}
        className="w-full py-3.5 bg-white border border-neutral-200 rounded text-xs font-bold text-neutral-900 hover:shadow-sm transition-shadow flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Plus size={16} />
        <span>Add Question</span>
      </button>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => setStep(1)}
          className="px-4 py-2 border border-neutral-300 rounded text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep(3)}
          className="px-5 py-2 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded transition-colors cursor-pointer"
        >
          Next: Preview
        </button>
      </div>
    </div>
  );
}
