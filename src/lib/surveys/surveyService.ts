import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { getDynamoDocClient } from '@/lib/db/dynamodb';
import {
  SurveyRecord,
  SurveyQuestion,
  SurveyOption,
  SurveyResponsePayload,
  QuestionValidation,
  SurveyQuestionResult,
  SurveyChoiceResult,
  validateAnswer,
} from './types';

const TABLE_PREFIX = process.env.AWS_DYNAMODB_TABLE_PREFIX || 'mynews';
export const SURVEYS_TABLE = process.env.AWS_DYNAMO_SURVEY_TABLE_NAME || `${TABLE_PREFIX}-surveys`;

// ─── In-Memory Store for Zero-Config / Development ───────────────────────────

const inMemorySurveys = new Map<string, SurveyRecord>();

function seedInitialSurveys() {
  if (inMemorySurveys.size > 0) return;

  const now = new Date();
  const sampleSurveyId = 'survey_audience_pulse';
  const oneMonthAhead = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const sampleSurvey: SurveyRecord = {
    surveyId: sampleSurveyId,
    title: 'Audience Pulse & Content Preferences Survey',
    description: 'Help us improve our investigative coverage and digital experience.',
    status: 'active',
    targetType: 'global',
    targetValues: [],
    startTime: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    endTime: oneMonthAhead,
    maxResponses: 500,
    collectEmails: true,
    createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    totalResponses: 3,
    questions: [
      {
        questionId: 'q_primary_topic',
        order: 1,
        type: 'single_choice',
        text: 'What is your primary reason for reading our news coverage?',
        description: 'Select the option that best describes your daily habits.',
        required: true,
        options: [
          { id: 'opt_investigative', label: 'Breaking investigative headlines' },
          { id: 'opt_technology', label: 'Technology & AI sector updates' },
          { id: 'opt_policy', label: 'Policy, economics & global trade' },
          { id: 'opt_opinion', label: 'In-depth opinion & guest essays' },
        ],
      },
      {
        questionId: 'q_satisfaction_rating',
        order: 2,
        type: 'rating_scale',
        text: 'How would you rate the overall quality and objectivity of our recent reporting?',
        description: '1 indicates lowest satisfaction, 5 indicates exceptional quality.',
        required: true,
      },
      {
        questionId: 'q_future_ideas',
        order: 3,
        type: 'paragraph',
        text: 'What topics or investigative areas would you like to see covered more?',
        description: 'Optional feedback for our editorial desk.',
        required: false,
        validation: {
          type: 'length',
          subType: 'max_length',
          max: 500,
          errorMessage: 'Response cannot exceed 500 characters',
        },
      },
    ],
    historicalQuestions: [
      {
        questionId: 'q_deleted_print_frequency',
        order: 4,
        type: 'single_choice',
        text: 'How frequently did you read our legacy print edition before transitioning to digital?',
        description: 'This question was archived after the initial survey wave.',
        required: false,
        options: [
          { id: 'opt_print_daily', label: 'Daily subscriber' },
          { id: 'opt_print_weekend', label: 'Weekend edition only' },
          { id: 'opt_print_occasional', label: 'Occasional newsstand reader' },
          { id: 'opt_print_never', label: 'Digital only / Never read print' },
        ],
      },
    ],
    responses: [
      {
        responseId: 'resp_demo_1',
        respondentId: 'alex.reader@example.com',
        submittedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        answers: {
          q_primary_topic: 'opt_investigative',
          q_satisfaction_rating: 5,
          q_deleted_print_frequency: 'opt_print_daily',
          q_future_ideas: 'Deep dives into clean energy and tech supply chains.',
        },
        questionLabels: {
          q_primary_topic: 'What is your primary reason for reading our news coverage?',
          q_satisfaction_rating: 'How would you rate the overall quality and objectivity of our recent reporting?',
          q_deleted_print_frequency: 'How frequently did you read our legacy print edition before transitioning to digital?',
          q_future_ideas: 'What topics or investigative areas would you like to see covered more?',
        },
        optionLabels: {
          opt_investigative: 'Breaking investigative headlines',
          opt_print_daily: 'Daily subscriber',
        },
      },
      {
        responseId: 'resp_demo_2',
        respondentId: 'sam.subscriber@example.com',
        submittedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        answers: {
          q_primary_topic: 'opt_technology',
          q_satisfaction_rating: 4,
          q_deleted_print_frequency: 'opt_print_weekend',
          q_future_ideas: 'More weekly charts and financial data visualisations.',
        },
        questionLabels: {
          q_primary_topic: 'What is your primary reason for reading our news coverage?',
          q_satisfaction_rating: 'How would you rate the overall quality and objectivity of our recent reporting?',
          q_deleted_print_frequency: 'How frequently did you read our legacy print edition before transitioning to digital?',
          q_future_ideas: 'What topics or investigative areas would you like to see covered more?',
        },
        optionLabels: {
          opt_technology: 'Technology & AI sector updates',
          opt_print_weekend: 'Weekend edition only',
        },
      },
      {
        responseId: 'resp_demo_3',
        respondentId: 'jordan.news@example.com',
        submittedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        answers: {
          q_primary_topic: 'opt_policy',
          q_satisfaction_rating: 5,
          q_future_ideas: 'Great work on international trade and diplomacy.',
        },
        questionLabels: {
          q_primary_topic: 'What is your primary reason for reading our news coverage?',
          q_satisfaction_rating: 'How would you rate the overall quality and objectivity of our recent reporting?',
          q_future_ideas: 'What topics or investigative areas would you like to see covered more?',
        },
        optionLabels: {
          opt_policy: 'Policy, economics & global trade',
        },
      },
    ],
    invitedEmails: [
      'alex.reader@example.com',
      'sam.subscriber@example.com',
      'jordan.news@example.com',
      'taylor.member@example.com',
      'morgan.digital@example.com',
    ],
  };

  inMemorySurveys.set(sampleSurveyId, sampleSurvey);
}

