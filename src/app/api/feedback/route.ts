import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const feedbacks = await dbAdapter.getFeedbacks();
    return NextResponse.json({
      status: 'success',
      feedbacks,
    });
  } catch (error) {
    console.error('[API /api/feedback GET] Error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to fetch feedback submissions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, phoneNumber, email, topic, message } = body || {};

    if (!firstName || !lastName || !email || !message) {
      return NextResponse.json(
        { status: 'error', message: 'First name, last name, email, and message are required' },
        { status: 400 }
      );
    }

    const saved = await dbAdapter.saveFeedback({
      firstName: String(firstName).trim(),
      lastName: String(lastName).trim(),
      phoneNumber: phoneNumber ? String(phoneNumber).trim() : '',
      email: String(email).trim().toLowerCase(),
      topic: topic ? String(topic).trim() : 'Feedback',
      message: String(message).trim(),
    });

    return NextResponse.json({
      status: 'success',
      feedback: saved,
      message: 'Feedback submitted successfully',
    });
  } catch (error) {
    console.error('[API /api/feedback POST] Error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to submit feedback' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { status: 'error', message: 'Feedback ID is required' },
        { status: 400 }
      );
    }

    const deleted = await dbAdapter.deleteFeedback(id);
    return NextResponse.json({
      status: 'success',
      deleted,
    });
  } catch (error) {
    console.error('[API /api/feedback DELETE] Error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to delete feedback' },
      { status: 500 }
    );
  }
}
