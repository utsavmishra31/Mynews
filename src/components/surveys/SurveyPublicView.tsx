'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, AlertCircle, Check, ChevronDown } from 'lucide-react';
import { SurveyRecord, SurveyQuestion, validateAnswer } from '@/lib/surveys/types';
import { fetchPublicSurvey, submitSurveyResponse } from './api';

interface SurveyPublicViewProps {
  surveyId: string;
  initialSurvey?: SurveyRecord | null;
}

export default function SurveyPublicView({ surveyId, initialSurvey }: SurveyPublicViewProps) {
  const [survey, setSurvey] = useState<SurveyRecord | null>(initialSurvey || null);
  const [loading, setLoading] = useState(!initialSurvey);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [respondentEmail, setRespondentEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [dropdownOpenId, setDropdownOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (initialSurvey) {
      setSurvey(initialSurvey);
      setLoading(false);
      return;
    }
    async function load() {
      setLoading(true);
      setErrorMessage(null);
      try {
        const data = await fetchPublicSurvey(surveyId);
        setSurvey(data);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Failed to load survey');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [surveyId, initialSurvey]);

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (fieldErrors[questionId]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const handleMultipleChoiceToggle = (questionId: string, optionId: string) => {
    const current: string[] = Array.isArray(answers[questionId]) ? answers[questionId] : [];
    const next = current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : [...current, optionId];
    handleAnswerChange(questionId, next);
  };

  const handleGridRadioChange = (questionId: string, rowId: string, optionId: string) => {
    setAnswers((prev) => {
      const currentGrid = prev[questionId] || {};
      return {
        ...prev,
        [questionId]: {
          ...currentGrid,
          [rowId]: optionId,
        },
      };
    });
    if (fieldErrors[questionId]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const handleGridCheckboxChange = (questionId: string, rowId: string, optionId: string) => {
    setAnswers((prev) => {
      const currentGrid = prev[questionId] || {};
      const currentArr: string[] = currentGrid[rowId] || [];
      const updated = currentArr.includes(optionId)
        ? currentArr.filter((id) => id !== optionId)
        : [...currentArr, optionId];
      return {
        ...prev,
        [questionId]: {
          ...currentGrid,
          [rowId]: updated,
        },
      };
    });
    if (fieldErrors[questionId]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    if (!survey) return false;
    const errors: Record<string, string> = {};

    survey.questions.forEach((q) => {
      const val = answers[q.questionId];

      if (q.type === 'multiple_choice_grid' || q.type === 'checkbox_grid') {
        if (q.required) {
          let missing = false;
          (q.rows || []).forEach((row) => {
            const rowAnswer = val?.[row.id];
            if (q.type === 'checkbox_grid') {
              if (!Array.isArray(rowAnswer) || rowAnswer.length === 0) missing = true;
            } else {
              if (!rowAnswer) missing = true;
            }
          });
          if (missing) {
            errors[q.questionId] = 'Please provide an answer for each row';
            return;
          }
        }
      } else {
        if (q.required) {
          if (
            val === undefined ||
            val === null ||
            val === '' ||
            (Array.isArray(val) && val.length === 0)
          ) {
            errors[q.questionId] = 'This is a required question';
            return;
          }
        }

        if (q.validation && val !== undefined && val !== null && val !== '') {
          if (Array.isArray(val)) {
            for (const item of val) {
              const err = validateAnswer(item, q.validation);
              if (err) {
                errors[q.questionId] = err;
                break;
              }
            }
          } else {
            const err = validateAnswer(val, q.validation);
            if (err) errors[q.questionId] = err;
          }
        }
      }
    });

    if (survey.collectEmails) {
      const trimmed = respondentEmail.trim();
      if (!trimmed) {
        errors['respondent_email'] = 'Email address is required';
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmed)) {
          errors['respondent_email'] = 'Please enter a valid email address';
        }
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      await submitSurveyResponse(surveyId, answers, respondentEmail.trim() || 'anonymous');
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setErrorMessage(err?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-100/70 flex items-center justify-center p-4 font-sans">
        <div className="flex flex-col items-center gap-3 text-neutral-500 bg-white p-6 rounded-xl shadow-sm border border-neutral-200">
          <Loader2 className="w-6 h-6 animate-spin text-neutral-950" />
          <span className="text-xs font-semibold">Loading survey…</span>
        </div>
      </div>
    );
  }

  if (errorMessage && !survey) {
    return (
      <div className="min-h-screen bg-neutral-100/70 flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-xl shadow-md p-8 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-neutral-400 mx-auto" />
          <h2 className="text-base font-bold text-neutral-900 font-serif">Survey Unavailable</h2>
          <p className="text-xs text-neutral-500 leading-relaxed">{errorMessage}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-neutral-100/70 flex items-center justify-center p-4 font-sans">
        <div className="max-w-lg w-full bg-white border border-neutral-200 rounded-xl shadow-md overflow-hidden text-center">
          <div className="h-2.5 w-full bg-neutral-950" />
          <div className="p-8 sm:p-10 space-y-4">
            <CheckCircle2 className="w-12 h-12 text-neutral-950 mx-auto" />
            <h2 className="text-2xl font-bold font-serif text-neutral-950">Response Recorded</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Thank you for sharing your feedback with us. Your submission has been saved.
            </p>
            <p className="text-xs text-neutral-400 pt-2">You may now close this window.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!survey) return null;

  const isUpcoming =
    survey.startTime &&
    !Number.isNaN(new Date(survey.startTime).getTime()) &&
    new Date(survey.startTime) > new Date();

  const isClosedOrInactive =
    survey.status !== 'active' ||
    (survey.endTime && new Date(survey.endTime) < new Date()) ||
    (survey.maxResponses && survey.totalResponses >= survey.maxResponses);

  const formattedStart = survey.startTime
    ? new Date(survey.startTime).toLocaleString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div className="min-h-screen bg-neutral-100/70 py-10 px-4 sm:px-6 font-sans text-neutral-900">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Title Card */}
        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="h-2.5 w-full bg-neutral-950" />
          <div className="p-6 sm:p-8 space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 leading-tight">
              {survey.title}
            </h1>
            {survey.description && (
              <p className="text-sm text-neutral-600 leading-relaxed">{survey.description}</p>
            )}
            {!isClosedOrInactive && !isUpcoming && (
              <p className="text-xs text-red-500 font-medium pt-1">* Required</p>
            )}
          </div>
        </div>

        {/* Notices */}
        {isUpcoming ? (
          <div className="p-6 bg-white border border-neutral-200 rounded-xl shadow-xs text-center space-y-1.5">
            <p className="text-sm font-semibold text-neutral-800">
              This survey has not started yet.
            </p>
            <p className="text-xs text-neutral-500" suppressHydrationWarning>
              It is scheduled to begin on <strong className="text-neutral-700">{formattedStart}</strong>.
            </p>
          </div>
        ) : isClosedOrInactive ? (
          <div className="p-6 bg-white border border-neutral-200 rounded-xl shadow-xs text-center space-y-1.5">
            <p className="text-sm font-semibold text-neutral-800">
              This survey is currently <span className="font-bold capitalize">{survey.status}</span>.
            </p>
            <p className="text-xs text-neutral-500">
              It is not accepting responses at this time.
            </p>
          </div>
        ) : null}

        {errorMessage && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        {!isClosedOrInactive && !isUpcoming && (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Collection Card */}
            {survey.collectEmails && (
              <div
                className={`bg-white border rounded-xl p-6 sm:p-7 space-y-3 shadow-sm transition-all ${
                  fieldErrors['respondent_email'] ? 'border-l-4 border-l-red-500 border-red-300' : 'border-neutral-200'
                }`}
              >
                <label className="block text-sm font-semibold text-neutral-900">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={respondentEmail}
                  onChange={(e) => {
                    setRespondentEmail(e.target.value);
                    if (fieldErrors['respondent_email']) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next['respondent_email'];
                        return next;
                      });
                    }
                  }}
                  className="w-full border-0 border-b-2 border-neutral-200 focus:border-neutral-950 focus:outline-none py-2 text-sm bg-transparent transition-colors placeholder:text-neutral-400"
                />
                {fieldErrors['respondent_email'] && (
                  <p className="text-xs text-red-500 font-medium">{fieldErrors['respondent_email']}</p>
                )}
              </div>
            )}

            {/* Question Cards */}
            {survey.questions.map((q) => {
              const hasError = Boolean(fieldErrors[q.questionId]);
              const currentValue = answers[q.questionId];

              return (
                <div
                  key={q.questionId}
                  className={`bg-white border rounded-xl p-6 sm:p-7 space-y-4 shadow-sm transition-all ${
                    hasError ? 'border-l-4 border-l-red-500 border-red-300' : 'border-neutral-200'
                  }`}
                >
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-neutral-900 leading-snug">
                      {q.text} {q.required && <span className="text-red-500">*</span>}
                    </h3>
                    {q.description && (
                      <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{q.description}</p>
                    )}
                  </div>

                  {/* Single Choice (Radio) */}
                  {q.type === 'single_choice' && (
                    <div className="space-y-2 pt-2">
                      {(q.options || []).map((opt) => {
                        const isSelected = currentValue === opt.id;
                        return (
                          <label
                            key={opt.id}
                            onClick={() => handleAnswerChange(q.questionId, opt.id)}
                            className="flex items-center gap-3.5 p-2.5 rounded-lg -mx-2 hover:bg-neutral-50 transition-colors cursor-pointer select-none group"
                          >
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'border-neutral-950 bg-white'
                                  : 'border-neutral-300 bg-white group-hover:border-neutral-500'
                              }`}
                            >
                              {isSelected && (
                                <div className="w-2.5 h-2.5 rounded-full bg-neutral-950" />
                              )}
                            </div>
                            <span className="text-sm text-neutral-800">{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Multiple Choice (Checkboxes) */}
                  {q.type === 'multiple_choice' && (
                    <div className="space-y-2 pt-2">
                      {(q.options || []).map((opt) => {
                        const isSelected = Array.isArray(currentValue) && currentValue.includes(opt.id);
                        return (
                          <label
                            key={opt.id}
                            onClick={() => handleMultipleChoiceToggle(q.questionId, opt.id)}
                            className="flex items-center gap-3.5 p-2.5 rounded-lg -mx-2 hover:bg-neutral-50 transition-colors cursor-pointer select-none group"
                          >
                            <div
                              className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'border-neutral-950 bg-neutral-950 text-white'
                                  : 'border-neutral-300 bg-white group-hover:border-neutral-500'
                              }`}
                            >
                              {isSelected && <Check size={13} strokeWidth={3} />}
                            </div>
                            <span className="text-sm text-neutral-800">{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Dropdown */}
                  {q.type === 'dropdown' && (
                    <div className="pt-2 relative">
                      <button
                        type="button"
                        onClick={() =>
                          setDropdownOpenId(dropdownOpenId === q.questionId ? null : q.questionId)
                        }
                        className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-sm bg-white text-neutral-900 flex items-center justify-between hover:border-neutral-950 transition-colors cursor-pointer"
                      >
                        <span className={currentValue ? 'font-medium' : 'text-neutral-400'}>
                          {q.options?.find((o) => o.id === currentValue)?.label || 'Choose an option'}
                        </span>
                        <ChevronDown size={16} className="text-neutral-500" />
                      </button>

                      {dropdownOpenId === q.questionId && (
                        <div className="absolute z-20 top-full left-0 right-0 mt-1.5 bg-white border border-neutral-200 rounded-lg shadow-lg overflow-hidden max-h-56 overflow-y-auto">
                          {(q.options || []).map((opt) => (
                            <button
                              type="button"
                              key={opt.id}
                              onClick={() => {
                                handleAnswerChange(q.questionId, opt.id);
                                setDropdownOpenId(null);
                              }}
                              className={`w-full px-4 py-2.5 text-left text-sm hover:bg-neutral-100 transition-colors cursor-pointer ${
                                currentValue === opt.id ? 'bg-neutral-100 font-bold text-neutral-950' : 'text-neutral-700'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Rating Scale (1-5) */}
                  {q.type === 'rating_scale' && (
                    <div className="flex items-center gap-3 pt-2 flex-wrap">
                      {[1, 2, 3, 4, 5].map((score) => {
                        const isSelected = Number(currentValue) === score;
                        return (
                          <button
                            type="button"
                            key={score}
                            onClick={() => handleAnswerChange(q.questionId, score)}
                            className={`w-11 h-11 rounded-full border-2 text-sm font-semibold transition-all cursor-pointer shadow-2xs ${
                              isSelected
                                ? 'border-neutral-950 bg-neutral-950 text-white'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-950'
                            }`}
                          >
                            {score}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Short Text */}
                  {q.type === 'short_text' && (
                    <div className="pt-2">
                      <input
                        type="text"
                        placeholder="Your answer"
                        value={currentValue || ''}
                        onChange={(e) => handleAnswerChange(q.questionId, e.target.value)}
                        className="w-full border-0 border-b-2 border-neutral-200 focus:border-neutral-950 focus:outline-none py-2 text-sm bg-transparent transition-colors placeholder:text-neutral-400"
                      />
                    </div>
                  )}

                  {/* Paragraph */}
                  {q.type === 'paragraph' && (
                    <div className="pt-2">
                      <textarea
                        rows={3}
                        placeholder="Your answer"
                        value={currentValue || ''}
                        onChange={(e) => handleAnswerChange(q.questionId, e.target.value)}
                        className="w-full border-0 border-b-2 border-neutral-200 focus:border-neutral-950 focus:outline-none py-2 text-sm bg-transparent resize-none transition-colors placeholder:text-neutral-400"
                      />
                    </div>
                  )}

                  {/* Multiple Choice Grid */}
                  {q.type === 'multiple_choice_grid' && (
                    <div className="overflow-x-auto pt-2">
                      <table className="w-full text-xs text-left border-collapse min-w-[360px]">
                        <thead>
                          <tr className="border-b border-neutral-200">
                            <th className="py-2.5 px-3 font-normal text-neutral-400 w-1/3"></th>
                            {(q.options || []).map((opt) => (
                              <th key={opt.id} className="py-2.5 px-3 font-semibold text-neutral-800 text-center">
                                {opt.label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(q.rows || []).map((row, ri) => (
                            <tr key={row.id} className={`border-b border-neutral-100 ${ri % 2 === 0 ? 'bg-neutral-50/50' : 'bg-white'}`}>
                              <td className="py-3 px-3 font-medium text-neutral-900 text-xs">{row.label}</td>
                              {(q.options || []).map((opt) => {
                                const isChecked = currentValue?.[row.id] === opt.id;
                                return (
                                  <td key={opt.id} className="py-3 px-3 text-center">
                                    <input
                                      type="radio"
                                      name={`${q.questionId}_${row.id}`}
                                      checked={isChecked}
                                      onChange={() => handleGridRadioChange(q.questionId, row.id, opt.id)}
                                      className="w-4 h-4 accent-neutral-950 cursor-pointer"
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Checkbox Grid */}
                  {q.type === 'checkbox_grid' && (
                    <div className="overflow-x-auto pt-2">
                      <table className="w-full text-xs text-left border-collapse min-w-[360px]">
                        <thead>
                          <tr className="border-b border-neutral-200">
                            <th className="py-2.5 px-3 font-normal text-neutral-400 w-1/3"></th>
                            {(q.options || []).map((opt) => (
                              <th key={opt.id} className="py-2.5 px-3 font-semibold text-neutral-800 text-center">
                                {opt.label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(q.rows || []).map((row, ri) => (
                            <tr key={row.id} className={`border-b border-neutral-100 ${ri % 2 === 0 ? 'bg-neutral-50/50' : 'bg-white'}`}>
                              <td className="py-3 px-3 font-medium text-neutral-900 text-xs">{row.label}</td>
                              {(q.options || []).map((opt) => {
                                const isChecked = (currentValue?.[row.id] || []).includes(opt.id);
                                return (
                                  <td key={opt.id} className="py-3 px-3 text-center">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => handleGridCheckboxChange(q.questionId, row.id, opt.id)}
                                      className="w-4 h-4 accent-neutral-950 cursor-pointer rounded"
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {hasError && (
                    <p className="text-xs text-red-500 font-medium mt-1">{fieldErrors[q.questionId]}</p>
                  )}
                </div>
              );
            })}

            {/* Submit Action */}
            <div className="pt-3 pb-8 flex items-center justify-between">
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-400 text-white text-sm font-semibold rounded-lg shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting…' : 'Submit'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
