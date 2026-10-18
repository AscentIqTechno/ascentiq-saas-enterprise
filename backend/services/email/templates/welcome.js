import { baseLayout } from './base.js';
import { env } from '../../../config/env.js';

export function welcomeEmail({ name, email }) {
  const subject = `Welcome to AscentIQ, ${name || 'there'} 🎉`;

  const html = baseLayout({
    title: subject,
    heading: `Welcome aboard, ${name || 'there'}!`,
    bodyHtml: `
      <p style="margin:0 0 12px 0;">Your account is ready. Here's what you can do:</p>
      <ul style="margin:0 0 16px 0;padding-left:20px;color:#4B5563;">
        <li style="margin-bottom:6px;">Build websites with <strong>Builder</strong></li>
        <li style="margin-bottom:6px;">Manage your team with <strong>HRMS</strong></li>
        <li style="margin-bottom:6px;">Track projects with <strong>Jira</strong></li>
        <li style="margin-bottom:6px;">Grow leads with <strong>Follow</strong></li>
      </ul>
      <p style="margin:0;">Log in to get started. We're happy to have you.</p>
    `,
    ctaText: 'Go to Dashboard',
    ctaUrl: `${env.frontendUrl}/dashboard`,
    footerNote: `Need help? Reach out at support@${env.platformDomain}.`,
  });

  const text = `Welcome to AscentIQ, ${name || 'there'}!

Your account (${email}) is ready.

Log in to get started: ${env.frontendUrl}/dashboard

— AscentIQ Team`;

  return { subject, html, text };
}
