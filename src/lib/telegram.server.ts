import { randomUUID } from 'node:crypto';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { telegramAccountId, type TelegramUser } from './telegram-auth';

/** Call only after signed initData or a verified, explicitly approved bot challenge. */
export async function issueTelegramSession(user: TelegramUser) {
  const id = telegramAccountId(user.id);
  let account = await supabaseAdmin.auth.admin.getUserById(id);
  if (!account.data.user) {
    // A random, non-deliverable address is only an internal account locator.
    // Never resolve by username/email or merge an existing email account implicitly.
    const created = await supabaseAdmin.auth.admin.createUser({
      id,
      email: `${randomUUID()}@telegram.nutria.invalid`,
      email_confirm: true,
      app_metadata: { telegram_id: String(user.id), auth_source: 'telegram' },
      user_metadata: { full_name: [user.first_name, user.last_name].filter(Boolean).join(' ').slice(0, 80) },
    });
    if (created.error) account = await supabaseAdmin.auth.admin.getUserById(id);
    else account = { data: { user: created.data.user }, error: null };
  }
  const trusted = account.data.user;
  if (!trusted || trusted.app_metadata['telegram_id'] !== String(user.id) || !trusted.email || trusted.banned_until && new Date(trusted.banned_until).getTime() > Date.now()) {
    throw new Error('TELEGRAM_ACCOUNT_UNAVAILABLE');
  }
  const link = await supabaseAdmin.auth.admin.generateLink({ type: 'magiclink', email: trusted.email });
  if (link.error || !link.data.properties.hashed_token) throw new Error('TELEGRAM_SESSION_FAILED');
  const verified = await supabaseAdmin.auth.verifyOtp({ type: 'magiclink', token_hash: link.data.properties.hashed_token });
  if (verified.error || !verified.data.session || verified.data.user?.id !== id) throw new Error('TELEGRAM_SESSION_FAILED');
  return { access_token: verified.data.session.access_token, refresh_token: verified.data.session.refresh_token };
}

export async function telegramApi(token: string, method: string, body: Record<string, unknown>) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`TELEGRAM_HTTP_${response.status}`);
  const result = await response.json() as { ok: boolean; result?: { username?: string }; description?: string };
  // Never log fetch URLs: Telegram embeds the private bot credential in the URL.
  if (!result.ok) throw new Error('TELEGRAM_PROVIDER_FAILED');
  return result.result;
}
