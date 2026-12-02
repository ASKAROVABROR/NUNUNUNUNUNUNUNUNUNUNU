import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Sparkles, LoaderCircle } from 'lucide-react';
import { getFoodAdvice } from '@/lib/premium.functions';
import { remainingCalories } from '@/lib/portions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { t } from '@/i18n/uz';
export function FoodCoach({plan,name,target,eaten}:{plan:string;name:string;target:number;eaten:number}){
 const [food,setFood]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const [answer,setAnswer]=useState<{remaining:number;items:{name:string;portion_g:number;kcal:number}[]}|null>(null);
 const ask=useServerFn(getFoodAdvice);const qc=useQueryClient();const remaining=remainingCalories(target,eaten);
 return <section className="food-coach"><div className="section-row"><h2><Sparkles/>{t.coach.title}</h2></div><p className="coach-budget">{t.coach.remaining(name,remaining)}</p>{plan!=='premium'?<><p>{t.coach.premium}</p><Button variant="secondary" asChild><Link to="/payment">Premium</Link></Button></>:remaining===0?<p>{t.coach.zero}</p>:<><form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');setAnswer(null);try{const r=await ask({data:{food}});if(r.ok)setAnswer(r);else setError(r.reason==='limit'?t.coach.limit:r.reason==='premium'?t.coach.premium:t.retry);}catch{setError(t.retry);}finally{setBusy(false);await qc.invalidateQueries({queryKey:['nutria-tracker']});}}}><label htmlFor="coach-food">{t.coach.label}</label><div className="coach-input"><Input id="coach-food" value={food} onChange={e=>setFood(e.target.value)} placeholder={t.coach.placeholder} maxLength={500} required disabled={busy}/><Button disabled={busy||!food.trim()}>{busy?<LoaderCircle className="spin"/>:<Sparkles/>}{busy?t.coach.loading:t.coach.ask}</Button></div></form>{error&&<p className="error-message" role="alert">{error}</p>}{answer&&<div className="coach-answer"><p>{t.coach.alternatives}</p>{answer.items.map((i,n)=><div className="coach-option" key={n}><strong>{i.name}</strong><span>{i.portion_g} g · {i.kcal} kkal</span></div>)}</div>}</>}<small>{t.coach.estimate}</small></section>;
}