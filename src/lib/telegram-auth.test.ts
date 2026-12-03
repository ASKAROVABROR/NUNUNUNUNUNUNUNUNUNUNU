import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { LOGIN_TTL_SECONDS, telegramAccountId, verifyMiniAppData } from './telegram-auth';

const token = 'fixture-token-not-a-real-credential';
const now = 1806990000000;
function signed(age = 0, user = { id: 123456789, first_name: 'Davlatbek' }) {
  const fields = new URLSearchParams({ auth_date: String(now / 1000 - age), user: JSON.stringify(user), query_id: 'fixture-query' });
  const check = [...fields.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k,v]) => `${k}=${v}`).join('\n');
  const key = createHmac('sha256', 'WebAppData').update(token).digest();
  fields.set('hash', createHmac('sha256', key).update(check).digest('hex'));
  return fields.toString();
}
describe('Telegram authentication rules', () => {
  it('accepts a signed Telegram identity', () => {
    expect(verifyMiniAppData(signed(), token, now)).toEqual({ id: 123456789, first_name: 'Davlatbek' });
  });
  it('rejects an unsigned or altered user id', () => {
    const altered = new URLSearchParams(signed());
    altered.set('user', JSON.stringify({ id: 999999999, first_name: 'Davlatbek' }));
    expect(() => verifyMiniAppData(altered.toString(), token, now)).toThrow('INVALID_TELEGRAM_DATA');
  });
  it('rejects another bot signature', () => {
    expect(() => verifyMiniAppData(signed(), 'other-fixture-token', now)).toThrow('INVALID_TELEGRAM_DATA');
  });
  it('expires after five minutes', () => {
    expect(LOGIN_TTL_SECONDS).toBe(300);
    expect(() => verifyMiniAppData(signed(301), token, now)).toThrow('EXPIRED_TELEGRAM_DATA');
    expect(verifyMiniAppData(signed(300), token, now).id).toBe(123456789);
  });
  it('rejects a timestamp too far in the future', () => {
    expect(() => verifyMiniAppData(signed(-31), token, now)).toThrow('EXPIRED_TELEGRAM_DATA');
  });
  it('rejects duplicated fields', () => {
    expect(() => verifyMiniAppData(`${signed()}&user={}`, token, now)).toThrow('INVALID_TELEGRAM_DATA');
  });
  it('maps the same Telegram id to the same account and distinct ids separately', () => {
    expect(telegramAccountId(123456789)).toBe(telegramAccountId(123456789));
    expect(telegramAccountId(123456789)).not.toBe(telegramAccountId(987654321));
    expect(telegramAccountId(123456789)).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-5[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  });
});