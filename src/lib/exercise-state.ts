export type TimerState = {elapsed_seconds: number; running_since: string | null; goal_seconds: number; kcal_per_second: number; status: string};
export function elapsedSeconds(s: TimerState | null, now = Date.now()) {
  if (!s) return 0;
  const live = s.status === 'running' && s.running_since ? Math.max(0, (now - Date.parse(s.running_since)) / 1000) : 0;
  return Math.min(s.goal_seconds, Number(s.elapsed_seconds) + live);
}
export function exerciseCredit(s: TimerState | null, now = Date.now()) {
  return s ? elapsedSeconds(s, now) * Number(s.kcal_per_second) : 0;
}
export function timerLabel(seconds: number) {
  const n = Math.max(0, Math.floor(seconds));
  return [Math.floor(n/3600), Math.floor(n/60)%60, n%60].map(v => String(v).padStart(2,'0')).join(':');
}