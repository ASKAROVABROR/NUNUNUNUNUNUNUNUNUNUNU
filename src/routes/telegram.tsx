import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, Send, RotateCcw, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { signInTelegramMiniApp } from '@/lib/telegram.functions';
import { loadTelegramWebApp } from '@/lib/telegram-webapp';
import { pageHead } from '@/lib/meta';
import { Logo } from '@/components/nutria/Logo';
import { TelegramLogin } from '@/components/nutria/TelegramLogin';
import { Button } from '@/components/ui/button';
import { t } from '@/i18n/uz';

export const Route = createFileRoute('/telegram')({
  head: () => pageHead(t.telegram.title, t.telegram.description), component: TelegramEntry,
});
function TelegramEntry() {
  const login = useServerFn(signInTelegramMiniApp);
  const navigate = useNavigate();
  const router = useRouter();
  const started = useRef(false);
  const [state, setState] = useState<'loading' | 'external' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      try {
        const app = await loadTelegramWebApp();
        if (!app?.initData) { setState('external'); return; }
        app.ready(); app.expand();
        const credentials = await login({ data: { initData: app.initData } });
        const result = await supabase.auth.setSession(credentials);
        if (result.error) throw result.error;
        await router.invalidate();
        await navigate({ to: '/today', replace: true });
      } catch { setState('error'); }
    })();
  }, [login, navigate, router, attempt]);
  return <div className="auth-page"><header className="simple-header"><Logo /></header>
    <main className="auth-main"><div className="auth-heading">
      <span className="auth-leaf">{state === 'loading' ? <LoaderCircle className="spin" /> : <Send />}</span>
      <h1>{t.telegram.title}</h1>
      <p role={state === 'error' ? 'alert' : 'status'}>{state === 'loading' ? t.telegram.connecting : state === 'error' ? t.telegram.invalid : t.telegram.external}</p>
    </div>
    {state === 'error' && <Button className="mt-6" variant="outline" onClick={() => { started.current = false; setState('loading'); setAttempt(value => value + 1); }}><RotateCcw />{t.telegram.retry}</Button>}
    {state !== 'loading' && <><TelegramLogin /><Button variant="link" className="mt-4" asChild><Link to="/auth">{t.telegram.email}<ArrowRight /></Link></Button></>}
    </main></div>;
}