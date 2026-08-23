import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

export interface SendSurveyEmailParams {
  emails: string[];
  surveyUrl: string;
  surveyTitle: string;
  surveyId: string;
}

export interface SendSurveyEmailResult {
  sent: number;
  failed: number;
  errors: Array<{ email: string; error: string }>;
}

let sesClientInstance: SESClient | null = null;

function getSesClient(): SESClient | null {
  const region = process.env.AWS_SES_REGION || process.env.AWS_REGION || 'us-east-1';
  if (!process.env.AWS_ACCESS_KEY_ID && !process.env.AWS_REGION && !process.env.AWS_SES_SENDER_EMAIL) {
    return null;
  }

  if (!sesClientInstance) {
    const config: any = { region };
    if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
      config.credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      };
    }
    sesClientInstance = new SESClient(config);
  }

  return sesClientInstance;
}

export async function sendSurveyInvitations(params: SendSurveyEmailParams): Promise<SendSurveyEmailResult> {
  const { emails, surveyUrl, surveyTitle } = params;
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'MyNews';
  const senderEmail = process.env.AWS_SES_SENDER_EMAIL || process.env.SES_SENDER_EMAIL || 'editorial@mynews.com';

  const uniqueEmails = [...new Set(emails.map((e) => e.trim().toLowerCase()))].filter(Boolean);
  if (uniqueEmails.length === 0) {
    return { sent: 0, failed: 0, errors: [] };
  }

  const sesClient = getSesClient();

  let sent = 0;
  let failed = 0;
  const errors: Array<{ email: string; error: string }> = [];

  const subject = `Invitation: ${surveyTitle || 'Reader Survey'} | ${siteName}`;

  for (const email of uniqueEmails) {
    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; margin: 0; padding: 0; background-color: #f9fafb; }
          .container { max-width: 580px; margin: 40px auto; padding: 36px 32px; border: 1px solid #e5e7eb; border-radius: 8px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
          .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; color: #000000; border-bottom: 2px solid #000000; padding-bottom: 12px; margin-bottom: 24px; text-transform: uppercase; }
          .title { font-size: 18px; font-weight: 700; color: #111827; margin-bottom: 12px; }
          .text { font-size: 14px; color: #374151; margin-bottom: 20px; line-height: 1.5; }
          .btn-container { margin: 28px 0; }
          .btn { display: inline-block; padding: 12px 28px; background-color: #000000; color: #ffffff !important; text-decoration: none; font-weight: 600; font-size: 13px; letter-spacing: 0.02em; border-radius: 6px; }
          .link-fallback { font-size: 12px; color: #6b7280; word-break: break-all; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f3f4f6; }
          .footer { font-size: 11px; color: #9ca3af; margin-top: 32px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="brand">${siteName} Editorial</div>
          <div class="title">${surveyTitle || 'Reader Survey'}</div>
          <p class="text">You are cordially invited to share your thoughts and feedback in our official survey. Your response helps shape our editorial coverage.</p>
          <div class="btn-container">
            <a href="${surveyUrl}" class="btn" target="_blank" rel="noopener noreferrer">Take Survey &rarr;</a>
          </div>
          <div class="link-fallback">
            If the button doesn't open, copy and paste this link in your browser:<br/>
            <a href="${surveyUrl}" style="color: #111827;">${surveyUrl}</a>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} ${siteName}. All rights reserved. Automated invitation.
          </div>
        </div>
      </body>
      </html>
    `;

    const textBody = `${surveyTitle || 'Reader Survey'} - ${siteName}\n\nYou are invited to complete our survey. Please visit the link below:\n${surveyUrl}\n\nThank you for your feedback!`;

    if (!sesClient) {
      // In zero-config/local mode, simulate delivery and log
      console.log(`[SES Simulation] Survey invitation sent to ${email} for "${surveyTitle}" -> ${surveyUrl}`);
      sent++;
      continue;
    }

    try {
      await sesClient.send(
        new SendEmailCommand({
          Source: senderEmail,
          Destination: {
            ToAddresses: [email],
          },
          Message: {
            Subject: {
              Data: subject,
              Charset: 'UTF-8',
            },
            Body: {
              Html: {
                Data: htmlBody,
                Charset: 'UTF-8',
              },
              Text: {
                Data: textBody,
                Charset: 'UTF-8',
              },
            },
          },
        })
      );
      sent++;
    } catch (err: any) {
      console.error(`[SES] Failed to send email to ${email}:`, err?.message || err);
      failed++;
      errors.push({ email, error: err?.message || 'Email delivery failed' });
    }
  }

  return { sent, failed, errors };
}
