type TelegramWebApp = { initData: string; ready: () => void; expand: () => void };
declare global {
  interface Window { Telegram?: { WebApp?: TelegramWebApp } }
}

let sdkPromise: Promise<TelegramWebApp | undefined> | undefined;
export function loadTelegramWebApp() {
  if (!sdkPromise) sdkPromise = new Promise<TelegramWebApp | undefined>((resolve, reject) => {
    if (window.Telegram?.WebApp) { resolve(window.Telegram.WebApp); return; }
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-web-app.js';
    script.async = true;
    script.onload = () => resolve(window.Telegram?.WebApp);
    script.onerror = () => { sdkPromise = undefined; reject(new Error('TELEGRAM_SDK_FAILED')); };
    document.head.appendChild(script);
  });
  return sdkPromise;
}
