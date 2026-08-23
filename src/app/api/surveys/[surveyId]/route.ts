import { NextRequest, NextResponse } from 'next/server';
import { surveyService } from '@/lib/surveys/surveyService';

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

    return NextResponse.json({ status: 'success', survey });
  } catch (error: any) {
    console.error('Error in GET /api/surveys/[surveyId]:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to fetch survey' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ surveyId: string }> }
) {
  try {
    const { surveyId } = await params;
    const body = await request.json();
    const survey = await surveyService.updateSurvey({ ...body, surveyId });

    return NextResponse.json({
      status: 'success',
      message: 'Survey updated successfully',
      survey,
    });
  } catch (error: any) {
    console.error('Error in PUT /api/surveys/[surveyId]:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to update survey' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ surveyId: string }> }
) {
  try {
    const { surveyId } = await params;
    const success = await surveyService.deleteSurvey(surveyId);
    if (!success) {
      return NextResponse.json({ status: 'error', message: 'Survey not found' }, { status: 404 });
    }

    return NextResponse.json({
      status: 'success',
      message: 'Survey deleted successfully',
      surveyId,
    });
  } catch (error: any) {
    console.error('Error in DELETE /api/surveys/[surveyId]:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to delete survey' },
      { status: 500 }
    );
  }
}