// ─── Normalization & Validation Helpers ──────────────────────────────────────

const ALLOWED_STATUSES = new Set(['draft', 'active', 'paused', 'closed']);
const ALLOWED_TARGET_TYPES = new Set(['global', 'category', 'article']);
const ALLOWED_QUESTION_TYPES = new Set([
  'single_choice',
  'multiple_choice',
  'dropdown',
  'multiple_choice_grid',
  'checkbox_grid',
  'rating_scale',
  'short_text',
  'paragraph',
]);

export function normalizeSurvey(input: Partial<SurveyRecord> = {}, existing?: SurveyRecord | null): SurveyRecord {
  const createdAt = existing?.createdAt || input.createdAt || new Date().toISOString();
  const updatedAt = new Date().toISOString();
  const surveyId = existing?.surveyId || input.surveyId || `survey_${crypto.randomUUID()}`;
  const status = String(input.status || existing?.status || 'draft').toLowerCase();
  const targetType = String(input.targetType || existing?.targetType || 'global').toLowerCase();

  // Merge embedded responses: never discard existing responses on update!
  const existingResponses = Array.isArray(existing?.responses) ? existing.responses : [];
  const inputResponses = Array.isArray(input.responses) ? input.responses : [];
  const responseMap = new Map<string, SurveyResponsePayload>();

  existingResponses.forEach((r, idx) => {
    const key = r.responseId || `resp_${idx}`;
    responseMap.set(key, r);
  });
  inputResponses.forEach((r, idx) => {
    const key = r.responseId || `resp_${idx}`;
    if (!responseMap.has(key)) {
      responseMap.set(key, r);
    }
  });
  const responses = Array.from(responseMap.values());

  const existingTotal = Number(existing?.totalResponses) || 0;
  const inputTotal = input.totalResponses !== undefined ? Number(input.totalResponses) : existingTotal;
  const totalResponses = Math.max(inputTotal, existingTotal, responses.length);

  // Merge historical questions & options
  const existingHistorical = Array.isArray(existing?.historicalQuestions) ? existing.historicalQuestions : [];
  const existingQuestions = Array.isArray(existing?.questions) ? existing.questions : [];
  const incomingQuestions = Array.isArray(input.questions) ? input.questions : [];
  const incomingHistorical = Array.isArray(input.historicalQuestions) ? input.historicalQuestions : [];

  const historicalMap = new Map<string, SurveyQuestion>();
  [...existingHistorical, ...incomingHistorical, ...existingQuestions].forEach((q) => {
    if (q && q.questionId) {
      historicalMap.set(q.questionId, normalizeQuestion(q));
    }
  });

  const activeQuestions = incomingQuestions.length > 0 ? incomingQuestions : existingQuestions;

  const questions = activeQuestions.map((q, idx) => {
    const historicalQ = historicalMap.get(q.questionId);
    const combinedOptionsMap = new Map<string, SurveyOption>();
    (historicalQ?.historicalOptions || []).forEach((opt) => combinedOptionsMap.set(opt.id, opt));
    (historicalQ?.options || []).forEach((opt) => combinedOptionsMap.set(opt.id, opt));
    (q.options || []).forEach((opt) => combinedOptionsMap.set(opt.id, opt));

    const combinedRowsMap = new Map<string, SurveyOption>();
    (historicalQ?.historicalRows || []).forEach((r) => combinedRowsMap.set(r.id, r));
    (historicalQ?.rows || []).forEach((r) => combinedRowsMap.set(r.id, r));
    (q.rows || []).forEach((r) => combinedRowsMap.set(r.id, r));

    const normalized = normalizeQuestion(q, idx);
    const enriched: SurveyQuestion = {
      ...normalized,
      historicalOptions: Array.from(combinedOptionsMap.values()),
      historicalRows: Array.from(combinedRowsMap.values()),
    };
    historicalMap.set(q.questionId, enriched);
    return enriched;
  });

  const historicalQuestions = Array.from(historicalMap.values());

  const existingInvited = Array.isArray(existing?.invitedEmails) ? existing.invitedEmails : [];
  const inputInvited = Array.isArray(input.invitedEmails) ? input.invitedEmails : [];
  const invitedEmails = [...new Set([...existingInvited, ...inputInvited].map((e) => String(e || '').trim().toLowerCase()))].filter(Boolean);

  return {
    surveyId,
    title: String(input.title ?? existing?.title ?? '').trim(),
    description: String(input.description ?? existing?.description ?? '').trim(),
    status: ALLOWED_STATUSES.has(status) ? (status as any) : 'draft',
    targetType: ALLOWED_TARGET_TYPES.has(targetType) ? (targetType as any) : 'global',
    targetValues: Array.isArray(input.targetValues) ? input.targetValues.map((t) => String(t).trim()).filter(Boolean) : (existing?.targetValues || []),
    startTime: input.startTime ?? existing?.startTime ?? '',
    endTime: input.endTime ?? existing?.endTime ?? '',
    maxResponses: input.maxResponses !== undefined ? (input.maxResponses ? Number(input.maxResponses) : null) : (existing?.maxResponses ?? null),
    collectEmails: Boolean(input.collectEmails ?? existing?.collectEmails ?? false),
    createdAt,
    updatedAt,
    questions,
    historicalQuestions,
    totalResponses,
    responses,
    invitedEmails,
    publishedUrl: input.publishedUrl || existing?.publishedUrl || undefined,
  };
}

