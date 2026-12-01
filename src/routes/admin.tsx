import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Clock3,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { approvePremium, getAdminDashboard, lockAdmin, unlockAdmin } from '@/lib/admin.functions';
import { pageHead } from '@/lib/meta';
import { Logo } from '@/components/nutria/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const Route = createFileRoute('/admin')({
  head: () => {
    const head = pageHead(
      'Premium so‘rovlarini boshqarish',
      'Nutria administratori uchun himoyalangan Premium so‘rovlarini ko‘rish va tasdiqlash sahifasi.',
    );
    return { meta: [...head.meta, { name: 'robots', content: 'noindex, nofollow' }] };
  },
  loader: () => getAdminDashboard(),
  component: AdminPage,
});

function AdminPage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const unlock = useServerFn(unlockAdmin);
  const lock = useServerFn(lockAdmin);
  const approve = useServerFn(approvePremium);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function submitPin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await unlock({ data: { pin } });
      if (!result.ok) {
        setError('PIN noto‘g‘ri. Qayta urinib ko‘ring.');
        return;
      }
      setPin('');
      await router.invalidate();
    } catch {
      setError('Kirish amalga oshmadi. Qayta urinib ko‘ring.');
    } finally {
      setBusy(false);
    }
  }

  if (!data.unlocked) {
    return (
      <div className="admin-page admin-login-page">
        <header className="simple-header">
          <Logo />
          <Button variant="ghost" asChild>
            <Link to="/"><ArrowLeft />Bosh sahifa</Link>
          </Button>
        </header>
        <main className="admin-login-card">
          <span className="admin-lock"><LockKeyhole size={30} /></span>
          <span className="eyebrow">NUTRIA BOSHQARUVI</span>
          <h1>Admin panel<span className="brand-period">.</span></h1>
          <p>Premium so‘rovlarini ko‘rish va tasdiqlash uchun PIN kiriting.</p>
          <form onSubmit={submitPin}>
            <label htmlFor="admin-pin">4 xonali PIN</label>
            <div className="admin-pin-field">
              <KeyRound size={19} />
              <Input
                id="admin-pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                pattern="[0-9]{4}"
                maxLength={4}
                required
                autoFocus
                placeholder="••••"
                value={pin}
                onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
              />
            </div>
            {error && <p className="error-message" role="alert">{error}</p>}
            <Button variant="lime" size="lg" type="submit" disabled={busy || pin.length !== 4}>
              {busy ? <LoaderCircle className="spin" /> : <ShieldCheck />}
              {busy ? 'Tekshirilmoqda…' : 'Admin panelga kirish'}
              {!busy && <ArrowRight />}
            </Button>
          </form>
          <small><ShieldCheck size={14} /> Kirish himoyalangan va 8 soatdan keyin tugaydi.</small>
        </main>
      </div>
    );
  }

  const pending = data.requests.filter((request) => request.status === 'pending').length;
  const approved = data.requests.filter((request) => request.status === 'approved').length;

  return (
    <div className="admin-page">
      <header className="admin-header">
        <Logo />
        <div className="admin-header-title"><ShieldCheck size={17} /> Administrator</div>
        <Button
          variant="outline"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await lock();
              await router.invalidate();
            } finally {
              setBusy(false);
            }
          }}
        >
          <LogOut />Chiqish
        </Button>
      </header>
      <main className="admin-main">
        <div className="admin-title-row">
          <div>
            <span className="eyebrow"><Sparkles size={14} /> PREMIUM BOSHQARUVI</span>
            <h1>So‘rovlar<span className="brand-period">.</span></h1>
            <p>Foydalanuvchi bilan bog‘laning, so‘ng Premiumni tasdiqlang.</p>
          </div>
          <Button variant="outline" onClick={() => void router.invalidate()} disabled={busy}>
            Yangilash
          </Button>
        </div>

        <section className="admin-stats" aria-label="Premium statistikasi">
          <div><span className="admin-stat-icon"><Clock3 /></span><p>Kutilayotgan so‘rovlar</p><strong>{pending}</strong></div>
          <div><span className="admin-stat-icon lime"><BadgeCheck /></span><p>Tasdiqlangan so‘rovlar</p><strong>{approved}</strong></div>
          <div><span className="admin-stat-icon cream"><MessageSquareText /></span><p>Jami so‘rovlar</p><strong>{data.requests.length}</strong></div>
        </section>

        <section className="admin-requests">
          <div className="section-row">
            <h2><MessageSquareText size={21} /> Premium so‘rovlari</h2>
            <span className="admin-list-count">{data.requests.length} ta</span>
          </div>
          {data.requests.length === 0 ? (
            <div className="empty-state">
              <span><MessageSquareText size={30} /></span>
              <h3>Hozircha Premium so‘rovlari yo‘q</h3>
            </div>
          ) : (
            <div className="admin-request-list">
              {data.requests.map((request) => (
                <article className="admin-request" key={request.id}>
                  <div className="admin-request-person">
                    <span><UserRound size={22} /></span>
                    <div>
                      <h3>{request.contact}</h3>
                      <time dateTime={request.created_at}>
                        {new Intl.DateTimeFormat('uz-UZ', {
                          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                          timeZone: 'Asia/Tashkent',
                        }).format(new Date(request.created_at))}
                      </time>
                    </div>
                  </div>
                  <div className="admin-request-message">
                    {request.message || 'Qo‘shimcha xabar qoldirilmagan'}
                  </div>
                  <div className="admin-request-actions">
                    <span className={request.current_plan === 'premium' ? 'admin-status approved' : 'admin-status'}>
                      {request.current_plan === 'premium' ? <BadgeCheck /> : <Clock3 />}
                      {request.current_plan === 'premium' ? 'Premium faol' : 'Bepul reja'}
                    </span>
                    {request.status === 'pending' ? (
                      <Button
                        variant="lime"
                        disabled={busyId === request.id}
                        onClick={async () => {
                          setBusyId(request.id);
                          try {
                            await approve({ data: { requestId: request.id } });
                            toast.success('Premium muvaffaqiyatli tasdiqlandi.');
                            await router.invalidate();
                          } catch {
                            toast.error('Premium tasdiqlanmadi. Qayta urinib ko‘ring.');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                      >
                        {busyId === request.id ? <LoaderCircle className="spin" /> : <Check />}
                        {busyId === request.id ? 'Tasdiqlanmoqda…' : 'Premiumni tasdiqlash'}
                      </Button>
                    ) : (
                      <span className="admin-approved-label"><Check /> Tasdiqlangan</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
