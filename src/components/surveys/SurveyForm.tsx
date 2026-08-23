'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Plus,
  Trash2,
  Send,
  X,
  Copy,
  Check,
  Eye,
  Upload,
  ShieldAlert,
} from 'lucide-react';
import CustomDateTimePicker from '@/components/common/CustomDateTimePicker';
import {
  SurveyRecord,
  SurveyQuestion,
  QuestionType,
  SurveyStatus,
  QUESTION_TYPE_LABELS,
  ValidationType,
  NumberValidationSubType,
  LengthValidationSubType,
  RegexValidationSubType,
} from '@/lib/surveys/types';
import * as XLSX from 'xlsx';

const ACCENT = '#000000';

const genId = () => Math.random().toString(36).substring(2, 10);

const QUESTION_TYPES: QuestionType[] = [
  'single_choice',
  'multiple_choice',
  'dropdown',
  'multiple_choice_grid',
  'checkbox_grid',
  'rating_scale',
  'short_text',
  'paragraph',
];

const NEEDS_OPTIONS = new Set<QuestionType>([
  'single_choice',
  'multiple_choice',
  'dropdown',
  'multiple_choice_grid',
  'checkbox_grid',
]);

const NEEDS_ROWS = new Set<QuestionType>(['multiple_choice_grid', 'checkbox_grid']);

function createEmptyQuestion(order: number): SurveyQuestion {
  return {
    questionId: `q_${genId()}`,
    order,
    type: 'single_choice',
    text: '',
    description: '',
    required: false,
    options: [
      { id: genId(), label: '' },
      { id: genId(), label: '' },
    ],
  };
}

