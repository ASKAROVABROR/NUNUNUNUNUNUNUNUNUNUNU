import { Link } from '@tanstack/react-router';
import { Sparkles, Check, ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Premium({ onClose }: { onClose?: () => void }) {
  return <section className="premium-panel">
    {onClose && <Button variant="ghost" size="icon" className="close-panel" aria-label="Yopish" onClick={onClose}><X /></Button>}
    <span className="eyebrow"><Sparkles size={16} /> NUTRIA PREMIUM</span>
    <h2>Koʻproq imkoniyat.<br />Koʻproq nazorat.</h2>
    <p className="premium-price">19 999 <span>soʻm / oy</span></p>
    <p><Check size={17} /> Har kuni 10 ta AI tahlil</p>
    <p><Check size={17} /> AI porsiya maslahati va mashq taymeri</p>
    <Button variant="lime" size="lg" asChild><Link to="/payment">To‘lov va chek yuborish<ArrowRight /></Link></Button>
    <small>Toʻlov avtomatik olinmaydi. Premium administrator chekni tasdiqlagandan keyin yoqiladi.</small>
  </section>;
}
