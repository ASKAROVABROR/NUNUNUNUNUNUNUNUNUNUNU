import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { t } from '@/i18n/uz';

export const signInTelegramMiniApp = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => z.object({ initData: z.string().min(1).max(12000) }).parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const token = process.env['TELEGRAM_BOT_TOKEN'];
    if (!token) throw new Error(t.telegram.unavailable);
    try {
      const { verifyMiniAppData } = await import('./telegram-auth');
      const user = verifyMiniAppData(data.initData, token);
      const { issueTelegramSession } = await import('./telegram.server');
      return await issueTelegramSession(user);
    } catch {
      throw new Error(t.telegram.invalid);
    }
  });

export const beginTelegramLogin = createServerFn({ method: 'POST' }).handler(async () => {
  setResponseHeader('Cache-Control', 'no-store');
  const token = process.env['TELEGRAM_BOT_TOKEN'];
  if (!token) { console.error('Telegram login: bot credential not loaded'); throw new Error(t.telegram.unavailable); }
  const { randomBytes, randomUUID } = await import('node:crypto');
  const { hashPollKey } = await import('./telegram-auth');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { telegramApi } = await import('./telegram.server');
  const bot = await telegramApi(token, 'getMe', {});
  if (!bot?.username) { console.error('Telegram login: bot identity missing'); throw new Error(t.telegram.unavailable); }
  const id = randomUUID();
  const pollKey = randomBytes(32).toString('hex');
  const result = await supabaseAdmin.from('telegram_login_requests').insert({ id, poll_hash: hashPollKey(pollKey) });
  if (result.error) { console.error('Telegram login: challenge insert failed', result.error.code); throw new Error(t.telegram.unavailable); }
  // Event-driven expiry cleanup, no scheduled polling jobs.
  await supabaseAdmin.from('telegram_login_requests').delete().lt('expires_at', new Date(Date.now() - 86400000).toISOString());
  return { id, pollKey, botUrl: `https://t.me/${bot.username}?start=login_${id}`, expiresIn: 300 };
});

export const checkTelegramLogin = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), pollKey: z.string().regex(/^[a-f0-9]{64}$/) }).parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const { hashPollKey, telegramUserSchema } = await import('./telegram-auth');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const now = new Date().toISOString();
    const hash = hashPollKey(data.pollKey);
    // Atomic one-use exchange. Possessing a public bot deep link cannot poll the session.
    const consumed = await supabaseAdmin.from('telegram_login_requests').update({ status: 'consumed' })
      .eq('id', data.id).eq('poll_hash', hash).eq('status', 'approved').gt('expires_at', now)
      .select('telegram_user').maybeSingle();
    if (consumed.error) throw new Error(t.telegram.unavailable);
    if (consumed.data) {
      const user = telegramUserSchema.parse(consumed.data.telegram_user);
      const { issueTelegramSession } = await import('./telegram.server');
      return { status: 'approved' as const, session: await issueTelegramSession(user) };
    }
    const pending = await supabaseAdmin.from('telegram_login_requests').select('id')
      .eq('id', data.id).eq('poll_hash', hash).eq('status', 'pending').gt('expires_at', now).maybeSingle();
    if (pending.error) throw new Error(t.telegram.unavailable);
    return { status: pending.data ? 'pending' as const : 'expired' as const };
  });
