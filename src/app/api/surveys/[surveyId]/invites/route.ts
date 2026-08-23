import { NextRequest, NextResponse } from 'next/server';
import { sendSurveyInvitations } from '@/lib/surveys/emailService';
import { surveyService } from '@/lib/surveys/surveyService';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ surveyId: string }> }
) {
  try {
    const { surveyId } = await params;
    const body = await request.json();
    const { emails, surveyUrl, surveyTitle } = body;

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ status: 'error', message: 'Email list is required' }, { status: 400 });
    }

    const survey = await surveyService.getSurveyById(surveyId);
    if (!survey) {
      return NextResponse.json({ status: 'error', message: 'Survey not found' }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const targetUrl = surveyUrl || `${appUrl}/survey/${surveyId}`;
    const targetTitle = surveyTitle || survey.title;

    const result = await sendSurveyInvitations({
      emails,
      surveyUrl: targetUrl,
      surveyTitle: targetTitle,
      surveyId,
    });

    if (result.sent > 0) {
      await surveyService.addInvitedEmails(surveyId, emails);
    }

    return NextResponse.json({
      status: 'success',
      message: `Invitations sent: ${result.sent} succeeded, ${result.failed} failed`,
      sent: result.sent,
      failed: result.failed,
      errors: result.errors,
    });
  } catch (error: any) {
    console.error('Error in POST /api/surveys/[surveyId]/invites:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to send invites' },
      { status: 500 }
    );
  }
}
