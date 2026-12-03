import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

export const telegramUserSchema = z.object({
  id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  first_name: z.string().min(1).max(100),
  last_name: z.string().max(100).optional(),
  username: z.string().max(100).optional(),
  is_bot: z.boolean().optional(),
});
export type TelegramUser = z.infer<typeof telegramUserSchema>;
export const LOGIN_TTL_SECONDS = 300;

export function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyMiniAppData(raw: string, botToken: string, now = Date.now()): TelegramUser {
  const fields = new URLSearchParams(raw);
  const keys = [...fields.keys()];
  if (new Set(keys).size !== keys.length) throw new Error('INVALID_TELEGRAM_DATA');
  const hash = fields.get('hash') ?? '';
  if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error('INVALID_TELEGRAM_DATA');
  fields.delete('hash');
  const check = [...fields.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([key, value]) => `${key}=${value}`).join('\n');
  const key = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expected = createHmac('sha256', key).update(check).digest('hex');
  if (!safeEqual(hash, expected)) throw new Error('INVALID_TELEGRAM_DATA');
  const timestamp = Number(fields.get('auth_date'));
  const age = Math.floor(now / 1000) - timestamp;
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0 || age < -30 || age > LOGIN_TTL_SECONDS) {
    throw new Error('EXPIRED_TELEGRAM_DATA');
  }
  const user = telegramUserSchema.parse(JSON.parse(fields.get('user') ?? '{}'));
  if (user.is_bot) throw new Error('INVALID_TELEGRAM_USER');
  return user;
}

/** Stable namespace UUID, not derived from credentials or a user-editable username. */
export function telegramAccountId(id: number) {
  const bytes = createHash('sha256').update(`nutria.telegram.account.v1:${id}`).digest();
  bytes[6] = ((bytes[6] ?? 0) & 15) | 80;
  bytes[8] = ((bytes[8] ?? 0) & 63) | 128;
  const hex = bytes.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export const hashPollKey = (value: string) => createHash('sha256').update(value).digest('hex');
export const webhookSecret = (token: string) => createHmac('sha256', token).update('nutria.telegram.webhook.v1').digest('hex');
