import { describe, it, expect, beforeEach } from 'vitest';
import {
  surveyService,
  normalizeSurvey,
  validateSurveyDefinition,
  resolveSurveyStatus,
  calculateSurveyResults,
} from '@/lib/surveys/surveyService';
import { validateAnswer } from '@/lib/surveys/types';
import { sendSurveyInvitations } from '@/lib/surveys/emailService';

describe('Survey System Core Suite', () => {
  describe('Normalization & Validation', () => {
    it('normalizes survey with default values and generates UUID', () => {
      const normalized = normalizeSurvey({
        title: 'Tech Innovations 2026',
        startTime: '2026-01-01T00:00:00.000Z',
        endTime: '2026-02-01T00:00:00.000Z',
      });

      expect(normalized.surveyId).toBeDefined();
      expect(normalized.surveyId.startsWith('survey_')).toBe(true);
      expect(normalized.status).toBe('draft');
      expect(normalized.targetType).toBe('global');
      expect(normalized.totalResponses).toBe(0);
      expect(Array.isArray(normalized.questions)).toBe(true);
    });

    it('rejects survey definition if start time is after end time', () => {
      const survey = normalizeSurvey({
        title: 'Invalid Survey',
        startTime: '2026-03-01T00:00:00.000Z',
        endTime: '2026-01-01T00:00:00.000Z',
      });

      const err = validateSurveyDefinition(survey);
      expect(err).toContain('End date/time must be strictly after start date/time');
    });

    it('requires target values for category and article surveys', () => {
      const survey = normalizeSurvey({
        title: 'Targeted Survey',
        targetType: 'category',
        targetValues: [],
        startTime: '2026-01-01T00:00:00.000Z',
        endTime: '2026-02-01T00:00:00.000Z',
      });

      const err = validateSurveyDefinition(survey);
      expect(err).toContain('Target values');
    });
  });

  describe('Answer Validation Rules Engine', () => {
    it('validates email addresses correctly', () => {
      const valRule = { type: 'email' as const, errorMessage: 'Invalid email' };
      expect(validateAnswer('test@example.com', valRule)).toBeNull();
      expect(validateAnswer('notanemail', valRule)).toBe('Invalid email');
    });

    it('validates phone numbers correctly', () => {
      const valRule = { type: 'phone' as const, errorMessage: 'Invalid phone' };
      expect(validateAnswer('+1 555-123-4567', valRule)).toBeNull();
      expect(validateAnswer('abc', valRule)).toBe('Invalid phone');
    });

    it('validates numeric bounds and ranges', () => {
      const valRule = {
        type: 'number' as const,
        subType: 'between' as const,
        min: 10,
        max: 50,
        errorMessage: 'Number out of range',
      };
      expect(validateAnswer(25, valRule)).toBeNull();
      expect(validateAnswer(5, valRule)).toBe('Number out of range');
      expect(validateAnswer(100, valRule)).toBe('Number out of range');
    });

    it('validates text length constraints', () => {
      const valRule = {
        type: 'length' as const,
        subType: 'max_length' as const,
        max: 10,
        errorMessage: 'Too long',
      };
      expect(validateAnswer('short', valRule)).toBeNull();
      expect(validateAnswer('this text is way too long', valRule)).toBe('Too long');
    });
  });

  describe('Survey Service CRUD and Submissions', () => {
    it('creates, updates and submits answers to a survey', async () => {
      const created = await surveyService.createSurvey({
        title: 'Reader Satisfaction Pulse',
        status: 'active',
        startTime: '2020-01-01T00:00:00.000Z',
        endTime: '2030-01-01T00:00:00.000Z',
        questions: [
          {
            questionId: 'q_rate',
            order: 1,
            type: 'rating_scale',
            text: 'Rate our journalism',
            required: true,
          },
          {
            questionId: 'q_pick',
            order: 2,
            type: 'single_choice',
            text: 'Preferred topic',
            required: true,
            options: [
              { id: 'opt_tech', label: 'Technology' },
              { id: 'opt_biz', label: 'Business' },
            ],
          },
        ],
      });

      expect(created.surveyId).toBeDefined();

      // Submit response
      const subResult = await surveyService.submitResponse(
        created.surveyId,
        {
          q_rate: 5,
          q_pick: 'opt_tech',
        },
        'user@example.com'
      );

      expect(subResult.responseId).toBeDefined();

      // Fetch survey and verify response was recorded
      const fetched = await surveyService.getSurveyById(created.surveyId);
      expect(fetched?.totalResponses).toBe(1);
      expect(fetched?.responses?.length).toBe(1);

      // Verify Analytics
      const analytics = calculateSurveyResults(fetched!);
      expect(analytics['q_rate']?.ratingResults?.avg).toBe(5);
      expect(analytics['q_pick']?.choiceResults?.[0]?.count).toBe(1);
      expect(analytics['q_pick']?.choiceResults?.[0]?.percentage).toBe(100);
    });

    it('handles status auto-resolution for expired surveys', () => {
      const pastSurvey = normalizeSurvey({
        title: 'Past Survey',
        status: 'active',
        startTime: '2020-01-01T00:00:00.000Z',
        endTime: '2020-02-01T00:00:00.000Z',
      });

      const resolved = resolveSurveyStatus(pastSurvey);
      expect(resolved.status).toBe('closed');
    });
  });

  describe('SES Email Invitation Service', () => {
    it('deduplicates emails and processes invitation requests', async () => {
      const result = await sendSurveyInvitations({
        emails: ['alpha@example.com', 'ALPHA@example.com', 'beta@example.com'],
        surveyUrl: 'http://localhost:3000/survey/test_123',
        surveyTitle: 'Reader Feedback Poll',
        surveyId: 'test_123',
      });

      expect(result.sent).toBe(2);
      expect(result.failed).toBe(0);
    });
  });
});
