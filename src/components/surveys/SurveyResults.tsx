'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ArrowLeft, Download, RefreshCw } from 'lucide-react';
import { SurveyRecord, SurveyQuestion, SurveyOption, QUESTION_TYPE_LABELS } from '@/lib/surveys/types';
import { fetchSurveyResponses } from './api';

interface SurveyResultsProps {
  survey: SurveyRecord;
  onBack: () => void;
}

interface SurveyResponseEntry {
  responseId: string;
  respondentId?: string;
  submittedAt?: string;
  answers?: Record<string, any>;
  questionLabels?: Record<string, string>;
  optionLabels?: Record<string, string>;
  rowLabels?: Record<string, string>;
}

function ProgressBar({ percentage }: { percentage: number }) {
  return (
    <div className="w-full bg-neutral-100 h-2 overflow-hidden rounded-full">
      <div
        className="h-2 bg-neutral-950 transition-all duration-500 rounded-full"
        style={{ width: `${Math.min(percentage, 100)}%` }}
      />
    </div>
  );
}

function ChoiceResults({
  results,
}: {
  results: { label: string; count: number; percentage: number }[];
}) {
  return (
    <div className="space-y-3 pt-1">
      {results.map((r, i) => (
        <div key={i} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-800 font-medium">{r.label}</span>
            <span className="text-neutral-500 font-mono">
              {r.percentage.toFixed(1)}%&ensp;({r.count})
            </span>
          </div>
          <ProgressBar percentage={r.percentage} />
        </div>
      ))}
    </div>
  );
}

function RatingResults({
  results,
}: {
  results: { avg: number; distribution: { score: number; count: number }[] };
}) {
  const total = results.distribution.reduce((acc, d) => acc + d.count, 0);

  return (
    <div className="space-y-4 pt-1">
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold font-serif text-neutral-950">{results.avg.toFixed(1)}</span>
        <span className="text-xs text-neutral-500">/ 5 average</span>
      </div>
      <div className="space-y-2">
        {results.distribution
          .slice()
          .reverse()
          .map((d) => (
            <div key={d.score} className="flex items-center gap-3 text-xs">
              <span className="text-neutral-700 w-4 text-right font-bold">{d.score}</span>
              <div className="flex-1">
                <ProgressBar percentage={total > 0 ? (d.count / total) * 100 : 0} />
              </div>
              <span className="text-neutral-400 font-mono text-right w-8">{d.count}</span>
            </div>
          ))}
      </div>
    </div>
  );
}

function TextResults({ responses }: { responses: string[] }) {
  return (
    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
      {responses.length > 0 ? (
        responses.map((r, i) => (
          <div key={i} className="text-xs text-neutral-700 border-l-2 border-neutral-950 pl-3 py-1 bg-neutral-50/50">
            &ldquo;{r}&rdquo;
          </div>
        ))
      ) : (
        <p className="text-xs text-neutral-400 italic">No responses yet.</p>
      )}
    </div>
  );
}

function hasMeaningfulAnswerValue(value: unknown) {
  if (value === undefined || value === null) return false;
  if (Array.isArray(value)) {
    return value.some((item) => String(item ?? '').trim().length > 0);
  }
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return true;
  return String(value).trim().length > 0;
}

function hasMeaningfulAnswersMap(answers?: Record<string, any>) {
  if (!answers) return false;
  return Object.values(answers).some((value) => hasMeaningfulAnswerValue(value));
}

