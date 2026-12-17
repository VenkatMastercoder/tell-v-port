import { Resend } from 'resend';
require('dotenv').config();

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendMailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  tags?: { name: string; value: string }[];
}

export async function sendMail({
  to,
  subject,
  text,
  html,
  tags = [],
}: SendMailOptions) {
  try {
    const response = await resend.emails.send({
      from: 'Street Mall <no-reply@streetmallcommerce.com>',
      to: [to], // Ensure `to` is in array format as required by `resend`
      subject,
      text: text ?? '', // Default to an empty string if text is undefined
      html: html ?? '', // Default to an empty string if html is undefined
      attachments: [], // Keep attachments as an empty array by default
      tags: tags ?? [], // Keep tags as an empty array if not provided
    });
    return { success: true, message: 'Mail sent successfully', response };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, message: 'Failed to send email', error };
  }
}
