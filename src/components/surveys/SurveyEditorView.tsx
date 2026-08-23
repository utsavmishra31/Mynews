'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Check,
  ChevronRight,
  Settings2,
  HelpCircle,
  Eye,
  Send,
  Calendar,
  Layers,
  Sparkles,
  Sliders,
  AlertCircle,
  Copy,
  ChevronDown,
} from 'lucide-react';
import {
  SurveyRecord,
  SurveyQuestion,
  SurveyOption,
  QuestionType,
  SurveyStatus,
  SurveyTargetType,
  QUESTION_TYPE_LABELS,
  ValidationType,
} from '@/lib/surveys/types';
import { createSurvey, updateSurvey } from './api';
import SurveyPublicView from './SurveyPublicView';
import ShareInviteModal from './ShareInviteModal';

interface SurveyEditorViewProps {
  initialSurvey?: SurveyRecord | null;
  onExit: () => void;
  onSaved: (survey: SurveyRecord) => void;
}

const QUESTION_TYPES: QuestionType[] = [
  'single_choice',
  'multiple_choice',
  'dropdown',
  'rating_scale',
  'short_text',
  'paragraph',
  'multiple_choice_grid',
  'checkbox_grid',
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
  const qId = `q_${Math.random().toString(36).substring(2, 9)}`;
  return {
    questionId: qId,
    order,
    type: 'single_choice',
    text: '',
    description: '',
    required: false,
    options: [
      { id: `opt_${Math.random().toString(36).substring(2, 6)}`, label: 'Option 1' },
      { id: `opt_${Math.random().toString(36).substring(2, 6)}`, label: 'Option 2' },
    ],
  };
}

