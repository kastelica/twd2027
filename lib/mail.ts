import { CONTACT_EMAIL, MAIL_FROM_EMAIL } from "./site";

export type MailResult = { sent: boolean; skipped?: boolean; error?: string };

export async function sendTwdEmail(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<MailResult> {
  const key = process.env.SENDGRID_API_KEY?.trim() ?? "";
  if (!key) {
    console.error(`twd mail skipped: SENDGRID_API_KEY is not set (${input.subject})`);
    return { sent: false, skipped: true };
  }
  try {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: input.to }] }],
        from: { email: MAIL_FROM_EMAIL, name: "Thinking While Drinking" },
        reply_to: { email: CONTACT_EMAIL, name: "Thinking While Drinking" },
        subject: input.subject,
        content: [{ type: "text/plain", value: input.text }],
      }),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 180);
      console.error(`twd mail failed: ${response.status} ${detail}`);
      return { sent: false, error: "SendGrid rejected the message." };
    }
    return { sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Mail failed";
    console.error(`twd mail failed: ${message}`);
    return { sent: false, error: message };
  }
}
