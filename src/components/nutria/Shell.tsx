import { Link } from '@tanstack/react-router';
import { CalendarDays, CirclePlus, History, UserRound, Sparkles } from 'lucide-react';
import { Logo } from './Logo';
import { InstallButton } from './InstallButton';
import { Button } from '@/components/ui/button';
import { t } from '@/i18n/uz';
import type { ReactNode } from 'react';

const tabs = [
  { to: '/today', label: t.tabs.today, icon: CalendarDays },
  { to: '/add', label: t.tabs.add, icon: CirclePlus },
  { to: '/history', label: t.tabs.history, icon: History },
  { to: '/profile', label: t.tabs.profile, icon: UserRound },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  return <div className="tracker-shell">
    <header className="app-header"><Logo /><nav className="desktop-tabs">{tabs.map(tab => <Link key={tab.to} to={tab.to} activeProps={{ className: 'tab-active' }}><tab.icon size={18} />{tab.label}</Link>)}</nav><div className="app-header-actions"><InstallButton /><Button variant="secondary" asChild><Link to="/payment"><Sparkles />Premium</Link></Button></div></header>
    <main className="tracker-main">{children}</main>
    <nav className="bottom-tabs" aria-label="Asosiy menyu">{tabs.map(tab => <Link key={tab.to} to={tab.to} activeProps={{ className: 'tab-active' }}><tab.icon size={23} /><span>{tab.label}</span></Link>)}</nav>
  </div>;
}