export default function SurveyEditorView({ initialSurvey, onExit, onSaved }: SurveyEditorViewProps) {
  const isEditing = Boolean(initialSurvey);
  const [activeStep, setActiveStep] = useState<'details' | 'questions' | 'preview'>('details');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  // Step 1: Details
  const now = new Date();
  const defaultStartTime = new Date(now.getTime()).toISOString().slice(0, 16);
  const defaultEndTime = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

  const [title, setTitle] = useState(initialSurvey?.title || '');
  const [description, setDescription] = useState(initialSurvey?.description || '');
  const [status, setStatus] = useState<SurveyStatus>(initialSurvey?.status || 'active');
  const [targetType, setTargetType] = useState<SurveyTargetType>(initialSurvey?.targetType || 'global');
  const [targetValuesInput, setTargetValuesInput] = useState(initialSurvey?.targetValues?.join(', ') || '');
  const [startTime, setStartTime] = useState(
    initialSurvey?.startTime ? new Date(initialSurvey.startTime).toISOString().slice(0, 16) : defaultStartTime
  );
  const [endTime, setEndTime] = useState(
    initialSurvey?.endTime ? new Date(initialSurvey.endTime).toISOString().slice(0, 16) : defaultEndTime
  );
  const [maxResponses, setMaxResponses] = useState<string>(
    initialSurvey?.maxResponses ? String(initialSurvey.maxResponses) : ''
  );
  const [collectEmails, setCollectEmails] = useState(initialSurvey?.collectEmails || false);

  // Step 2: Questions
  const [questions, setQuestions] = useState<SurveyQuestion[]>(
    initialSurvey?.questions && initialSurvey.questions.length > 0
      ? initialSurvey.questions
      : [createEmptyQuestion(1)]
  );

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion(prev.length + 1)]);
  };

  const handleDuplicateQuestion = (index: number) => {
    const original = questions[index];
    const duplicated: SurveyQuestion = {
      ...original,
      questionId: `q_${Math.random().toString(36).substring(2, 9)}`,
      order: questions.length + 1,
      text: `${original.text} (Copy)`,
      options: original.options ? original.options.map((o) => ({ ...o, id: `opt_${Math.random().toString(36).substring(2, 6)}` })) : undefined,
      rows: original.rows ? original.rows.map((r) => ({ ...r, id: `row_${Math.random().toString(36).substring(2, 6)}` })) : undefined,
    };
    setQuestions((prev) => [...prev, duplicated]);
  };

  const handleDeleteQuestion = (index: number) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== index).map((q, idx) => ({ ...q, order: idx + 1 })));
  };

  const updateQuestion = (index: number, patch: Partial<SurveyQuestion>) => {
    setQuestions((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  };

  const handleTypeChange = (index: number, newType: QuestionType) => {
    const q = questions[index];
    const patch: Partial<SurveyQuestion> = { type: newType };

    if (NEEDS_OPTIONS.has(newType) && (!q.options || q.options.length === 0)) {
      patch.options = [
        { id: `opt_${Math.random().toString(36).substring(2, 6)}`, label: 'Option 1' },
        { id: `opt_${Math.random().toString(36).substring(2, 6)}`, label: 'Option 2' },
      ];
    }

    if (NEEDS_ROWS.has(newType) && (!q.rows || q.rows.length === 0)) {
      patch.rows = [
        { id: `row_${Math.random().toString(36).substring(2, 6)}`, label: 'Row 1' },
        { id: `row_${Math.random().toString(36).substring(2, 6)}`, label: 'Row 2' },
      ];
    }

    updateQuestion(index, patch);
  };

  const addOption = (questionIndex: number) => {
    const q = questions[questionIndex];
    const opts = q.options || [];
    const newOpt = { id: `opt_${Math.random().toString(36).substring(2, 6)}`, label: `Option ${opts.length + 1}` };
    updateQuestion(questionIndex, { options: [...opts, newOpt] });
  };

  const updateOption = (questionIndex: number, optionIndex: number, label: string) => {
    const q = questions[questionIndex];
    const opts = [...(q.options || [])];
    opts[optionIndex] = { ...opts[optionIndex], label };
    updateQuestion(questionIndex, { options: opts });
  };

  const removeOption = (questionIndex: number, optionIndex: number) => {
    const q = questions[questionIndex];
    const opts = (q.options || []).filter((_, i) => i !== optionIndex);
    updateQuestion(questionIndex, { options: opts });
  };

  const addRow = (questionIndex: number) => {
    const q = questions[questionIndex];
    const rows = q.rows || [];
    const newRow = { id: `row_${Math.random().toString(36).substring(2, 6)}`, label: `Row ${rows.length + 1}` };
    updateQuestion(questionIndex, { rows: [...rows, newRow] });
  };

  const updateRow = (questionIndex: number, rowIndex: number, label: string) => {
    const q = questions[questionIndex];
    const rows = [...(q.rows || [])];
    rows[rowIndex] = { ...rows[rowIndex], label };
    updateQuestion(questionIndex, { rows });
  };

  const removeRow = (questionIndex: number, rowIndex: number) => {
    const q = questions[questionIndex];
    const rows = (q.rows || []).filter((_, i) => i !== rowIndex);
    updateQuestion(questionIndex, { rows });
  };

  const handleSave = async () => {
    setErrorMessage(null);
    if (!title.trim()) {
      setErrorMessage('Survey title is required');
      setActiveStep('details');
      return;
    }

    const targetValues = targetValuesInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (targetType !== 'global' && targetValues.length === 0) {
      setErrorMessage('Target category or article slugs are required for targeted surveys');
      setActiveStep('details');
      return;
    }

    const payload: Partial<SurveyRecord> = {
      title: title.trim(),
      description: description.trim(),
      status,
      targetType,
      targetValues,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      maxResponses: maxResponses.trim() ? parseInt(maxResponses.trim(), 10) : null,
      collectEmails,
      questions,
    };

    setSaving(true);
    try {
      let savedSurvey: SurveyRecord;
      if (initialSurvey?.surveyId) {
        savedSurvey = await updateSurvey({ ...payload, surveyId: initialSurvey.surveyId });
      } else {
        savedSurvey = await createSurvey(payload);
      }
      onSaved(savedSurvey);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save survey');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="p-2 border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors text-neutral-600 hover:text-neutral-950 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base font-bold text-neutral-950 font-serif tracking-tight">
              {isEditing ? 'Edit Survey' : 'Create New Survey'}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              {title ? title : 'Configure editorial audience surveys'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isEditing && (
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 border border-neutral-200 hover:bg-neutral-100 text-neutral-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Share &amp; Invites</span>
            </button>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-400 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Survey'}</span>
          </button>
        </div>
      </div>

      {/* Step Navigator Bar */}
      <div className="flex items-center gap-3 p-1.5 bg-neutral-100/70 border border-neutral-200 rounded-xl">
        <button
          onClick={() => setActiveStep('details')}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 ${
            activeStep === 'details'
              ? 'bg-white text-neutral-950 shadow-xs'
              : 'text-neutral-500 hover:text-neutral-900'
          }`}
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>1. Details &amp; Settings</span>
        </button>

        <button
          onClick={() => setActiveStep('questions')}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 ${
            activeStep === 'questions'
              ? 'bg-white text-neutral-950 shadow-xs'
              : 'text-neutral-500 hover:text-neutral-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>2. Questions Builder ({questions.length})</span>
        </button>

        <button
          onClick={() => setActiveStep('preview')}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 ${
            activeStep === 'preview'
              ? 'bg-white text-neutral-950 shadow-xs'
              : 'text-neutral-500 hover:text-neutral-900'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>3. Live Reader Preview</span>
        </button>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* STEP 1: DETAILS */}
      {activeStep === 'details' && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
                Survey Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 2026 Reader Content Interests & Feedback Survey"
                className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
                Description / Purpose
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the purpose of this survey to your readers..."
                className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950 font-sans resize-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
            <div>
              <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
                Survey Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SurveyStatus)}
                className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950 text-neutral-900 cursor-pointer"
              >
                <option value="active">Active (Accepting submissions)</option>
                <option value="draft">Draft (Private / Hidden)</option>
                <option value="paused">Paused (Temporarily closed)</option>
                <option value="closed">Closed (Permanently ended)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
                Target Scope
              </label>
              <select
                value={targetType}
                onChange={(e) => setTargetType(e.target.value as SurveyTargetType)}
                className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950 text-neutral-900 cursor-pointer"
              >
                <option value="global">Global (Sitewide)</option>
                <option value="category">Category Specific</option>
                <option value="article">Article Specific</option>
              </select>
            </div>
          </div>

          {targetType !== 'global' && (
            <div>
              <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
                Target {targetType === 'category' ? 'Categories' : 'Article Slugs'} (Comma Separated)
              </label>
              <input
                type="text"
                value={targetValuesInput}
                onChange={(e) => setTargetValuesInput(e.target.value)}
                placeholder={targetType === 'category' ? 'Technology, Politics, Business' : 'ai-revolution-2026, global-economy'}
                className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950 font-mono"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
            <div>
              <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
                Start Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
                End Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
            <div>
              <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
                Max Responses (Optional)
              </label>
              <input
                type="number"
                min={1}
                placeholder="Unlimited if empty"
                value={maxResponses}
                onChange={(e) => setMaxResponses(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div className="flex items-center gap-3 pt-6">
              <input
                type="checkbox"
                id="collectEmailsCheckbox"
                checked={collectEmails}
                onChange={(e) => setCollectEmails(e.target.checked)}
                className="w-4 h-4 accent-neutral-950 cursor-pointer rounded"
              />
              <label htmlFor="collectEmailsCheckbox" className="text-xs font-semibold text-neutral-800 cursor-pointer">
                Collect respondent email address
              </label>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={() => setActiveStep('questions')}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-950 text-white text-xs font-bold rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <span>Next: Build Questions</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: QUESTIONS BUILDER */}
      {activeStep === 'questions' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-neutral-500 font-medium">
              Configure question prompts, choice options, matrix grids, and answer validation constraints.
            </p>
            <button
              onClick={handleAddQuestion}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Question</span>
            </button>
          </div>

          <div className="space-y-4">
            {questions.map((question, qIdx) => (
              <div
                key={question.questionId}
                className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4 shadow-xs"
              >
                {/* Question Header & Type Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-neutral-950 text-white text-[11px] font-bold flex items-center justify-center">
                      {qIdx + 1}
                    </span>
                    <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                      Question {qIdx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={question.type}
                      onChange={(e) => handleTypeChange(qIdx, e.target.value as QuestionType)}
                      className="px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-900 font-medium focus:outline-none focus:border-neutral-950 cursor-pointer"
                    >
                      {QUESTION_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {QUESTION_TYPE_LABELS[t]}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleDuplicateQuestion(qIdx)}
                      title="Duplicate Question"
                      className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDeleteQuestion(qIdx)}
                      disabled={questions.length <= 1}
                      title="Delete Question"
                      className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Prompt & Description */}
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Enter question text / prompt..."
                    value={question.text}
                    onChange={(e) => updateQuestion(qIdx, { text: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs font-semibold bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-950 text-neutral-950 font-sans"
                  />

                  <input
                    type="text"
                    placeholder="Optional subtitle / helper instructions..."
                    value={question.description || ''}
                    onChange={(e) => updateQuestion(qIdx, { description: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-transparent border-b border-neutral-200 focus:outline-none focus:border-neutral-950 text-neutral-600 font-sans"
                  />
                </div>

                {/* Choices / Options Manager */}
                {NEEDS_OPTIONS.has(question.type) && (
                  <div className="space-y-2 pt-2 border-t border-neutral-100">
                    <p className="text-[11px] uppercase font-bold text-neutral-400">
                      {NEEDS_ROWS.has(question.type) ? 'Column Choices' : 'Options'}
                    </p>
                    <div className="space-y-2">
                      {(question.options || []).map((opt, optIdx) => (
                        <div key={opt.id} className="flex items-center gap-2">
                          <span className="text-xs text-neutral-400 w-4 text-center font-mono">
                            {optIdx + 1}.
                          </span>
                          <input
                            type="text"
                            value={opt.label}
                            onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                            placeholder={`Option ${optIdx + 1}`}
                            className="flex-1 px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-950"
                          />
                          <button
                            onClick={() => removeOption(qIdx, optIdx)}
                            disabled={(question.options || []).length <= 1}
                            className="p-1 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => addOption(qIdx)}
                      className="text-xs font-bold text-neutral-900 hover:underline flex items-center gap-1 mt-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Option</span>
                    </button>
                  </div>
                )}

                {/* Rows Manager for Grids */}
                {NEEDS_ROWS.has(question.type) && (
                  <div className="space-y-2 pt-2 border-t border-neutral-100">
                    <p className="text-[11px] uppercase font-bold text-neutral-400">Grid Rows</p>
                    <div className="space-y-2">
                      {(question.rows || []).map((row, rowIdx) => (
                        <div key={row.id} className="flex items-center gap-2">
                          <span className="text-xs text-neutral-400 w-4 text-center font-mono">
                            {rowIdx + 1}.
                          </span>
                          <input
                            type="text"
                            value={row.label}
                            onChange={(e) => updateRow(qIdx, rowIdx, e.target.value)}
                            placeholder={`Row ${rowIdx + 1}`}
                            className="flex-1 px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-950"
                          />
                          <button
                            onClick={() => removeRow(qIdx, rowIdx)}
                            disabled={(question.rows || []).length <= 1}
                            className="p-1 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => addRow(qIdx)}
                      className="text-xs font-bold text-neutral-900 hover:underline flex items-center gap-1 mt-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Row</span>
                    </button>
                  </div>
                )}

                {/* Footer Toggles & Validation Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-neutral-100 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={question.required}
                      onChange={(e) => updateQuestion(qIdx, { required: e.target.checked })}
                      className="w-4 h-4 accent-neutral-950 rounded cursor-pointer"
                    />
                    <span className="font-semibold text-neutral-800">Mandatory response required</span>
                  </label>

                  {/* Optional Custom Validation for Text questions */}
                  {(question.type === 'short_text' || question.type === 'paragraph') && (
                    <div className="flex items-center gap-2">
                      <span className="text-neutral-400 text-[11px]">Validation:</span>
                      <select
                        value={question.validation?.type || 'none'}
                        onChange={(e) => {
                          const vType = e.target.value;
                          if (vType === 'none') {
                            updateQuestion(qIdx, { validation: undefined });
                          } else {
                            updateQuestion(qIdx, {
                              validation: {
                                type: vType as ValidationType,
                                errorMessage: 'Invalid format',
                              },
                            });
                          }
                        }}
                        className="px-2 py-1 bg-neutral-50 border border-neutral-200 rounded text-[11px] font-medium text-neutral-800 focus:outline-none cursor-pointer"
                      >
                        <option value="none">No Validation</option>
                        <option value="email">Email Address</option>
                        <option value="phone">Phone Number</option>
                        <option value="number">Numeric Range</option>
                        <option value="length">Character Length</option>
                        <option value="regex">Custom Regex</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4">
            <button
              onClick={() => setActiveStep('details')}
              className="flex items-center gap-1.5 px-4 py-2 border border-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <span>Back to Details</span>
            </button>

            <button
              onClick={() => setActiveStep('preview')}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-950 text-white text-xs font-bold rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <span>Live Reader Preview</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: LIVE READER PREVIEW */}
      {activeStep === 'preview' && (
        <div className="space-y-4">
          <div className="p-4 bg-neutral-950 text-white rounded-2xl flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">Live Reader Preview</p>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                This is the exact responsive interface readers will interact with on your publication site.
              </p>
            </div>
            {isEditing && (
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-neutral-950 hover:bg-neutral-100 text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Share Survey</span>
              </button>
            )}
          </div>

          <div className="border border-neutral-200 rounded-2xl overflow-hidden bg-neutral-50 shadow-inner">
            {initialSurvey ? (
              <SurveyPublicView surveyId={initialSurvey.surveyId} />
            ) : (
              <div className="p-8 text-center space-y-2">
                <p className="text-xs font-bold text-neutral-800">
                  Preview will be fully active after saving this draft.
                </p>
                <p className="text-[11px] text-neutral-500">
                  Click &ldquo;Publish Survey&rdquo; above to generate live interactive endpoints.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Share / Invite Modal */}
      {showShareModal && initialSurvey && (
        <ShareInviteModal survey={initialSurvey} onClose={() => setShowShareModal(false)} />
      )}
    </div>
  );
}
