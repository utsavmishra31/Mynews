'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Send,
} from 'lucide-react';
import {
  SurveyRecord,
  SurveyQuestion,
  QuestionType,
  SurveyStatus,
} from '@/lib/surveys/types';
import * as XLSX from 'xlsx';
import SurveyDetailsStep from '@/components/surveys/SurveyDetailsStep';
import SurveyQuestionsStep from '@/components/surveys/SurveyQuestionsStep';
import SurveyPreviewStep from '@/components/surveys/SurveyPreviewStep';
import SurveyInviteModal from '@/components/surveys/SurveyInviteModal';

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
            <SurveyDetailsStep
              title={title}
              setTitle={setTitle}
              description={description}
              setDescription={setDescription}
              startTime={startTime}
              setStartTime={setStartTime}
              endTime={endTime}
              setEndTime={setEndTime}
              status={status}
              setStatus={setStatus}
              showStatusDropdown={showStatusDropdown}
              setShowStatusDropdown={setShowStatusDropdown}
              maxResponses={maxResponses}
              setMaxResponses={setMaxResponses}
              collectEmails={collectEmails}
              setCollectEmails={setCollectEmails}
              step1Errors={step1Errors}
              setStep1Errors={setStep1Errors}
              goNext={goNext}
              saving={saving}
            />
          )}

          {/* STEP 2: QUESTIONS BUILDER */}
          {step === 2 && (
            <SurveyQuestionsStep
              title={title}
              description={description}
              questions={questions}
              activeQuestionId={activeQuestionId}
              setActiveQuestionId={setActiveQuestionId}
              updateQuestion={updateQuestion}
              removeQuestion={removeQuestion}
              addQuestion={addQuestion}
              addOption={addOption}
              updateOption={updateOption}
              removeOption={removeOption}
              addRow={addRow}
              updateRow={updateRow}
              removeRow={removeRow}
              setStep={setStep}
              QUESTION_TYPES={QUESTION_TYPES}
              NEEDS_OPTIONS={NEEDS_OPTIONS}
              NEEDS_ROWS={NEEDS_ROWS}
            />
          )}

          {/* STEP 3: PREVIEW & PUBLISH */}
          {step === 3 && (
            <SurveyPreviewStep
              title={title}
              description={description}
              collectEmails={collectEmails}
              questions={questions}
              saving={saving}
              handleSubmit={handleSubmit}
              setStep={setStep}
            />
          )}
        </div>
      </div>

      {/* Invite Modal (Triggered from Share in step 3) */}
      <SurveyInviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title={title}
        emailInput={emailInput}
        setEmailInput={setEmailInput}
        emailInputError={emailInputError}
        addInviteEmail={addInviteEmail}
        parseExcelFile={parseExcelFile}
        inviteEmails={inviteEmails}
        setInviteEmails={setInviteEmails}
      />
    </div>
  );
}
