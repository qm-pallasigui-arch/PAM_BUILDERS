import { Resend } from 'resend';

export type SendLoginCode = (email: string, code: string) => Promise<boolean>;

export const sendLoginCode: SendLoginCode = async (email, code) => {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.FROM_EMAIL?.trim() ?? '';
  if (!key || !/^[^\s@\r\n]+@(?:[a-z0-9-]+\.)*pambuilderscorp\.com$/i.test(from)) {
    throw new Error('Portal email delivery is not configured');
  }
  const result = await new Resend(key).emails.send({
    from: `PAM Builders Construction Corporation <${from}>`,
    to: email,
    subject: 'Your PAM Builders portal sign-in code',
    text: `Your PAM Builders portal sign-in code is ${code}. It expires in 10 minutes. If you did not try to sign in, you can ignore this email.`,
  });
  return !result.error && Boolean(result.data?.id);
};