function normalizeQuestion(q: Partial<SurveyQuestion> = {}, index = 0): SurveyQuestion {
  const type = String(q.type || 'single_choice').toLowerCase();
  const normalizedType = ALLOWED_QUESTION_TYPES.has(type) ? (type as any) : 'single_choice';

  const options = Array.isArray(q.options)
    ? q.options
        .map((opt) => ({
          id: String(opt?.id || crypto.randomUUID()),
          label: String(opt?.label || '').trim(),
        }))
        .filter((opt) => opt.label.length > 0)
    : undefined;

  const rows = Array.isArray(q.rows)
    ? q.rows
        .map((r) => ({
          id: String(r?.id || crypto.randomUUID()),
          label: String(r?.label || '').trim(),
        }))
        .filter((r) => r.label.length > 0)
    : undefined;

  const question: SurveyQuestion = {
    questionId: String(q.questionId || `q_${crypto.randomUUID().slice(0, 8)}`),
    order: Number(q.order) || index + 1,
    type: normalizedType,
    text: String(q.text || '').trim(),
    description: String(q.description || '').trim(),
    required: Boolean(q.required),
    ...(options && options.length > 0 ? { options } : {}),
    ...(rows && rows.length > 0 ? { rows } : {}),
  };

  if (q.validation && typeof q.validation === 'object') {
    const v = q.validation;
    question.validation = {
      type: v.type,
      ...(v.subType ? { subType: v.subType } : {}),
      ...(v.min !== undefined && v.min !== null && !isNaN(Number(v.min)) ? { min: Number(v.min) } : {}),
      ...(v.max !== undefined && v.max !== null && !isNaN(Number(v.max)) ? { max: Number(v.max) } : {}),
      ...(v.regex ? { regex: String(v.regex) } : {}),
      ...(v.errorMessage ? { errorMessage: String(v.errorMessage).trim() } : {}),
    };
  }

  return question;
}

