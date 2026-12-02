import { createHash, timingSafeEqual } from 'node:crypto';
import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader, useSession } from '@tanstack/react-start/server';
import { z } from 'zod';

type AdminSession = { unlocked?: boolean };

function openAdminSession(secret: string) {
  return useSession<AdminSession>({
    password: secret,
    name: 'nutria-admin',
    maxAge: 60 * 60 * 8,
    // The editor preview is embedded cross-site; Secure + None keeps the admin session available there.
    cookie: { httpOnly: true, secure: true, sameSite: 'none', path: '/' },
  });
}

function pinMatches(input: string, expected: string): boolean {
  const supplied = createHash('sha256').update(input, 'utf8').digest();
  const actual = createHash('sha256').update(expected, 'utf8').digest();
  return timingSafeEqual(supplied, actual);
}

async function requireAdmin(secret: string | undefined) {
  if (!secret) throw new Error('Admin sessiyasi sozlanmagan.');
  const session = await openAdminSession(secret);
  if (!session.data.unlocked) throw new Error('Admin ruxsati talab qilinadi.');
  return session;
}

export const unlockAdmin = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) =>
    z.object({ pin: z.string().regex(/^\d{4}$/) }).parse(input),
  )
  .handler(async ({ data }) => {
    const expectedPin = process.env['NUTRIA_ADMIN_PIN'];
    const sessionSecret = process.env['NUTRIA_ADMIN_SESSION_SECRET'];
    if (!expectedPin || !sessionSecret) throw new Error('Admin kirishi sozlanmagan.');

    if (!pinMatches(data.pin, expectedPin)) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      return { ok: false as const };
    }

    const session = await openAdminSession(sessionSecret);
    await session.update({ unlocked: true });
    return { ok: true as const };
  });

export const lockAdmin = createServerFn({ method: 'POST' }).handler(async () => {
  const sessionSecret = process.env['NUTRIA_ADMIN_SESSION_SECRET'];
  if (!sessionSecret) throw new Error('Admin sessiyasi sozlanmagan.');
  const session = await openAdminSession(sessionSecret);
  await session.clear();
  return { ok: true as const };
});

export const getAdminDashboard = createServerFn({ method: 'GET' }).handler(async () => {
  setResponseHeader('cache-control', 'no-store');
  const sessionSecret = process.env['NUTRIA_ADMIN_SESSION_SECRET'];
  if (!sessionSecret) throw new Error('Admin sessiyasi sozlanmagan.');
  const session = await openAdminSession(sessionSecret);
  if (!session.data.unlocked) return { unlocked: false as const };

  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin
    .from('premium_requests')
    .select('id, user_id, contact, message, created_at, status, receipt_path, profiles!inner(plan)')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('Admin premium requests failed', error.code);
    throw new Error('Premium so‘rovlarini yuklab bo‘lmadi.');
  }

  const settings = await supabaseAdmin.from('payment_settings').select('*').eq('id',true).single();
  if(settings.error) throw new Error('To‘lov sozlamalari yuklanmadi.');
  return {
    unlocked: true as const,
    settings: settings.data,
    requests: data.map(({ profiles, ...request }) => ({
      ...request,
      current_plan: profiles.plan,
    })),
  };
});

export const approvePremium = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) =>
    z.object({ requestId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data }) => {
    await requireAdmin(process.env['NUTRIA_ADMIN_SESSION_SECRET']);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.rpc('approve_premium_request', {
      _request_id: data.requestId,
    });

    if (error) {
      console.error('Premium approval failed', error.code);
      throw new Error('Premium tasdiqlanmadi.');
    }
    return { ok: true as const };
  });

export const savePaymentSettings = createServerFn({method:'POST'})
 .inputValidator((input:unknown)=>z.object({destination:z.string().trim().max(100),recipient:z.string().trim().max(100)}).parse(input))
 .handler(async({data})=>{
  await requireAdmin(process.env['NUTRIA_ADMIN_SESSION_SECRET']);
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const result=await supabaseAdmin.from('payment_settings').update(data).eq('id',true);
  if(result.error) throw new Error('To‘lov sozlamalari saqlanmadi.');
  return {ok:true};
 });
export const getAdminReceipt = createServerFn({method:'POST'})
 .inputValidator((input:unknown)=>z.object({requestId:z.string().uuid()}).parse(input))
 .handler(async({data})=>{
  await requireAdmin(process.env['NUTRIA_ADMIN_SESSION_SECRET']);
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const row=await supabaseAdmin.from('premium_requests').select('receipt_path').eq('id',data.requestId).single();
  if(row.error || !row.data.receipt_path) throw new Error('Chek topilmadi.');
  const receipt=await supabaseAdmin.storage.from('payment-receipts').download(row.data.receipt_path);
  if(receipt.error || !receipt.data) throw new Error('Chek yuklanmadi.');
  return {type:receipt.data.type,base64:Buffer.from(await receipt.data.arrayBuffer()).toString('base64')};
 });
