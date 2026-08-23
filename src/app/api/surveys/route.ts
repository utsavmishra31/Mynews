import { NextRequest, NextResponse } from 'next/server';
import { surveyService } from '@/lib/surveys/surveyService';

export async function GET() {
  try {
    const surveys = await surveyService.getSurveys();
    return NextResponse.json({
      status: 'success',
      count: surveys.length,
      surveys,
    });
  } catch (error: any) {
    console.error('Error in GET /api/surveys:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to fetch surveys' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const survey = await surveyService.createSurvey(body);
    return NextResponse.json(
      {
        status: 'success',
        message: 'Survey created successfully',
        survey,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error in POST /api/surveys:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to create survey' },
      { status: 400 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const survey = await surveyService.updateSurvey(body);
    return NextResponse.json({
      status: 'success',
      message: 'Survey updated successfully',
      survey,
    });
  } catch (error: any) {
    console.error('Error in PUT /api/surveys:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to update survey' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { surveyId } = body;
    if (!surveyId) {
      return NextResponse.json({ status: 'error', message: 'surveyId is required' }, { status: 400 });
    }

    const success = await surveyService.deleteSurvey(surveyId);
    if (!success) {
      return NextResponse.json({ status: 'error', message: 'Survey not found or could not be deleted' }, { status: 404 });
    }

    return NextResponse.json({
      status: 'success',
      message: 'Survey deleted successfully',
      surveyId,
    });
  } catch (error: any) {
    console.error('Error in DELETE /api/surveys:', error);
    return NextResponse.json(
      { status: 'error', message: error?.message || 'Failed to delete survey' },
      { status: 500 }
    );
  }
}
