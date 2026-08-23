import React from 'react';
import SurveyPublicView from '@/components/surveys/SurveyPublicView';
import { Metadata } from 'next';
import { surveyService, resolveSurveyStatus } from '@/lib/surveys/surveyService';

interface SurveyPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: SurveyPageProps): Promise<Metadata> {
  const { id } = await params;
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'MyNews';
  const survey = await surveyService.getSurveyById(id);
  return {
    title: survey?.title ? `${survey.title} - ${siteName}` : `Reader Survey - ${siteName}`,
    description: survey?.description || 'Participate in our editorial reader survey and share your feedback.',
    robots: 'noindex, nofollow',
  };
}

export default async function PublicSurveyPage({ params }: SurveyPageProps) {
  const { id } = await params;
  const rawSurvey = await surveyService.getSurveyById(id);
  const survey = rawSurvey ? resolveSurveyStatus(rawSurvey) : null;
  const initialSurvey = survey
    ? (({ responses, invitedEmails, ...rest }: any) => rest)(survey)
    : null;

  return <SurveyPublicView surveyId={id} initialSurvey={initialSurvey} />;
}