export default function SurveyResults({ survey, onBack }: SurveyResultsProps) {
  const [activeView, setActiveView] = useState<'summary' | 'responses'>('summary');
  const [responses, setResponses] = useState<SurveyResponseEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const formatDate = (iso?: string) =>
    iso
      ? new Date(iso).toLocaleDateString('en-US', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';

  const formatDateTime = (iso?: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const loadResponses = async () => {
    setLoading(true);
    try {
      const data = await fetchSurveyResponses(survey.surveyId);
      setResponses(data.responses || []);
    } catch (err) {
      console.error('Failed to load responses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResponses();
  }, [survey.surveyId]);

  const embeddedResponses = useMemo(() => {
    const raw = (survey as any).responses;
    if (!Array.isArray(raw)) return [];
    return raw
      .map((entry, index) => {
        const item = entry as Record<string, any>;
        const answers =
          item && typeof item.answers === 'object' && !Array.isArray(item.answers)
            ? (item.answers as Record<string, any>)
            : {};
        return {
          responseId: String(item?.responseId ?? item?.id ?? `resp_${index + 1}`),
          respondentId: typeof item?.respondentId === 'string' ? item.respondentId : undefined,
          submittedAt:
            typeof item?.submittedAt === 'string'
              ? item.submittedAt
              : typeof item?.createdAt === 'string'
              ? item.createdAt
              : undefined,
          answers,
          questionLabels: item?.questionLabels,
          optionLabels: item?.optionLabels,
          rowLabels: item?.rowLabels,
        } as SurveyResponseEntry;
      })
      .filter((r) => hasMeaningfulAnswersMap(r.answers));
  }, [survey]);

  const displayResponses = useMemo(() => {
    const list = responses.length > 0 ? responses : embeddedResponses;
    return [...list]
      .filter((r) => hasMeaningfulAnswersMap(r.answers))
      .sort((a, b) => {
        const aTime = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
        const bTime = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
        return bTime - aTime;
      });
  }, [responses, embeddedResponses]);

  const liveTotalResponses = Math.max(survey.totalResponses ?? 0, displayResponses.length);

  const activeQuestions = useMemo(() => survey.questions || [], [survey.questions]);
  const activeQuestionIds = useMemo(
    () => new Set(activeQuestions.map((q) => q.questionId)),
    [activeQuestions]
  );

  // Combine active questions + historical questions + any questions present in response records
  const allDisplayQuestions = useMemo(() => {
    const list: SurveyQuestion[] = [...(survey.questions || [])];
    const knownQIds = new Set(list.map((q) => q.questionId));

    (survey.historicalQuestions || []).forEach((hq) => {
      if (hq && hq.questionId && !knownQIds.has(hq.questionId)) {
        list.push(hq);
        knownQIds.add(hq.questionId);
      }
    });

    const isAnswerForKnownQuestion = (key: string) => {
      if (knownQIds.has(key)) return true;
      for (const q of list) {
        if (q.questionId && (key === q.questionId || key.startsWith(`${q.questionId}_`))) {
          return true;
        }
      }
      return false;
    };

    displayResponses.forEach((res) => {
      if (res.answers && typeof res.answers === 'object') {
        Object.keys(res.answers).forEach((key) => {
          if (!isAnswerForKnownQuestion(key)) {
            const label = res.questionLabels?.[key] || `Question (${key})`;
            list.push({
              questionId: key,
              order: list.length + 1,
              type: 'short_text',
              text: label,
              required: false,
            });
            knownQIds.add(key);
          }
        });
      }
    });

    return list;
  }, [survey.questions, survey.historicalQuestions, displayResponses]);

  // Label resolvers for options & grid rows (checks snapshot, current options, historical options, and pool)
  const resolveOptionLabel = (
    rawVal: string | number | undefined | null,
    response?: SurveyResponseEntry,
    question?: SurveyQuestion
  ): string => {
    if (rawVal === undefined || rawVal === null) return '';
    const rawStr = String(rawVal);

    if (response?.optionLabels?.[rawStr]) {
      return response.optionLabels[rawStr];
    }
    const currentOpt = question?.options?.find((opt) => opt.id === rawStr);
    if (currentOpt?.label) return currentOpt.label;

    const histOpt = question?.historicalOptions?.find((opt) => opt.id === rawStr);
    if (histOpt?.label) return histOpt.label;

    const allPool = [...(survey.questions || []), ...(survey.historicalQuestions || [])];
    for (const q of allPool) {
      const found =
        q.options?.find((o) => o.id === rawStr) ||
        q.historicalOptions?.find((o) => o.id === rawStr);
      if (found?.label) return found.label;
    }

    return rawStr;
  };

  const resolveRowLabel = (
    rowId: string,
    response?: SurveyResponseEntry,
    question?: SurveyQuestion
  ): string => {
    if (response?.rowLabels?.[rowId]) {
      return response.rowLabels[rowId];
    }
    const current = question?.rows?.find((r) => r.id === rowId);
    if (current?.label) return current.label;

    const hist = question?.historicalRows?.find((r) => r.id === rowId);
    if (hist?.label) return hist.label;

    const allPool = [...(survey.questions || []), ...(survey.historicalQuestions || [])];
    for (const q of allPool) {
      const found =
        q.rows?.find((r) => r.id === rowId) ||
        q.historicalRows?.find((r) => r.id === rowId);
      if (found?.label) return found.label;
    }

    return rowId;
  };

  const getAllQuestionRows = (question: SurveyQuestion) => {
    const rowMap = new Map<string, { id: string; label: string }>();
    (question.rows || []).forEach((r) => {
      if (r && r.id) rowMap.set(r.id, { id: r.id, label: r.label || r.id });
    });
    (question.historicalRows || []).forEach((r) => {
      if (r && r.id && !rowMap.has(r.id)) {
        rowMap.set(r.id, { id: r.id, label: r.label || r.id });
      }
    });
    displayResponses.forEach((res) => {
      if (res.answers && typeof res.answers === 'object') {
        const prefix = `${question.questionId}_`;
        Object.keys(res.answers).forEach((k) => {
          if (k.startsWith(prefix)) {
            const rowId = k.substring(prefix.length);
            if (rowId && !rowMap.has(rowId)) {
              const label = resolveRowLabel(rowId, res, question);
              rowMap.set(rowId, { id: rowId, label });
            }
          }
        });
      }
    });
    return Array.from(rowMap.values());
  };

  const computedQuestionResults = useMemo(() => {
    const source = displayResponses;
    if (source.length === 0) return survey.questionResults ?? {};

    const byQuestion: Record<string, any> = {};

    allDisplayQuestions.forEach((question) => {
      const answeredValues = source
        .map((response) => response.answers?.[question.questionId])
        .filter((value) => {
          if (value === undefined || value === null) return false;
          if (Array.isArray(value)) return value.length > 0;
          if (typeof value === 'string') return value.trim().length > 0;
          return true;
        });

      const answerCount = answeredValues.length;

      if (
        question.type === 'single_choice' ||
        question.type === 'multiple_choice' ||
        question.type === 'dropdown'
      ) {
        const optionCounts = new Map<string, number>();

        (question.options || []).forEach((opt) => {
          if (opt.label) optionCounts.set(opt.label, 0);
        });
        (question.historicalOptions || []).forEach((opt) => {
          if (opt.label && !optionCounts.has(opt.label)) {
            optionCounts.set(opt.label, 0);
          }
        });

        source.forEach((response) => {
          const val = response.answers?.[question.questionId];
          if (val === undefined || val === null) return;

          if (Array.isArray(val)) {
            val.forEach((item) => {
              const label = resolveOptionLabel(item, response, question);
              if (label) {
                optionCounts.set(label, (optionCounts.get(label) || 0) + 1);
              }
            });
          } else {
            const label = resolveOptionLabel(val, response, question);
            if (label) {
              optionCounts.set(label, (optionCounts.get(label) || 0) + 1);
            }
          }
        });

        const totalSelections = Array.from(optionCounts.values()).reduce((acc, n) => acc + n, 0);
        byQuestion[question.questionId] = {
          answerCount,
          choiceResults: Array.from(optionCounts.entries()).map(([label, count]) => {
            const denominator = question.type === 'multiple_choice' ? answerCount : totalSelections;
            return {
              label,
              count,
              percentage: denominator > 0 ? (count / denominator) * 100 : 0,
            };
          }),
        };
        return;
      }

      if (question.type === 'rating_scale') {
        const distribution = [1, 2, 3, 4, 5].map((score) => ({ score, count: 0 }));
        const scores = answeredValues
          .map((value) => Number(value))
          .filter((score) => Number.isFinite(score) && score >= 1 && score <= 5);

        scores.forEach((score) => {
          const slot = distribution.find((entry) => entry.score === score);
          if (slot) slot.count += 1;
        });

        const total = scores.length;
        byQuestion[question.questionId] = {
          answerCount,
          ratingResults: {
            avg: total > 0 ? scores.reduce((acc, score) => acc + score, 0) / total : 0,
            distribution,
          },
        };
        return;
      }

      if (question.type === 'multiple_choice_grid' || question.type === 'checkbox_grid') {
        const allRows = getAllQuestionRows(question);

        const gridResults = allRows.map((row) => {
          const optionCounts = new Map<string, number>();
          (question.options || []).forEach((opt) => {
            if (opt.label) optionCounts.set(opt.label, 0);
          });
          (question.historicalOptions || []).forEach((opt) => {
            if (opt.label && !optionCounts.has(opt.label)) {
              optionCounts.set(opt.label, 0);
            }
          });

          let rowAnswerCount = 0;
          source.forEach((response) => {
            const val = response.answers?.[`${question.questionId}_${row.id}`];
            if (val === undefined || val === null) return;
            if (Array.isArray(val)) {
              if (val.length > 0) rowAnswerCount++;
              val.forEach((item) => {
                const label = resolveOptionLabel(item, response, question);
                if (label) optionCounts.set(label, (optionCounts.get(label) || 0) + 1);
              });
            } else if (String(val).trim().length > 0) {
              rowAnswerCount++;
              const label = resolveOptionLabel(val, response, question);
              if (label) optionCounts.set(label, (optionCounts.get(label) || 0) + 1);
            }
          });

          const totalSelections = Array.from(optionCounts.values()).reduce((acc, n) => acc + n, 0);
          const denominator = question.type === 'checkbox_grid' ? rowAnswerCount : totalSelections;

          return {
            rowId: row.id,
            rowLabel: row.label,
            choiceResults: Array.from(optionCounts.entries()).map(([label, count]) => ({
              label,
              count,
              percentage: denominator > 0 ? (count / denominator) * 100 : 0,
            })),
          };
        });

        const gridAnswerCount = source.filter((res) =>
          allRows.some((row) => {
            const val = res.answers?.[`${question.questionId}_${row.id}`];
            if (Array.isArray(val)) return val.length > 0;
            return val !== undefined && val !== null && String(val).trim().length > 0;
          })
        ).length;

        byQuestion[question.questionId] = {
          answerCount: gridAnswerCount,
          gridResults,
        };
        return;
      }

      const textResponses = answeredValues
        .map((value) => String(value))
        .filter((value) => value.trim());
      byQuestion[question.questionId] = {
        answerCount,
        textResponses,
      };
    });

    return byQuestion;
  }, [allDisplayQuestions, displayResponses, survey.questionResults]);

  const hasAnswerForQuestion = (response: SurveyResponseEntry, question: SurveyQuestion): boolean => {
    const answers = response.answers;
    if (!answers || typeof answers !== 'object') return false;
    if (question.type === 'multiple_choice_grid' || question.type === 'checkbox_grid') {
      const prefix = `${question.questionId}_`;
      return Object.keys(answers).some((key) => {
        if (!key.startsWith(prefix)) return false;
        const val = answers[key];
        return hasMeaningfulAnswerValue(val);
      });
    }
    const val = answers[question.questionId];
    return hasMeaningfulAnswerValue(val);
  };

  const getQuestionsForResponse = (response: SurveyResponseEntry): SurveyQuestion[] => {
    const activeQuestionIdSet = new Set((survey.questions || []).map((q) => q.questionId));
    return allDisplayQuestions.filter((q) => {
      if (activeQuestionIdSet.has(q.questionId)) return true;
      return hasAnswerForQuestion(response, q);
    });
  };

  const liveCompletionRate = useMemo(() => {
    if (displayResponses.length > 0) {
      let completeCount = 0;
      displayResponses.forEach((response) => {
        const questionsForResp = getQuestionsForResponse(response);
        if (questionsForResp.length === 0) return;
        const isComplete = questionsForResp.every((q) => hasAnswerForQuestion(response, q));
        if (isComplete) completeCount++;
      });
      return Math.round((completeCount / displayResponses.length) * 100);
    }
    if (typeof survey.completionRate === 'number') {
      return Math.round(survey.completionRate);
    }
    return null;
  }, [displayResponses, allDisplayQuestions, survey.completionRate, activeQuestions]);

  const completionStats = useMemo(() => {
    const invitedEmails = (survey.invitedEmails || [])
      .map((e) => String(e).trim().toLowerCase())
      .filter(Boolean);

    if (invitedEmails.length > 0) {
      const submittedEmailSet = new Set(
        displayResponses
          .map((r) => String(r.respondentId || '').trim().toLowerCase())
          .filter((id) => Boolean(id && id !== 'anonymous'))
      );
      const submittedCount = invitedEmails.filter((email) => submittedEmailSet.has(email)).length;
      const totalInvited = invitedEmails.length;
      const ratePercent = Math.round((submittedCount / totalInvited) * 100);

      return {
        label: 'Email Response',
        ratio: `${submittedCount} / ${totalInvited}`,
        percentage: `${ratePercent}%`,
      };
    }

    return {
      label: 'Email Response',
      ratio: null,
      percentage: typeof liveCompletionRate === 'number' ? `${liveCompletionRate}%` : '—',
    };
  }, [survey.invitedEmails, displayResponses, liveCompletionRate]);

  const formatAnswer = (response: SurveyResponseEntry, question: SurveyQuestion) => {
    const value = response.answers?.[question.questionId];

    if (question.type === 'multiple_choice_grid' || question.type === 'checkbox_grid') {
      const allRows = getAllQuestionRows(question);
      return allRows
        .map((row) => {
          const rowLabel = resolveRowLabel(row.id, response, question);
          const val = response.answers?.[`${question.questionId}_${row.id}`];
          if (Array.isArray(val)) {
            if (!val.length) return `${rowLabel}: No answer`;
            const mapped = val.map((v) => resolveOptionLabel(v, response, question)).join(', ');
            return `${rowLabel}: ${mapped}`;
          }
          if (!val || String(val).trim() === '') return `${rowLabel}: No answer`;
          const mapped = resolveOptionLabel(val, response, question);
          return `${rowLabel}: ${mapped}`;
        })
        .join(' | ');
    }

    if (value === undefined || value === null) return 'No answer';
    if (Array.isArray(value)) {
      if (!value.length) return 'No answer';
      return value.map((item) => resolveOptionLabel(item, response, question)).join(', ');
    }
    if (typeof value === 'string') {
      if (!value.trim()) return 'No answer';
      if (
        question.type === 'single_choice' ||
        question.type === 'multiple_choice' ||
        question.type === 'dropdown'
      ) {
        return resolveOptionLabel(value, response, question);
      }
      return value;
    }
    return String(value);
  };

  const downloadCsv = () => {
    const headers = [
      'responseNumber',
      'responseId',
      'submittedAt',
      'respondentId',
      ...allDisplayQuestions.map(
        (question, index) => `Q${index + 1}: ${question.text || `Question ${index + 1}`}`
      ),
    ];

    const rows: string[][] = [headers];

    if (displayResponses.length === 0) {
      rows.push(['', '', '', '', ...allDisplayQuestions.map(() => 'No responses yet')]);
    } else {
      displayResponses.forEach((response, index) => {
        rows.push([
          String(displayResponses.length - index),
          response.responseId,
          response.submittedAt || '',
          response.respondentId || 'anonymous',
          ...allDisplayQuestions.map((question) => formatAnswer(response, question)),
        ]);
      });
    }

    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${survey.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'survey'}-results.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-neutral-50 font-sans">
      {/* Header Bar */}
      <div className="bg-white border-b border-neutral-200 px-4 sm:px-6 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold hover:bg-neutral-100 transition-colors cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={loadResponses}
            className="p-1.5 border border-neutral-200 rounded hover:bg-neutral-50 text-neutral-600 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={downloadCsv}
            disabled={displayResponses.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-xs font-bold rounded transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Header Title Section */}
          <div className="space-y-1">
            <h1 className="text-2xl font-bold font-serif text-neutral-950">{survey.title}</h1>
            <p className="text-xs text-neutral-500">
              {formatDate(survey.startTime)} — {formatDate(survey.endTime)}
            </p>
            {survey.description && <p className="text-xs text-neutral-600 mt-1">{survey.description}</p>}
          </div>

          {/* 3 Top Summary Stat Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="border border-neutral-200 bg-white p-4 rounded text-center flex flex-col justify-center items-center shadow-xs">
              <div className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 leading-tight">
                {liveTotalResponses.toLocaleString()}
              </div>
              <div className="text-xs text-neutral-500 mt-1">Total Responses</div>
            </div>

            <div className="border border-neutral-200 bg-white p-4 rounded text-center flex flex-col justify-center items-center shadow-xs">
              {completionStats.ratio ? (
                <div className="flex items-baseline justify-center gap-1.5 leading-tight">
                  <span className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950">
                    {completionStats.ratio}
                  </span>
                  <span className="text-xs font-semibold text-neutral-500">
                    ({completionStats.percentage})
                  </span>
                </div>
              ) : (
                <div className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 leading-tight">
                  {completionStats.percentage}
                </div>
              )}
              <div className="text-xs text-neutral-500 mt-1">{completionStats.label}</div>
            </div>

            <div className="border border-neutral-200 bg-white p-4 rounded text-center flex flex-col justify-center items-center shadow-xs">
              <div className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 leading-tight">
                {allDisplayQuestions.length}
              </div>
              <div className="text-xs text-neutral-500 mt-1">Questions</div>
            </div>
          </div>

          {/* View Switcher Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveView('summary')}
              className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                activeView === 'summary'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Summary
            </button>
            <button
              onClick={() => setActiveView('responses')}
              className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                activeView === 'responses'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Responses
            </button>
          </div>

          {/* Tab 1: Summary */}
          {activeView === 'summary' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold font-serif text-neutral-900">Question Results</h2>

              {allDisplayQuestions.length === 0 ? (
                <div className="text-center py-12 text-neutral-400 border border-dashed border-neutral-200 rounded text-xs">
                  No questions found for this survey.
                </div>
              ) : (
                allDisplayQuestions.map((q) => {
                  const result = computedQuestionResults?.[q.questionId];
                  const choiceResults = result?.choiceResults;
                  const ratingResults = result?.ratingResults;
                  const textResults = result?.textResponses;
                  const gridResults = result?.gridResults;

                  const activeIdx = activeQuestions.findIndex((aq) => aq.questionId === q.questionId);
                  const isDeleted = activeIdx === -1;
                  const deletedIdx = isDeleted
                    ? allDisplayQuestions.filter((item, i) => {
                        const isItemDeleted = !activeQuestionIds.has(item.questionId);
                        const qIndex = allDisplayQuestions.findIndex(
                          (x) => x.questionId === q.questionId
                        );
                        return isItemDeleted && i <= qIndex;
                      }).length
                    : -1;

                  const qBadge = isDeleted ? `Deleted Question ${deletedIdx}` : `Q${activeIdx + 1}`;

                  const totalAnswers =
                    result?.answerCount ??
                    (choiceResults
                      ? choiceResults.reduce((acc: number, r: any) => acc + r.count, 0)
                      : ratingResults
                      ? ratingResults.distribution.reduce((acc: number, d: any) => acc + d.count, 0)
                      : textResults
                      ? textResults.length
                      : 0);

                  return (
                    <div
                      key={q.questionId}
                      className="bg-white border border-neutral-200 rounded p-6 space-y-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                              isDeleted
                                ? 'text-amber-800 bg-amber-50 border border-amber-200'
                                : 'text-neutral-400 bg-neutral-50'
                            }`}
                          >
                            {qBadge}
                          </span>
                          <h3 className="text-sm font-bold text-neutral-900 mt-1 leading-snug">
                            {q.text}
                          </h3>
                          {q.description && (
                            <p className="text-xs text-neutral-500 mt-0.5">{q.description}</p>
                          )}
                          <span className="text-[11px] text-neutral-400 block mt-1">
                            {QUESTION_TYPE_LABELS[q.type] ?? q.type.replace(/_/g, ' ')}
                            {q.required && !isDeleted && (
                              <span className="ml-1 text-red-500 font-medium">· Required</span>
                            )}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xl font-bold font-serif text-neutral-950">
                            {totalAnswers.toLocaleString()}
                          </div>
                          <div className="text-[11px] text-neutral-400">answers</div>
                        </div>
                      </div>

                      {choiceResults && <ChoiceResults results={choiceResults} />}
                      {ratingResults && <RatingResults results={ratingResults} />}
                      {textResults && <TextResults responses={textResults} />}
                      {gridResults && (
                        <div className="space-y-4 pt-1">
                          {gridResults.map((gr: any) => (
                            <div key={gr.rowId} className="border-t border-neutral-100 pt-3">
                              <h4 className="text-xs font-bold text-neutral-800 mb-1.5">{gr.rowLabel}</h4>
                              <ChoiceResults results={gr.choiceResults} />
                            </div>
                          ))}
                        </div>
                      )}

                      {!choiceResults && !ratingResults && !textResults && !gridResults && (
                        <p className="text-xs text-neutral-400 italic">No responses yet.</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Tab 2: Individual Responses */}
          {activeView === 'responses' && (
            <div className="bg-white border border-neutral-200 rounded overflow-hidden shadow-xs">
              <div className="overflow-x-auto max-h-[600px]">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-neutral-50 border-b border-neutral-200 sticky top-0 z-10">
                    <tr>
                      <th className="py-3 px-4 font-bold text-neutral-900 w-12 text-center">#</th>
                      <th className="py-3 px-4 font-bold text-neutral-900 whitespace-nowrap">Respondent</th>
                      <th className="py-3 px-4 font-bold text-neutral-900 whitespace-nowrap">Submitted At</th>
                      {allDisplayQuestions.map((q) => {
                        const activeIdx = activeQuestions.findIndex((aq) => aq.questionId === q.questionId);
                        const isDeleted = activeIdx === -1;
                        const deletedIdx = isDeleted
                          ? allDisplayQuestions.filter((item, i) => {
                              const isItemDeleted = !activeQuestionIds.has(item.questionId);
                              const qIndex = allDisplayQuestions.findIndex((x) => x.questionId === q.questionId);
                              return isItemDeleted && i <= qIndex;
                            }).length
                          : -1;
                        const qBadge = isDeleted ? `Deleted Question ${deletedIdx}` : `Q${activeIdx + 1}`;

                        return (
                          <th
                            key={q.questionId}
                            className="py-3 px-4 font-bold text-neutral-900 min-w-[220px] align-top"
                          >
                            <div className="flex items-center gap-1.5 mb-1">
                              <span
                                className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                                  isDeleted
                                    ? 'text-amber-800 bg-amber-50 border border-amber-200'
                                    : 'text-neutral-600 bg-neutral-100'
                                }`}
                              >
                                {qBadge}
                              </span>
                            </div>
                            <div className="font-semibold text-neutral-900 text-xs leading-snug whitespace-normal break-words">
                              {q.text}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {displayResponses.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3 + allDisplayQuestions.length}
                          className="py-8 text-center text-xs text-neutral-400"
                        >
                          No responses submitted yet.
                        </td>
                      </tr>
                    ) : (
                      displayResponses.map((response, responseIndex) => (
                        <tr key={response.responseId} className="hover:bg-neutral-50/60 transition-colors">
                          <td className="py-3 px-4 text-center font-mono text-[11px] text-neutral-400">
                            {displayResponses.length - responseIndex}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-neutral-700 whitespace-nowrap">
                            {response.respondentId || 'anonymous'}
                          </td>
                          <td className="py-3 px-4 text-neutral-500 whitespace-nowrap text-[11px]">
                            {formatDateTime(response.submittedAt)}
                          </td>
                          {allDisplayQuestions.map((question) => {
                            const formatted = formatAnswer(response, question);
                            const isNoAnswer = formatted === 'No answer';

                            return (
                              <td
                                key={`${response.responseId}_${question.questionId}`}
                                className={`py-3 px-4 text-[11px] ${
                                  isNoAnswer ? 'text-neutral-300 italic' : 'text-neutral-800 font-medium'
                                }`}
                              >
                                {formatted}
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
