import { NextRequest, NextResponse } from 'next/server';
import { sendSurveyInvitations } from '@/lib/surveys/emailService';
import { surveyService } from '@/lib/surveys/surveyService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { emails, surveyUrl, surveyTitle, surveyId } = body;

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ status: 'error', message: 'Email list is required' }, { status: 400 });
    }

    if (!surveyUrl) {
      return NextResponse.json({ status: 'error', message: 'Survey URL is required' }, { status: 400 });
    }

    const result = await sendSurveyInvitations({
      emails,
      surveyUrl,
      surveyTitle: surveyTitle || 'Reader Survey',
      surveyId: surveyId || '',
    });

    if (surveyId && result.sent > 0) {
      try {
        await surveyService.addInvitedEmails(surveyId, emails);
      } catch {}
    }

    return NextResponse.json({
      status: 'success',
      message: `Invitations sent: ${result.sent} succeeded, ${result.failed} failed`,
      sent: result.sent,
      failed: result.failed,
      errors: result.errors,
    });
  } catch (error: any) {
    console.error('Error in POST /api/surveys/invite:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to send invites' },
      { status: 500 }
    );
  }
}
