import { Resend } from 'resend';

export type SendLoginCode = (email: string, code: string) => Promise<boolean>;

export function loginCodeMessage(code: string) {
  if (!/^\d{6}$/.test(code)) throw new Error('Invalid portal sign-in code');

  return {
    text: `PAM Builders staff portal\n\nYour sign-in code is: ${code}\n\nEnter this code on the sign-in screen within 10 minutes. If you did not try to sign in, you can ignore this email. Do not share the code with anyone.`,
    html: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4ed;color:#1f2421;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;background:#f4f4ed;">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;max-width:480px;background:#ffffff;border:1px solid #e3e3dc;border-top:4px solid #efbd3c;border-radius:12px;">
        <tr><td style="padding:28px 28px 0;font-size:14px;font-weight:700;letter-spacing:.04em;color:#5c4300;">PAM BUILDERS</td></tr>
        <tr><td style="padding:20px 28px 0;font-size:26px;line-height:1.25;font-weight:700;">Your sign-in code</td></tr>
        <tr><td style="padding:12px 28px 0;font-size:16px;line-height:1.5;color:#4d524f;">Enter this code on the staff portal sign-in screen.</td></tr>
        <tr><td style="padding:24px 28px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;background:#fcefc9;border-radius:8px;">
            <tr><td align="center" style="padding:20px 8px;font-size:34px;line-height:1.2;font-weight:700;letter-spacing:6px;font-variant-numeric:tabular-nums;color:#1f2421;white-space:nowrap;">${code}</td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:20px 28px;font-size:14px;line-height:1.5;color:#4d524f;">This code expires in <strong>10 minutes</strong>.</td></tr>
        <tr><td style="padding:20px 28px 28px;font-size:14px;line-height:1.5;color:#4d524f;border-top:1px solid #e3e3dc;">If you did not try to sign in, you can ignore this email. Do not share the code with anyone.</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  };
}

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
    ...loginCodeMessage(code),
  });
  return !result.error && Boolean(result.data?.id);
};
