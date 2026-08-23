import { SurveyRecord, SurveyResponsePayload } from '@/lib/surveys/types';

export async function fetchSurveys(): Promise<SurveyRecord[]> {
  const res = await fetch('/api/surveys', { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch surveys');
  return data.surveys || [];
}

export async function fetchSurveyById(surveyId: string): Promise<SurveyRecord> {
  const res = await fetch(`/api/surveys/${surveyId}`, { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch survey');
  return data.survey;
}

export async function fetchPublicSurvey(surveyId: string): Promise<SurveyRecord> {
  const res = await fetch(`/api/surveys/${surveyId}/public`, { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load survey');
  return data.survey;
}

export async function createSurvey(survey: Partial<SurveyRecord>): Promise<SurveyRecord> {
  const res = await fetch('/api/surveys', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(survey),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create survey');
  return data.survey;
}

export async function updateSurvey(survey: Partial<SurveyRecord> & { surveyId: string }): Promise<SurveyRecord> {
  const res = await fetch(`/api/surveys/${survey.surveyId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(survey),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update survey');
  return data.survey;
}

export async function deleteSurvey(surveyId: string): Promise<void> {
  const res = await fetch(`/api/surveys/${surveyId}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete survey');
}

export async function submitSurveyResponse(
  surveyId: string,
  answers: Record<string, any>,
  respondentId?: string
): Promise<{ responseId: string; totalResponses: number }> {
  const res = await fetch(`/api/surveys/${surveyId}/responses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers, respondentId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to submit response');
  return data;
}

export async function fetchSurveyResponses(
  surveyId: string
): Promise<{ count: number; responses: SurveyResponsePayload[]; analytics: Record<string, any>; totalResponses: number }> {
  const res = await fetch(`/api/surveys/${surveyId}/responses`, { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load responses');
  return data;
}

export async function sendSurveyInvites(params: {
  emails: string[];
  surveyUrl: string;
  surveyTitle: string;
  surveyId: string;
}): Promise<{ sent: number; failed: number; errors: any[] }> {
  const res = await fetch(`/api/surveys/${params.surveyId}/invites`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to send invites');
  return data;
}