export function validateSurveyDefinition(survey: SurveyRecord): string | null {
  if (!survey.title) return 'Survey title is required';
  if (!survey.startTime) return 'Start date/time is required';
  if (!survey.endTime) return 'End date/time is required';

  const start = new Date(survey.startTime);
  const end = new Date(survey.endTime);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return 'Start and end times must be valid dates';
  }
  if (start >= end) {
    return 'End date/time must be strictly after start date/time';
  }
  if (survey.targetType !== 'global' && survey.targetValues.length === 0) {
    return 'Target values (categories or story slugs) are required for non-global surveys';
  }
  if (survey.maxResponses !== null && (!Number.isInteger(survey.maxResponses) || survey.maxResponses < 1)) {
    return 'Max responses must be a positive integer';
  }

  return null;
}

export function resolveSurveyStatus(survey: SurveyRecord): SurveyRecord {
  const now = new Date();
  let status = survey.status;

  // Active status automatically converts to closed when end time is reached or max responses hit
  if (status === 'active') {
    if (survey.endTime) {
      const end = new Date(survey.endTime);
      if (!isNaN(end.getTime()) && end < now) {
        status = 'closed';
      }
    }
    if (survey.maxResponses && survey.totalResponses >= survey.maxResponses) {
      status = 'closed';
    }
  }

  return { ...survey, status };
}

// ─── Results Aggregation Engine ──────────────────────────────────────────────

