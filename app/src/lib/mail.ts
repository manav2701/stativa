import 'server-only';

/**
 * Sends one transactional email through Resend's HTTP API. With no RESEND_API_KEY (local development)
 * the message is printed to the server log instead, so the flow can be tried without an email provider.
 * Swapping providers means changing only this file.
 */
export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail not sent: no RESEND_API_KEY]\nTo: ${to}\nSubject: ${subject}\n\n${text}`);
    return false;
  }
  const from = process.env.MAIL_FROM || 'Stativa <service@stativa.website>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, text }),
  });
  if (!res.ok) console.error('mail failed', res.status);
  return res.ok;
}
