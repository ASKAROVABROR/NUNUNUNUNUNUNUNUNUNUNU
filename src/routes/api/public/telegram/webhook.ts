import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { t } from '@/i18n/uz';

export const Route = createFileRoute('/api/public/telegram/webhook')({
  server: { handlers: { POST: async ({ request }) => {
    const token = process.env['TELEGRAM_BOT_TOKEN'];
    if (!token) return new Response('Unavailable', { status: 503 });
    const { safeEqual, webhookSecret, telegramUserSchema } = await import('@/lib/telegram-auth');
    if (!safeEqual(request.headers.get('X-Telegram-Bot-Api-Secret-Token') ?? '', webhookSecret(token))) {
      return new Response('Unauthorized', { status: 401 });
    }
    const raw = await request.text();
    if (raw.length > 64000) return new Response('Too large', { status: 413 });
    const chat = z.object({ id: z.number().int(), type: z.string().max(30) });
    const schema = z.object({
      update_id: z.number().int(),
      message: z.object({ from: telegramUserSchema.optional(), chat, text: z.string().max(4096).optional() }).optional(),
      callback_query: z.object({ id: z.string().max(200), from: telegramUserSchema, data: z.string().max(100).optional(), message: z.object({ chat }).optional() }).optional(),
      inline_query: z.object({ id: z.string().min(1).max(64), from: telegramUserSchema, query: z.string().max(256) }).optional(),
    });
    let update: z.infer<typeof schema>;
    try { update = schema.parse(JSON.parse(raw)); }
    catch { return new Response('Invalid update', { status: 400 }); }
    const { telegramApi } = await import('@/lib/telegram.server');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const uuid = z.string().uuid();
    const expires = new Date().toISOString();
    try {
      if (update.inline_query) {
        const query = update.inline_query.query.trim();
        const title = query ? `${t.telegram.inlineTitle}: ${query.slice(0, 48)}` : t.telegram.inlineTitle;
        const messageText = query ? `${query}\n\n${t.telegram.inlineMessage}` : t.telegram.inlineMessage;
        await telegramApi(token, 'answerInlineQuery', {
          inline_query_id: update.inline_query.id,
          results: [{
            type: 'article', id: 'nutria', title,
            description: t.telegram.inlineDescription,
            input_message_content: { message_text: messageText },
            reply_markup: { inline_keyboard: [[{ text: t.telegram.launch, url: 'https://nutriauzb.lovable.app/telegram' }]] },
          }],
          cache_time: 30,
        });
        return Response.json({ ok: true });
      }
      const message = update.message;
      if (message?.chat.type === 'private' && message.from && !message.from.is_bot) {
        const match = message.text?.match(/^\/start(?:@\w+)?\s+login_([a-f0-9-]+)$/);
        const id = uuid.safeParse(match?.[1]);
        if (id.success) {
          const pending = await supabaseAdmin.from('telegram_login_requests').select('telegram_user')
            .eq('id', id.data).eq('status', 'pending').gt('expires_at', expires).maybeSingle();
          if (pending.error) throw new Error('REQUEST_LOOKUP_FAILED');
          const prior = telegramUserSchema.safeParse(pending.data?.telegram_user);
          if (pending.data && (!prior.success || prior.data.id === message.from.id)) {
            const bound = await supabaseAdmin.from('telegram_login_requests').update({ telegram_user: message.from })
              .eq('id', id.data).eq('status', 'pending').is('telegram_user', null).gt('expires_at', expires);
            if (bound.error) throw new Error('REQUEST_BIND_FAILED');
            await telegramApi(token, 'sendMessage', { chat_id: message.chat.id, text: t.telegram.confirmText,
              reply_markup: { inline_keyboard: [[{ text: t.telegram.confirm, callback_data: `login:${id.data}` }]] } });
          } else await telegramApi(token, 'sendMessage', { chat_id: message.chat.id, text: t.telegram.invalidRequest });
        } else if (message.text?.startsWith('/help')) {
          await telegramApi(token, 'sendMessage', { chat_id: message.chat.id, text: t.telegram.help,
            reply_markup: { inline_keyboard: [[{ text: t.telegram.launch, web_app: { url: 'https://nutriauzb.lovable.app/telegram' } }]] } });
        } else if (message.text && !message.text.startsWith('/start')) {
          await telegramApi(token, 'sendMessage', { chat_id: message.chat.id, text: t.telegram.reply,
            reply_markup: { inline_keyboard: [[{ text: t.telegram.launch, web_app: { url: 'https://nutriauzb.lovable.app/telegram' } }]] } });
        } else if (message.text?.startsWith('/start')) {
          await telegramApi(token, 'sendMessage', { chat_id: message.chat.id, text: t.telegram.welcome,
            reply_markup: { inline_keyboard: [[{ text: t.telegram.launch, web_app: { url: 'https://nutriauzb.lovable.app/telegram' } }]] } });
        }
      }
      const callback = update.callback_query;
      if (callback && !callback.from.is_bot && callback.message?.chat.type === 'private') {
        const id = uuid.safeParse(callback.data?.startsWith('login:') ? callback.data.slice(6) : '');
        let approved = false;
        if (id.success) {
          const result = await supabaseAdmin.from('telegram_login_requests').update({ status: 'approved' })
            .eq('id', id.data).eq('status', 'pending').gt('expires_at', expires)
            .contains('telegram_user', { id: callback.from.id }).select('id').maybeSingle();
          if (result.error) throw new Error('REQUEST_APPROVAL_FAILED');
          approved = Boolean(result.data);
        }
        await telegramApi(token, 'answerCallbackQuery', { callback_query_id: callback.id,
          text: approved ? t.telegram.confirmed : t.telegram.invalidRequest, show_alert: true });
      }
      return Response.json({ ok: true });
    } catch {
      return Response.json({ ok: false }, { status: 503 });
    }
  } } },
});