export function calculateSurveyResults(survey: SurveyRecord): Record<string, SurveyQuestionResult> {
  const responses = Array.isArray(survey.responses) ? survey.responses : [];
  const allQuestions = [...(survey.questions || []), ...(survey.historicalQuestions || [])];
  const questionMap = new Map<string, SurveyQuestion>();
  allQuestions.forEach((q) => {
    if (q?.questionId) questionMap.set(q.questionId, q);
  });

  const results: Record<string, SurveyQuestionResult> = {};

  questionMap.forEach((question, qId) => {
    const qType = question.type;
    const allOptions = [...(question.options || []), ...(question.historicalOptions || [])];
    const allRows = [...(question.rows || []), ...(question.historicalRows || [])];

    const optionLabelMap = new Map<string, string>();
    allOptions.forEach((opt) => optionLabelMap.set(opt.id, opt.label));

    let answerCount = 0;

    if (qType === 'single_choice' || qType === 'dropdown') {
      const counts: Record<string, number> = {};
      allOptions.forEach((opt) => {
        counts[opt.id] = 0;
      });

      responses.forEach((r) => {
        const val = r.answers?.[qId];
        if (val && typeof val === 'string') {
          answerCount++;
          counts[val] = (counts[val] || 0) + 1;
        }
      });

      const choiceResults: SurveyChoiceResult[] = allOptions.map((opt) => {
        const count = counts[opt.id] || 0;
        const percentage = answerCount > 0 ? (count / answerCount) * 100 : 0;
        return { label: opt.label, count, percentage };
      });

      results[qId] = { answerCount, choiceResults };
    } else if (qType === 'multiple_choice') {
      const counts: Record<string, number> = {};
      allOptions.forEach((opt) => {
        counts[opt.id] = 0;
      });

      responses.forEach((r) => {
        const val = r.answers?.[qId];
        if (Array.isArray(val) && val.length > 0) {
          answerCount++;
          val.forEach((optId) => {
            if (counts[optId] !== undefined) counts[optId] += 1;
            else counts[optId] = 1;
          });
        }
      });

      const choiceResults: SurveyChoiceResult[] = allOptions.map((opt) => {
        const count = counts[opt.id] || 0;
        const percentage = answerCount > 0 ? (count / answerCount) * 100 : 0;
        return { label: opt.label, count, percentage };
      });

      results[qId] = { answerCount, choiceResults };
    } else if (qType === 'rating_scale') {
      const distMap: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      let sum = 0;

      responses.forEach((r) => {
        const val = Number(r.answers?.[qId]);
        if (val >= 1 && val <= 5) {
          answerCount++;
          distMap[val] = (distMap[val] || 0) + 1;
          sum += val;
        }
      });

      const avg = answerCount > 0 ? Number((sum / answerCount).toFixed(1)) : 0;
      const distribution = [1, 2, 3, 4, 5].map((score) => ({
        score,
        count: distMap[score] || 0,
      }));

      results[qId] = {
        answerCount,
        ratingResults: { avg, distribution },
      };
    } else if (qType === 'short_text' || qType === 'paragraph') {
      const textResponses: string[] = [];

      responses.forEach((r) => {
        const val = String(r.answers?.[qId] || '').trim();
        if (val.length > 0) {
          answerCount++;
          textResponses.push(val);
        }
      });

      results[qId] = { answerCount, textResponses };
    } else if (qType === 'multiple_choice_grid' || qType === 'checkbox_grid') {
      const gridResults = allRows.map((row) => {
        const rowCounts: Record<string, number> = {};
        allOptions.forEach((opt) => {
          rowCounts[opt.id] = 0;
        });

        let rowAnswerCount = 0;

        responses.forEach((r) => {
          const gridAnswers = (r.answers?.[qId] && typeof r.answers[qId] === 'object') ? (r.answers[qId] as Record<string, unknown>) : undefined;
          const rowVal = gridAnswers?.[row.id];
          if (rowVal) {
            if (Array.isArray(rowVal)) {
              if (rowVal.length > 0) rowAnswerCount++;
              rowVal.forEach((optId) => {
                const optKey = String(optId);
                rowCounts[optKey] = (rowCounts[optKey] || 0) + 1;
              });
            } else if (typeof rowVal === 'string' && rowVal.length > 0) {
              rowAnswerCount++;
              rowCounts[rowVal] = (rowCounts[rowVal] || 0) + 1;
            }
          }
        });

        const choiceResults: SurveyChoiceResult[] = allOptions.map((opt) => {
          const count = rowCounts[opt.id] || 0;
          const percentage = rowAnswerCount > 0 ? (count / rowAnswerCount) * 100 : 0;
          return { label: opt.label, count, percentage };
        });

        return {
          rowId: row.id,
          rowLabel: row.label,
          choiceResults,
        };
      });

      responses.forEach((r) => {
        const val = r.answers?.[qId];
        if (val && typeof val === 'object' && Object.keys(val).length > 0) {
          answerCount++;
        }
      });

      results[qId] = { answerCount, gridResults };
    }
  });

  return results;
}

