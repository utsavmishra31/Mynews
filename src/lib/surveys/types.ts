export type SurveyStatus = 'draft' | 'active' | 'paused' | 'closed';
export type SurveyTargetType = 'global' | 'category' | 'article';

export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'dropdown'
  | 'multiple_choice_grid'
  | 'checkbox_grid'
  | 'rating_scale'
  | 'short_text'
  | 'paragraph';

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: 'Multiple Choice',
  multiple_choice: 'Checkboxes',
  dropdown: 'Dropdown',
  multiple_choice_grid: 'Multiple Choice Grid',
  checkbox_grid: 'Checkbox Grid',
  rating_scale: 'Linear Rating (1-5)',
  short_text: 'Short Answer',
  paragraph: 'Paragraph',
};

export interface SurveyOption {
  id: string;
  label: string;
}

export type ValidationType = 'email' | 'phone' | 'number' | 'length' | 'regex';
export type NumberValidationSubType = 'is_number' | 'greater_than' | 'less_than' | 'between';
export type LengthValidationSubType = 'min_length' | 'max_length';
export type RegexValidationSubType = 'matches' | 'contains' | 'not_contains';

export interface QuestionValidation {
  type: ValidationType;
  subType?: NumberValidationSubType | LengthValidationSubType | RegexValidationSubType;
  min?: number;
  max?: number;
  regex?: string;
  errorMessage?: string;
}

export interface SurveyQuestion {
  questionId: string;
  order: number;
  type: QuestionType;
  text: string;
  description?: string;
  required: boolean;
  options?: SurveyOption[];
  rows?: SurveyOption[];
  historicalOptions?: SurveyOption[];
  historicalRows?: SurveyOption[];
  validation?: QuestionValidation;
}

export interface SurveyResponsePayload {
  responseId: string;
  respondentId?: string;
  submittedAt: string;
  answers: Record<string, unknown>;
  questionLabels?: Record<string, string>;
  optionLabels?: Record<string, string>;
  rowLabels?: Record<string, string>;
}

export interface SurveyChoiceResult {
  label: string;
  count: number;
  percentage: number;
}

export interface SurveyRatingResult {
  avg: number;
  distribution: Array<{ score: number; count: number }>;
}

export interface SurveyQuestionResult {
  answerCount?: number;
  choiceResults?: SurveyChoiceResult[];
  ratingResults?: SurveyRatingResult;
  textResponses?: string[];
  gridResults?: { rowId: string; rowLabel: string; choiceResults: SurveyChoiceResult[] }[];
}

export interface SurveyRecord {
  surveyId: string;
  title: string;
  description: string;
  status: SurveyStatus;
  targetType: SurveyTargetType;
  targetValues: string[];
  startTime: string;
  endTime: string;
  maxResponses: number | null;
  collectEmails?: boolean;
  createdAt: string;
  updatedAt: string;
  questions: SurveyQuestion[];
  historicalQuestions?: SurveyQuestion[];
  totalResponses: number;
  responses?: SurveyResponsePayload[];
  invitedEmails?: string[];
  publishedUrl?: string;
  completionRate?: number | null;
  questionResults?: Record<string, SurveyQuestionResult>;
}

export function validateAnswer(answer: unknown, validation?: QuestionValidation): string | null {
  if (!validation || answer === undefined || answer === null) return null;
  const valStr = String(answer).trim();
  if (valStr.length === 0) return null;

  const { type, subType, min, max, regex, errorMessage } = validation;

  if (type === 'email') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(valStr)) return errorMessage || 'Please enter a valid email address';
  } else if (type === 'phone') {
    const phoneRegex = /^\+?[\d\s\-()]{7,20}$/;
    if (!phoneRegex.test(valStr)) return errorMessage || 'Please enter a valid phone number';
  } else if (type === 'number') {
    const num = Number(valStr);
    if (isNaN(num) || !isFinite(num)) return errorMessage || 'Must be a valid number';
    if (subType === 'greater_than' && min !== undefined && num < min) {
      return errorMessage || `Must be greater than or equal to ${min}`;
    }
    if (subType === 'less_than' && max !== undefined && num > max) {
      return errorMessage || `Must be less than or equal to ${max}`;
    }
    if (subType === 'between') {
      if (min !== undefined && num < min) return errorMessage || `Must be between ${min} and ${max ?? ''}`;
      if (max !== undefined && num > max) return errorMessage || `Must be between ${min ?? ''} and ${max}`;
    }
    if (min !== undefined && subType !== 'greater_than' && subType !== 'between' && num < min) {
      return errorMessage || `Must be at least ${min}`;
    }
    if (max !== undefined && subType !== 'less_than' && subType !== 'between' && num > max) {
      return errorMessage || `Must be at most ${max}`;
    }
  } else if (type === 'length') {
    if ((subType === 'min_length' || !subType) && min !== undefined && valStr.length < min) {
      return errorMessage || `Minimum length is ${min} characters`;
    }
    if ((subType === 'max_length' || !subType) && max !== undefined && valStr.length > max) {
      return errorMessage || `Maximum length is ${max} characters`;
    }
  } else if (type === 'regex' && regex) {
    try {
      if (subType === 'contains') {
        if (!valStr.includes(regex)) return errorMessage || `Must contain "${regex}"`;
      } else if (subType === 'not_contains') {
        if (valStr.includes(regex)) return errorMessage || `Must not contain "${regex}"`;
      } else {
        const re = new RegExp(regex);
        if (!re.test(valStr)) return errorMessage || 'Invalid format';
      }
    } catch {}
  }

  return null;
}