function toLocalDateTimeString(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

interface SurveyFormProps {
  survey?: SurveyRecord | null;
  onSave: (survey: Partial<SurveyRecord>, inviteEmails: string[]) => void;
  onCancel: () => void;
  saving?: boolean;
}

export default function SurveyForm({ survey, onSave, onCancel, saving = false }: SurveyFormProps) {
  const isEdit = !!survey;
  const [step, setStep] = useState(1);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);

  // Step 1 Details
  const now = new Date();
  const defaultStart = toLocalDateTimeString(now);
  const defaultEnd = toLocalDateTimeString(new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000));

  const [title, setTitle] = useState(survey?.title ?? '');
  const [description, setDescription] = useState(survey?.description ?? '');
  const [startTime, setStartTime] = useState(
    survey?.startTime ? toLocalDateTimeString(new Date(survey.startTime)) : defaultStart
  );
  const [endTime, setEndTime] = useState(
    survey?.endTime ? toLocalDateTimeString(new Date(survey.endTime)) : defaultEnd
  );
  const [status, setStatus] = useState<SurveyStatus>(survey?.status ?? 'draft');
  const [maxResponses, setMaxResponses] = useState<number | ''>(survey?.maxResponses ?? '');
  const [collectEmails, setCollectEmails] = useState<boolean>(survey?.collectEmails ?? false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  // Step 2 Questions
  const [questions, setQuestions] = useState<SurveyQuestion[]>(
    survey?.questions?.length ? survey.questions : [createEmptyQuestion(1)]
  );
  const [historicalQuestions, setHistoricalQuestions] = useState<SurveyQuestion[]>(
    survey?.historicalQuestions ?? []
  );

  // Invites
  const [inviteEmails, setInviteEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');
  const [emailInputError, setEmailInputError] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Validation
  const [step1Errors, setStep1Errors] = useState<Record<string, string>>({});

  const statusDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target as Node)) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!title.trim()) errors.title = 'Survey title is required';
    if (!startTime) errors.startTime = 'Start date is required';
    if (!endTime) errors.endTime = 'End date is required';
    if (startTime && endTime && new Date(startTime) >= new Date(endTime)) {
      errors.endTime = 'End date must be after start date';
    }
    if (maxResponses !== '') {
      const normalized = Number(maxResponses);
      if (!Number.isInteger(normalized) || normalized < 1) {
        errors.maxResponses = 'Max Responses must be a positive whole number';
      }
    }
    setStep1Errors(errors);
    return Object.keys(errors).length === 0;
  };

  const goNext = () => {
    if (step === 1 && !validateStep1()) return;
    setStep((s) => s + 1);
  };

  const STATUS_OPTIONS: SurveyStatus[] = ['draft', 'active', 'paused', 'closed'];

  // Question handlers
  const addQuestion = () => {
    const newQ = createEmptyQuestion(questions.length + 1);
    setQuestions((prev) => [...prev, newQ]);
    setActiveQuestionId(newQ.questionId);
  };

  const updateQuestion = (id: string, updates: Partial<SurveyQuestion>) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.questionId !== id) return q;
        const updated = { ...q, ...updates };
        if (updates.type && !NEEDS_OPTIONS.has(updates.type)) {
          updated.options = undefined;
          updated.rows = undefined;
        }
        if (updates.type && NEEDS_OPTIONS.has(updates.type) && !q.options?.length) {
          updated.options = [
            { id: genId(), label: '' },
            { id: genId(), label: '' },
          ];
        }
        if (
          (updates.type === 'multiple_choice_grid' || updates.type === 'checkbox_grid') &&
          !q.rows?.length
        ) {
          updated.rows = [
            { id: genId(), label: '' },
            { id: genId(), label: '' },
          ];
        }
        return updated;
      })
    );
  };

  const removeQuestion = (id: string) => {
    const target = questions.find((q) => q.questionId === id);
    if (target) {
      setHistoricalQuestions((prev) => {
        const exists = prev.some((hq) => hq.questionId === target.questionId);
        return exists ? prev : [...prev, target];
      });
    }
    setQuestions((prev) => {
      const filtered = prev.filter((q) => q.questionId !== id);
      if (activeQuestionId === id) setActiveQuestionId(filtered[0]?.questionId ?? null);
      return filtered.map((q, i) => ({ ...q, order: i + 1 }));
    });
  };

  const addOption = (qId: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.questionId === qId
          ? { ...q, options: [...(q.options ?? []), { id: genId(), label: '' }] }
          : q
      )
    );
  };

  const updateOption = (qId: string, optId: string, label: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.questionId === qId
          ? { ...q, options: q.options?.map((o) => (o.id === optId ? { ...o, label } : o)) }
          : q
      )
    );
  };

  const removeOption = (qId: string, optId: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.questionId !== qId) return q;
        const targetOpt = q.options?.find((o) => o.id === optId);
        const nextHistorical = targetOpt
          ? [...(q.historicalOptions ?? []).filter((ho) => ho.id !== optId), targetOpt]
          : q.historicalOptions;
        return {
          ...q,
          options: q.options?.filter((o) => o.id !== optId),
          historicalOptions: nextHistorical,
        };
      })
    );
  };

  const addRow = (qId: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.questionId === qId
          ? { ...q, rows: [...(q.rows ?? []), { id: genId(), label: '' }] }
          : q
      )
    );
  };

  const updateRow = (qId: string, rowId: string, label: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.questionId === qId
          ? { ...q, rows: q.rows?.map((r) => (r.id === rowId ? { ...r, label } : r)) }
          : q
      )
    );
  };

  const removeRow = (qId: string, rowId: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.questionId !== qId) return q;
        const targetRow = q.rows?.find((r) => r.id === rowId);
        const nextHistorical = targetRow
          ? [...(q.historicalRows ?? []).filter((hr) => hr.id !== rowId), targetRow]
          : q.historicalRows;
        return {
          ...q,
          rows: q.rows?.filter((r) => r.id !== rowId),
          historicalRows: nextHistorical,
        };
      })
    );
  };

  const validateQuestionsForPublish = (): boolean => {
    if (questions.length === 0) {
      alert('Add at least one question before publishing');
      setStep(2);
      return false;
    }

    for (const q of questions) {
      if (!q.text.trim()) {
        alert('Question text cannot be blank');
        setStep(2);
        setActiveQuestionId(q.questionId);
        return false;
      }
      if (NEEDS_OPTIONS.has(q.type)) {
        const filledOptions = (q.options ?? []).filter((opt) => opt.label.trim().length > 0);
        if (q.type === 'multiple_choice_grid' || q.type === 'checkbox_grid') {
          const filledRows = (q.rows ?? []).filter((r) => r.label.trim().length > 0);
          if (filledRows.length < 1 || filledOptions.length < 1) {
            alert('Multiple choice grid needs at least 1 row and 1 column');
            setStep(2);
            setActiveQuestionId(q.questionId);
            return false;
          }
        } else if (filledOptions.length < 2) {
          alert('Choice questions need at least 2 filled options');
          setStep(2);
          setActiveQuestionId(q.questionId);
          return false;
        }
      }
    }
    return true;
  };

  const handleSubmit = (publishStatus?: SurveyStatus) => {
    if (
      (publishStatus === 'active' || publishStatus === 'paused') &&
      !validateQuestionsForPublish()
    ) {
      return;
    }

    const activeQuestionIds = new Set(questions.map((q) => q.questionId));
    const histMap = new Map<string, SurveyQuestion>();
    [...(survey?.historicalQuestions ?? []), ...historicalQuestions, ...(survey?.questions ?? [])].forEach(
      (q) => {
        if (q && q.questionId && !activeQuestionIds.has(q.questionId) && !histMap.has(q.questionId)) {
          histMap.set(q.questionId, q);
        }
      }
    );

    const finalSurvey: Partial<SurveyRecord> = {
      surveyId: survey?.surveyId ?? `survey_${genId()}`,
      title: title.trim(),
      description: description.trim(),
      status: publishStatus ?? status,
      targetType: 'global',
      targetValues: [],
      startTime: startTime ? new Date(startTime).toISOString() : '',
      endTime: endTime ? new Date(endTime).toISOString() : '',
      maxResponses: maxResponses === '' ? null : Number(maxResponses),
      collectEmails,
      questions: questions.map((q, i) => ({ ...q, order: i + 1 })),
      historicalQuestions: Array.from(histMap.values()),
    };

    onSave(finalSurvey, publishStatus === 'active' ? inviteEmails : []);
  };

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const addInviteEmail = () => {
    const trimmed = emailInput.trim().toLowerCase();
    if (!trimmed) return;
    if (!EMAIL_RE.test(trimmed)) {
      setEmailInputError('Please enter a valid email address');
      return;
    }
    if (inviteEmails.includes(trimmed)) {
      setEmailInputError('This email has already been added');
      return;
    }
    setInviteEmails((prev) => [...prev, trimmed]);
    setEmailInput('');
    setEmailInputError('');
  };

  const parseExcelFile = async (file: File) => {
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
      const found: string[] = [];
      for (const sheet of workbook.SheetNames) {
        const rows = XLSX.utils.sheet_to_json<any[]>(workbook.Sheets[sheet], { header: 1 });
        for (const row of rows) {
          for (const cell of row) {
            const val = String(cell ?? '').trim().toLowerCase();
            if (EMAIL_RE.test(val)) found.push(val);
          }
        }
      }
      if (found.length === 0) {
        alert('No email addresses found in file');
        return;
      }
      setInviteEmails((prev) => [...new Set([...prev, ...found])]);
    } catch {
      alert('Could not read the file');
    }
  };

  const STEPS = ['Details', 'Questions', 'Preview'];

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-neutral-50 font-sans">
      {/* Top Navigation Bar with Back & Share aligned horizontally */}
      <div className="flex items-center justify-between px-4 sm:px-6 pt-4 pb-1">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold hover:bg-neutral-100 transition-colors cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {step === 3 && (
          <button
            type="button"
            onClick={() => setShowInviteModal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold hover:bg-neutral-100 transition-colors cursor-pointer shadow-2xs"
          >
            <Send className="w-4 h-4 text-neutral-800" />
            <span>Share &amp; Invite</span>
            {inviteEmails.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-neutral-950 text-white text-[10px] flex items-center justify-center font-mono ml-0.5">
                {inviteEmails.length}
              </span>
            )}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-4">
          {/* Step Progress Bar */}
          <div className="flex items-center justify-center gap-2 mb-4">
            {STEPS.map((label, i) => {
              const stepNum = i + 1;
              const isActive = stepNum === step;
              const isDone = stepNum < step;
              return (
                <React.Fragment key={label}>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors"
                      style={{
                        backgroundColor: isActive || isDone ? ACCENT : '#D1D5DB',
                        color: 'white',
                      }}
                    >
                      {isDone ? '✓' : stepNum}
                    </div>
                    <span
                      className="text-xs font-bold hidden sm:block uppercase tracking-wider"
                      style={{ color: isActive ? ACCENT : '#6B7280' }}
                    >
                      {label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`h-0.5 w-10 sm:w-16 transition-colors ${
                        isDone ? 'bg-neutral-950' : 'bg-neutral-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* STEP 1: DETAILS */}
          {step === 1 && (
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
          )}

          {/* STEP 2: QUESTIONS BUILDER */}
          {step === 2 && (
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
                                <option value="length font-medium">Length / Character count</option>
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
          )}

          {/* STEP 3: PREVIEW & PUBLISH */}
          {step === 3 && (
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
          )}
        </div>
      </div>

      {/* Invite Modal (Triggered from Share in step 3) */}
      {showInviteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs"
          onClick={() => setShowInviteModal(false)}
        >
          <div
            className="bg-white border border-neutral-200 rounded-2xl shadow-2xl w-full max-w-lg p-6 sm:p-8 space-y-5 font-sans"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-neutral-100 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-xl font-bold font-serif text-neutral-950">Email Invitations</h3>
                <p className="text-xs font-semibold text-neutral-500 max-w-sm truncate">{title || 'Survey Invitations'}</p>
              </div>
              <button
                onClick={() => setShowInviteModal(false)}
                className="p-1 text-neutral-400 hover:text-neutral-950 transition-colors cursor-pointer rounded-lg hover:bg-neutral-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email address..."
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addInviteEmail();
                  }
                }}
                className="flex-1 px-3.5 py-2.5 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none focus:border-neutral-950 transition-colors"
              />
              <button
                type="button"
                onClick={addInviteEmail}
                className="px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors"
              >
                Add
              </button>
            </div>
            {emailInputError && <p className="text-red-500 text-xs font-medium">{emailInputError}</p>}

            {/* Drag & Drop File */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) parseExcelFile(file);
              }}
              className="p-4 border border-dashed border-neutral-300 rounded-xl text-center bg-neutral-50/50 hover:bg-neutral-50 cursor-pointer transition-colors"
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.xlsx,.xls,.csv';
                input.onchange = (ev: any) => {
                  const f = ev.target?.files?.[0];
                  if (f) parseExcelFile(f);
                };
                input.click();
              }}
            >
              <Upload size={16} className="mx-auto text-neutral-400 mb-1" />
              <p className="text-xs font-semibold text-neutral-800">Drop Excel (.xlsx, .csv) to import recipient list</p>
            </div>

            {/* Recipient tags */}
            {inviteEmails.length > 0 && (
              <div className="max-h-32 overflow-y-auto flex flex-wrap gap-1.5 p-3 bg-neutral-50 border border-neutral-200/80 rounded-xl">
                {inviteEmails.map((e) => (
                  <span
                    key={e}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-mono text-neutral-800 shadow-2xs"
                  >
                    <span>{e}</span>
                    <button
                      type="button"
                      onClick={() => setInviteEmails((prev) => prev.filter((item) => item !== e))}
                      className="text-neutral-400 hover:text-red-600 cursor-pointer transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowInviteModal(false)}
              className="w-full py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors"
            >
              Save Invitations ({inviteEmails.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
