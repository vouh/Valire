import { Resend } from "resend";

export async function sendAccountWelcomeEmail(opts: {
  to: string;
  name: string;
  temporaryPassword: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "Valire Group <onboarding@resend.dev>";
  if (!apiKey) return { ok: false as const, error: "RESEND_API_KEY is not configured." };

  const escapeMap: Record<string, string> = {
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  };
  const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => escapeMap[char]);
  const resend = new Resend(apiKey);
  try {
    const { error } = await resend.emails.send({
      from,
      to: opts.to,
      subject: "Your Valire account is ready",
      html: `<div style="font-family:Arial,sans-serif;background:#f7f4ef;padding:32px"><div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;padding:32px;border:1px solid #e8dfd3"><p style="color:#9a6b35;letter-spacing:.18em;text-transform:uppercase;font-size:12px">Valire Group</p><h1 style="font-family:Georgia,serif;color:#1a120e">Welcome, ${escapeHtml(opts.name)}</h1><p>Your account is ready. Sign in with this email address and temporary password:</p><p><strong>Email:</strong> ${escapeHtml(opts.to)}</p><p><strong>Temporary password:</strong> <code>${escapeHtml(opts.temporaryPassword)}</code></p><p style="color:#9a6b35"><strong>You must choose a new password the first time you sign in.</strong></p><p><a href="${escapeHtml(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")}/login" style="display:inline-block;background:#9a6b35;color:white;text-decoration:none;padding:14px 22px;border-radius:999px">Sign in</a></p><p>If you were not expecting this account, contact your Valire administrator.</p></div></div>`,
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Email delivery failed." };
  }
}

export async function sendPasswordResetEmail(opts: {
  to: string;
  resetUrl: string;
  name?: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "Valire Group <onboarding@resend.dev>";

  if (!apiKey) {
    return { ok: false as const, error: "RESEND_API_KEY is not configured in .env.local" };
  }

  const resend = new Resend(apiKey);
  const name = opts.name || "there";

  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: "Reset your Valire Group password",
    html: `
      <div style="font-family: Georgia, serif; background:#f7f4ef; padding:32px;">
        <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;padding:32px;border:1px solid #e8dfd3;">
          <p style="color:#9a6b35;letter-spacing:0.18em;text-transform:uppercase;font-size:12px;font-family:Arial,sans-serif;">Valire Group</p>
          <h1 style="color:#1a120e;font-size:28px;margin:12px 0 16px;">Reset your password</h1>
          <p style="color:#5a463c;font-family:Arial,sans-serif;line-height:1.6;">Hi ${name},</p>
          <p style="color:#5a463c;font-family:Arial,sans-serif;line-height:1.6;">
            We received a request to reset your password. Click the button below to continue.
          </p>
          <p style="margin:28px 0;">
            <a href="${opts.resetUrl}" style="display:inline-block;background:#9a6b35;color:#fff;text-decoration:none;padding:14px 22px;border-radius:999px;font-family:Arial,sans-serif;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;">
              Reset password
            </a>
          </p>
          <p style="color:#5a463c;font-family:Arial,sans-serif;font-size:13px;line-height:1.6;">
            If you did not request this, you can ignore this email.
          </p>
        </div>
      </div>
    `,
  });

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const };
}
