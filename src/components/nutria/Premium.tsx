import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Sparkles, Check, ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { requestPremium } from '@/lib/nutria.functions';
import { toast } from 'sonner';
export function Premium({onClose}:{onClose?:()=>void}) {
 const [contact,setContact]=useState(''); const [message,setMessage]=useState(''); const [busy,setBusy]=useState(false); const [sent,setSent]=useState(false); const send=useServerFn(requestPremium);
 return <section className="premium-panel">{onClose&&<Button variant="ghost" size="icon" className="close-panel" aria-label="Yopish" onClick={onClose}><X/></Button>}<span className="eyebrow"><Sparkles size={16}/> NUTRIA PREMIUM</span><h2>Koʻproq imkoniyat.<br/>Koʻproq nazorat.</h2><p className="premium-price">19 999 <span>soʻm / oy</span></p><p><Check size={17}/> Har kuni 10 ta AI tahlil</p><p><Check size={17}/> Barcha kuzatuv imkoniyatlari</p>{sent?<div className="success-message"><Check/>Soʻrovingiz yuborildi. Tez orada siz bilan bogʻlanamiz.</div>:<form onSubmit={async e=>{e.preventDefault();setBusy(true);try{await send({data:{contact,message}});setSent(true);}catch{toast.error('Soʻrov yuborilmadi. Qayta urinib koʻring.');}finally{setBusy(false);}}}><label>Telefon yoki Telegram<Input required minLength={3} maxLength={200} placeholder="+998 yoki @username" value={contact} onChange={e=>setContact(e.target.value)}/></label><label>Xabar (ixtiyoriy)<Input maxLength={1000} value={message} onChange={e=>setMessage(e.target.value)}/></label><Button variant="lime" size="lg" disabled={busy} type="submit">{busy?'Yuborilmoqda…':'Premium uchun murojaat'}<ArrowRight/></Button><small>Toʻlov avtomatik olinmaydi. Reja tasdiqlangandan keyin yoqiladi.</small></form>}</section>;
}
