import { useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { LoaderCircle, Send, ExternalLink, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { beginTelegramLogin, checkTelegramLogin } from '@/lib/telegram.functions';
import { Button } from '@/components/ui/button';
import { t } from '@/i18n/uz';

export function TelegramLogin() {
  const begin = useServerFn(beginTelegramLogin);
  const check = useServerFn(checkTelegramLogin);
  const navigate = useNavigate();
  const router = useRouter();
  const [challenge, setChallenge] = useState<Awaited<ReturnType<typeof begin>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const generation = useRef(0);
  useEffect(() => {
    if (!challenge) return;
    const current = ++generation.current;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const deadline = Date.now() + challenge.expiresIn * 1000;
    const poll = async () => {
      if (current !== generation.current) return;
      if (Date.now() > deadline) { setChallenge(null); setError(t.telegram.expired); return; }
      try {
        const result = await check({ data: { id: challenge.id, pollKey: challenge.pollKey } });
        if (current !== generation.current) return;
        if (result.status === 'approved') {
          const session = await supabase.auth.setSession(result.session);
          if (session.error) throw session.error;
          await router.invalidate();
          await navigate({ to: '/today' });
          return;
        }
        if (result.status === 'expired') { setChallenge(null); setError(t.telegram.expired); return; }
        timeout = setTimeout(() => void poll(), 2000);
      } catch { setChallenge(null); setError(t.telegram.unavailable); }
    };
    timeout = setTimeout(() => void poll(), 2000);
    return () => { generation.current++; if (timeout) clearTimeout(timeout); };
  }, [challenge, check, navigate, router]);
  return <div className="mt-6 flex flex-col gap-3">
    {challenge ? <>
      <p role="status" className="text-sm text-muted-foreground">{t.telegram.waiting}</p>
      <Button size="lg" asChild><a href={challenge.botUrl} target="_blank" rel="noopener noreferrer"><Send />{t.telegram.openBot}<ExternalLink /></a></Button>
      <Button variant="ghost" onClick={() => { generation.current++; setChallenge(null); }}><X />{t.telegram.cancel}</Button>
    </> : <Button variant="outline" size="lg" disabled={busy} onClick={async () => {
      setError(''); setBusy(true);
      try { setChallenge(await begin()); } catch { setError(t.telegram.unavailable); }
      finally { setBusy(false); }
    }}>{busy ? <LoaderCircle className="spin" /> : <Send />}{busy ? t.telegram.opening : t.telegram.button}</Button>}
    {error && <p role="alert" className="error-message">{error}</p>}
  </div>;
}
