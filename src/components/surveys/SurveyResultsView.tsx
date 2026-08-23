'use client';

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Download,
  BarChart3,
  ListFilter,
  Users,
  Clock,
  Star,
  RefreshCw,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { SurveyRecord, SurveyQuestion, QUESTION_TYPE_LABELS } from '@/lib/surveys/types';
import { fetchSurveyResponses } from './api';

interface SurveyResultsViewProps {
  survey: SurveyRecord;
  onBack: () => void;
}

export default function SurveyResultsView({ survey, onBack }: SurveyResultsViewProps) {
  const [loading, setLoading] = useState(true);
  const [responses, setResponses] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<Record<string, any>>({});
  const [activeTab, setActiveTab] = useState<'analytics' | 'individual'>('analytics');
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchSurveyResponses(survey.surveyId);
      setResponses(data.responses || []);
      setAnalytics(data.analytics || {});
    } catch (err) {
      console.error('Failed to load survey responses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [survey.surveyId]);

  const allQuestions = [...(survey.questions || []), ...(survey.historicalQuestions || [])];

  const exportToCSV = () => {
    if (responses.length === 0) return;

    const headers = ['Response ID', 'Respondent', 'Submitted At'];
    survey.questions.forEach((q) => {
      headers.push(`"${q.text.replace(/"/g, '""')}"`);
    });

    const rows = responses.map((r) => {
      const row = [r.responseId || '', r.respondentId || 'anonymous', r.submittedAt || ''];
      survey.questions.forEach((q) => {
        const val = r.answers?.[q.questionId];
        let valStr = '';
        if (Array.isArray(val)) {
          valStr = val
            .map((optId) => {
              const opt = q.options?.find((o) => o.id === optId);
              return opt ? opt.label : optId;
            })
            .join('; ');
        } else if (typeof val === 'object' && val !== null) {
          valStr = JSON.stringify(val);
        } else {
          const opt = q.options?.find((o) => o.id === val);
          valStr = opt ? opt.label : String(val ?? '');
        }
        row.push(`"${valStr.replace(/"/g, '""')}"`);
      });
      return row.join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${survey.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_responses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors text-neutral-600 hover:text-neutral-950 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-neutral-950 font-serif tracking-tight">{survey.title}</h2>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  survey.status === 'active'
                    ? 'bg-neutral-950 text-white'
                    : 'bg-neutral-100 text-neutral-600 border border-neutral-200'
                }`}
              >
                {survey.status}
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">Analytics &amp; Submissions Report</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-1.5 px-3 py-2 border border-neutral-200 rounded-lg hover:bg-neutral-100 text-xs font-semibold text-neutral-700 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={exportToCSV}
            disabled={responses.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-200 text-white disabled:text-neutral-400 text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-neutral-200 rounded-xl">
          <p className="text-[11px] uppercase tracking-wider text-neutral-400 font-bold">Total Submissions</p>
          <p className="text-2xl font-bold text-neutral-950 font-serif mt-1">{responses.length}</p>
          <p className="text-[11px] text-neutral-500 mt-1">
            {survey.maxResponses ? `Max cap: ${survey.maxResponses}` : 'No submission cap'}
          </p>
        </div>

        <div className="p-4 bg-white border border-neutral-200 rounded-xl">
          <p className="text-[11px] uppercase tracking-wider text-neutral-400 font-bold">Target Audience</p>
          <p className="text-lg font-bold text-neutral-950 capitalize mt-1 font-serif">{survey.targetType}</p>
          <p className="text-[11px] text-neutral-500 mt-1">
            {survey.targetValues.length > 0 ? survey.targetValues.join(', ') : 'Global publication'}
          </p>
        </div>

        <div className="p-4 bg-white border border-neutral-200 rounded-xl">
          <p className="text-[11px] uppercase tracking-wider text-neutral-400 font-bold">Invited Readers</p>
          <p className="text-2xl font-bold text-neutral-950 font-serif mt-1">
            {survey.invitedEmails?.length || 0}
          </p>
          <p className="text-[11px] text-neutral-500 mt-1">Email invitations sent</p>
        </div>

        <div className="p-4 bg-white border border-neutral-200 rounded-xl">
          <p className="text-[11px] uppercase tracking-wider text-neutral-400 font-bold">Active Schedule</p>
          <p className="text-xs font-semibold text-neutral-900 mt-1">
            {new Date(survey.startTime).toLocaleDateString()} &rarr; {new Date(survey.endTime).toLocaleDateString()}
          </p>
          <p className="text-[11px] text-neutral-500 mt-1">Automatic closing window</p>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-4 border-b border-neutral-200">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${
            activeTab === 'analytics'
              ? 'border-neutral-950 text-neutral-950'
              : 'border-transparent text-neutral-400 hover:text-neutral-700'
          }`}
        >
          <span className="flex items-center gap-2">
            <BarChart3 className="w-3.5 h-3.5" />
            Aggregated Analytics
          </span>
        </button>
        <button
          onClick={() => setActiveTab('individual')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${
            activeTab === 'individual'
              ? 'border-neutral-950 text-neutral-950'
              : 'border-transparent text-neutral-400 hover:text-neutral-700'
          }`}
        >
          <span className="flex items-center gap-2">
            <ListFilter className="w-3.5 h-3.5" />
            Individual Submissions ({responses.length})
          </span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'analytics' ? (
        <div className="space-y-6">
          {survey.questions.map((question, qIdx) => {
            const result = analytics[question.questionId];
            const answerCount = result?.answerCount || 0;

            return (
              <div key={question.questionId} className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold text-neutral-400">
                      Question {qIdx + 1} &bull; {QUESTION_TYPE_LABELS[question.type]}
                    </span>
                    <h3 className="text-sm font-bold text-neutral-950 mt-0.5">{question.text}</h3>
                    {question.description && (
                      <p className="text-xs text-neutral-500 mt-0.5">{question.description}</p>
                    )}
                  </div>
                  <span className="px-2 py-1 bg-neutral-50 border border-neutral-100 rounded text-[11px] text-neutral-500 shrink-0 font-mono">
                    {answerCount} {answerCount === 1 ? 'response' : 'responses'}
                  </span>
                </div>

                {/* Question Type Breakdown Visualizers */}
                {(question.type === 'single_choice' ||
                  question.type === 'multiple_choice' ||
                  question.type === 'dropdown') && (
                  <div className="space-y-3 pt-2">
                    {(result?.choiceResults || []).map((choice: any, cIdx: number) => (
                      <div key={cIdx} className="space-y-1">
                        <div className="flex justify-between text-xs text-neutral-700">
                          <span className="font-medium">{choice.label}</span>
                          <span className="font-mono text-neutral-500">
                            {choice.percentage.toFixed(1)}% ({choice.count})
                          </span>
                        </div>
                        <div className="w-full bg-neutral-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-neutral-950 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(choice.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {question.type === 'rating_scale' && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold font-serif text-neutral-950">
                        {result?.ratingResults?.avg || '0.0'}
                      </span>
                      <span className="text-xs text-neutral-400">/ 5.0 Average Score</span>
                    </div>

                    <div className="space-y-2">
                      {(result?.ratingResults?.distribution || []).map((item: any) => {
                        const pct = answerCount > 0 ? (item.count / answerCount) * 100 : 0;
                        return (
                          <div key={item.score} className="flex items-center gap-3 text-xs">
                            <span className="w-4 font-bold text-neutral-700 text-right">{item.score}</span>
                            <div className="flex-1 bg-neutral-100 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-neutral-950 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-12 text-right font-mono text-neutral-400">{item.count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(question.type === 'short_text' || question.type === 'paragraph') && (
                  <div className="space-y-2 pt-2 max-h-60 overflow-y-auto pr-2">
                    {(result?.textResponses || []).length > 0 ? (
                      result.textResponses.map((text: string, tIdx: number) => (
                        <div
                          key={tIdx}
                          className="p-3 bg-neutral-50 rounded-lg border border-neutral-100 text-xs text-neutral-800 italic"
                        >
                          &ldquo;{text}&rdquo;
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-neutral-400 italic">No text responses submitted yet.</p>
                    )}
                  </div>
                )}

                {(question.type === 'multiple_choice_grid' || question.type === 'checkbox_grid') && (
                  <div className="overflow-x-auto pt-2">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50">
                          <th className="py-2 px-3 font-semibold text-neutral-700">Row</th>
                          {(question.options || []).map((opt) => (
                            <th key={opt.id} className="py-2 px-3 font-semibold text-neutral-700 text-center">
                              {opt.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(result?.gridResults || []).map((rowResult: any) => (
                          <tr key={rowResult.rowId} className="border-b border-neutral-100">
                            <td className="py-2 px-3 font-medium text-neutral-900">{rowResult.rowLabel}</td>
                            {(rowResult.choiceResults || []).map((c: any, ci: number) => (
                              <td key={ci} className="py-2 px-3 text-center font-mono text-neutral-600">
                                {c.count} ({c.percentage.toFixed(0)}%)
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-neutral-100 flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="Search respondent or answers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-950 font-sans"
              />
            </div>
            <span className="text-xs text-neutral-500 font-mono">{responses.length} total entries</span>
          </div>

          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-50 border-b border-neutral-200 sticky top-0">
                <tr>
                  <th className="py-3 px-4 font-bold text-neutral-900 uppercase tracking-wider text-[10px]">
                    Respondent
                  </th>
                  <th className="py-3 px-4 font-bold text-neutral-900 uppercase tracking-wider text-[10px]">
                    Date / Time
                  </th>
                  {survey.questions.map((q) => (
                    <th
                      key={q.questionId}
                      className="py-3 px-4 font-bold text-neutral-900 uppercase tracking-wider text-[10px] min-w-[160px]"
                    >
                      {q.text}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {responses
                  .filter((r) => {
                    if (!searchQuery) return true;
                    const q = searchQuery.toLowerCase();
                    const respStr = JSON.stringify(r).toLowerCase();
                    return respStr.includes(q);
                  })
                  .map((response, rIdx) => (
                    <tr key={rIdx} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="py-3 px-4 font-mono text-neutral-600 text-[11px]">
                        {response.respondentId || 'anonymous'}
                      </td>
                      <td className="py-3 px-4 text-neutral-500 whitespace-nowrap text-[11px]">
                        {response.submittedAt ? new Date(response.submittedAt).toLocaleString() : 'N/A'}
                      </td>
                      {survey.questions.map((q) => {
                        const val = response.answers?.[q.questionId];
                        let display = '-';
                        if (Array.isArray(val)) {
                          display = val
                            .map((optId) => q.options?.find((o) => o.id === optId)?.label || optId)
                            .join(', ');
                        } else if (typeof val === 'object' && val !== null) {
                          display = Object.entries(val)
                            .map(([rowId, choiceId]) => {
                              const row = q.rows?.find((r) => r.id === rowId)?.label || rowId;
                              const choice = q.options?.find((o) => o.id === choiceId)?.label || choiceId;
                              return `${row}: ${choice}`;
                            })
                            .join(' | ');
                        } else if (val !== undefined && val !== null && String(val).trim().length > 0) {
                          const opt = q.options?.find((o) => o.id === val);
                          display = opt ? opt.label : String(val);
                        }

                        return (
                          <td key={q.questionId} className="py-3 px-4 text-neutral-800 text-[11px]">
                            {display}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