// ─── Database Operations (DynamoDB with In-Memory fallback) ───────────────────

export const surveyService = {
  async getSurveys(): Promise<SurveyRecord[]> {
    seedInitialSurveys();
    const docClient = getDynamoDocClient();

    if (!docClient) {
      const list = Array.from(inMemorySurveys.values()).map(resolveSurveyStatus);
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    try {
      const res = await docClient.send(new ScanCommand({ TableName: SURVEYS_TABLE }));
      const items = (res.Items as SurveyRecord[]) || [];
      const normalized = items.map((s) => resolveSurveyStatus(normalizeSurvey(s, s)));
      return normalized.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (err: any) {
      console.warn('[DynamoDB] getSurveys fallback to memory:', err?.message || err);
      const list = Array.from(inMemorySurveys.values()).map(resolveSurveyStatus);
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  },

  async getSurveyById(surveyId: string): Promise<SurveyRecord | null> {
    seedInitialSurveys();
    const docClient = getDynamoDocClient();

    if (!docClient) {
      const item = inMemorySurveys.get(surveyId);
      return item ? resolveSurveyStatus(item) : null;
    }

    try {
      const res = await docClient.send(
        new GetCommand({
          TableName: SURVEYS_TABLE,
          Key: { surveyId },
        })
      );
      if (!res.Item) return null;
      return resolveSurveyStatus(normalizeSurvey(res.Item as SurveyRecord, res.Item as SurveyRecord));
    } catch (err: any) {
      console.warn(`[DynamoDB] getSurveyById(${surveyId}) fallback:`, err?.message || err);
      const item = inMemorySurveys.get(surveyId);
      return item ? resolveSurveyStatus(item) : null;
    }
  },

  async createSurvey(input: Partial<SurveyRecord>): Promise<SurveyRecord> {
    seedInitialSurveys();
    const survey = normalizeSurvey(input);
    const validationError = validateSurveyDefinition(survey);
    if (validationError) {
      throw new Error(validationError);
    }

    const docClient = getDynamoDocClient();
    if (!docClient) {
      inMemorySurveys.set(survey.surveyId, survey);
      return resolveSurveyStatus(survey);
    }

    await docClient.send(
      new PutCommand({
        TableName: SURVEYS_TABLE,
        Item: survey,
        ConditionExpression: 'attribute_not_exists(surveyId)',
      })
    );

    return resolveSurveyStatus(survey);
  },

  async updateSurvey(input: Partial<SurveyRecord> & { surveyId: string }): Promise<SurveyRecord> {
    seedInitialSurveys();
    const { surveyId } = input;
    if (!surveyId) throw new Error('surveyId is required for updates');

    const existing = await this.getSurveyById(surveyId);
    if (!existing) throw new Error('Survey not found');

    const updated = normalizeSurvey(input, existing);
    const validationError = validateSurveyDefinition(updated);
    if (validationError) throw new Error(validationError);

    const docClient = getDynamoDocClient();
    if (!docClient) {
      inMemorySurveys.set(surveyId, updated);
      return resolveSurveyStatus(updated);
    }

    await docClient.send(
      new PutCommand({
        TableName: SURVEYS_TABLE,
        Item: updated,
      })
    );

    return resolveSurveyStatus(updated);
  },

  async deleteSurvey(surveyId: string): Promise<boolean> {
    seedInitialSurveys();
    const docClient = getDynamoDocClient();

    if (!docClient) {
      const existed = inMemorySurveys.delete(surveyId);
      return existed;
    }

    try {
      await docClient.send(
        new DeleteCommand({
          TableName: SURVEYS_TABLE,
          Key: { surveyId },
        })
      );
      return true;
    } catch (err: any) {
      console.warn(`[DynamoDB] deleteSurvey(${surveyId}) failed:`, err?.message || err);
      return false;
    }
  },

  async submitResponse(
    surveyId: string,
    answers: Record<string, any>,
    respondentId = 'anonymous'
  ): Promise<{ responseId: string; totalResponses: number }> {
    seedInitialSurveys();
    const survey = await this.getSurveyById(surveyId);
    if (!survey) throw new Error('Survey not found');

    const resolved = resolveSurveyStatus(survey);
    if (resolved.status !== 'active') {
      throw new Error(`Survey is currently ${resolved.status} and not accepting responses`);
    }

    const now = new Date();
    if (survey.startTime && new Date(survey.startTime) > now) {
      throw new Error('Survey has not started yet');
    }
    if (survey.endTime && new Date(survey.endTime) < now) {
      throw new Error('Survey has ended');
    }
    if (survey.maxResponses && survey.totalResponses >= survey.maxResponses) {
      throw new Error('Survey response limit reached');
    }

    // Check individual question validations
    if (Array.isArray(survey.questions)) {
      for (const q of survey.questions) {
        if (q.required && (answers[q.questionId] === undefined || answers[q.questionId] === '' || (Array.isArray(answers[q.questionId]) && answers[q.questionId].length === 0))) {
          throw new Error(`"${q.text}" is a required question`);
        }
        if (q.validation && answers[q.questionId] !== undefined) {
          const val = answers[q.questionId];
          if (Array.isArray(val)) {
            for (const item of val) {
              const err = validateAnswer(item, q.validation);
              if (err) throw new Error(err);
            }
          } else {
            const err = validateAnswer(val, q.validation);
            if (err) throw new Error(err);
          }
        }
      }
    }

    const responseId = `resp_${crypto.randomUUID().slice(0, 10)}`;
    const submittedAt = new Date().toISOString();

    const responsePayload: SurveyResponsePayload = {
      responseId,
      respondentId,
      submittedAt,
      answers,
    };

    const docClient = getDynamoDocClient();
    if (!docClient) {
      const existingSurvey = inMemorySurveys.get(surveyId) || survey;
      const responses = existingSurvey.responses || [];
      responses.push(responsePayload);
      existingSurvey.responses = responses;
      existingSurvey.totalResponses = responses.length;
      existingSurvey.updatedAt = submittedAt;
      inMemorySurveys.set(surveyId, existingSurvey);
      return { responseId, totalResponses: existingSurvey.totalResponses };
    }

    // Atomic update in DynamoDB (list_append + counter increment)
    await docClient.send(
      new UpdateCommand({
        TableName: SURVEYS_TABLE,
        Key: { surveyId },
        UpdateExpression:
          'SET totalResponses = if_not_exists(totalResponses, :zero) + :one, updatedAt = :now, responses = list_append(if_not_exists(responses, :emptyResponses), :newResponses)',
        ExpressionAttributeValues: {
          ':zero': 0,
          ':one': 1,
          ':now': submittedAt,
          ':emptyResponses': [],
          ':newResponses': [responsePayload],
        },
      })
    );

    return { responseId, totalResponses: (survey.totalResponses || 0) + 1 };
  },

  async addInvitedEmails(surveyId: string, emails: string[]): Promise<string[]> {
    seedInitialSurveys();
    const unique = [...new Set(emails.map((e) => e.trim().toLowerCase()))].filter(Boolean);
    if (unique.length === 0) return [];

    const survey = await this.getSurveyById(surveyId);
    if (!survey) throw new Error('Survey not found');

    const updatedInvited = [...new Set([...(survey.invitedEmails || []), ...unique])];

    const docClient = getDynamoDocClient();
    if (!docClient) {
      survey.invitedEmails = updatedInvited;
      survey.updatedAt = new Date().toISOString();
      inMemorySurveys.set(surveyId, survey);
      return updatedInvited;
    }

    await docClient.send(
      new UpdateCommand({
        TableName: SURVEYS_TABLE,
        Key: { surveyId },
        UpdateExpression: 'SET invitedEmails = :invited, updatedAt = :now',
        ExpressionAttributeValues: {
          ':invited': updatedInvited,
          ':now': new Date().toISOString(),
        },
      })
    );

    return updatedInvited;
  },
};
