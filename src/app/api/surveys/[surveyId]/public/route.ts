import { NextRequest, NextResponse } from 'next/server';
import { surveyService, resolveSurveyStatus } from '@/lib/surveys/surveyService';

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

    const resolved = resolveSurveyStatus(survey);

    // Omit responses, invitedEmails, and internal metadata for public reader security
    const { responses, invitedEmails, questionResults, ...publicSurvey } = resolved;

    return NextResponse.json({
      status: 'success',
      survey: publicSurvey,
    });
  } catch (error: any) {
    console.error('Error in GET /api/surveys/[surveyId]/public:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Server error' },
      { status: 500 }
    );
  }
}
