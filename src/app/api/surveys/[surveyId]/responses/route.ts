import { NextRequest, NextResponse } from 'next/server';
import { surveyService, calculateSurveyResults } from '@/lib/surveys/surveyService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ surveyId: string }> }
) {
  try {
    const { surveyId } = await params;
    if (!surveyId) {
      return NextResponse.json({ status: 'error', message: 'Missing surveyId' }, { status: 400 });
    }

    const survey = await surveyService.getSurveyById(surveyId);
    if (!survey) {
      return NextResponse.json({ status: 'error', message: 'Survey not found' }, { status: 404 });
    }

    const responses = survey.responses || [];
    const analytics = calculateSurveyResults(survey);

    return NextResponse.json({
      status: 'success',
      count: responses.length,
      responses,
      analytics,
      totalResponses: survey.totalResponses || responses.length,
    });
  } catch (error: any) {
    console.error('Error in GET /api/surveys/[surveyId]/responses:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to fetch responses' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ surveyId: string }> }
) {
  try {
    const { surveyId } = await params;
    if (!surveyId) {
      return NextResponse.json({ status: 'error', message: 'Missing surveyId' }, { status: 400 });
    }

    const body = await request.json();
    const { answers, respondentId } = body;

    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      return NextResponse.json({ status: 'error', message: 'Invalid or missing answers' }, { status: 400 });
    }

    const hasAnyAnswer = Object.values(answers).some((val) => {
      if (val === undefined || val === null) return false;
      if (typeof val === 'string') return val.trim().length > 0;
      if (Array.isArray(val)) return val.length > 0;
      if (typeof val === 'number') return !isNaN(val);
      if (typeof val === 'object') return Object.keys(val).length > 0;
      return false;
    });

    if (!hasAnyAnswer) {
      return NextResponse.json({ status: 'error', message: 'Please answer at least one question before submitting' }, { status: 400 });
    }

    const result = await surveyService.submitResponse(surveyId, answers, respondentId || 'anonymous');

    return NextResponse.json({
      status: 'success',
      message: 'Response submitted successfully. Thank you for your feedback!',
      responseId: result.responseId,
      totalResponses: result.totalResponses,
    });
  } catch (error: any) {
    console.error('Error in POST /api/surveys/[surveyId]/responses:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to submit response' },
      { status: 400 }
    );
  }
}
