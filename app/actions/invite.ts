'use server';

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInvitation(email: string, orgName: string, token: string) {
  try {
    const verificationLink = `${process.env.APP_URL}/verify?token=${token}`;

    const { data, error } = await resend.emails.send({
      from: 'aryanarora26110@gmail.com', // MUST be a verified sender in your Resend dashboard
      to: email,
      subject: `Invitation to join ${orgName}`,
      html: `<p>You have been invited to join <strong>${orgName}</strong>. Click <a href="${verificationLink}">here</a> to accept and verify your email.</p>`
    });

    if (error) {
      console.error('Full Resend Error:', JSON.stringify(error, null, 2));
      return { success: false, error: error.message || 'Unknown validation error' };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: 'Failed to send email' };
  }
}
