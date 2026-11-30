import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2, Utensils, Plus } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { deleteMeal } from '@/lib/nutria.functions';
import { MealEditor } from './MealEditor';
import { mealSchema } from '@/lib/nutrition';
import type { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
type Meal=Database['public']['Tables']['meals']['Row'];
export function MealList({meals}:{meals:Meal[]}){const [editing,setEditing]=useState<string|null>(null);const [deleting,setDeleting]=useState<string|null>(null); const [busy,setBusy]=useState(false); const remove=useServerFn(deleteMeal);const qc=useQueryClient();
 if(!meals.length)return <div className="empty-state"><span><Utensils size={28}/></span><h3>Bugun hali ovqat qoʻshilmagan</h3><Button variant="secondary" asChild><Link to="/add"><Plus/>Ovqat qoʻshish</Link></Button></div>;
 return <div className="meal-list">{meals.map(meal=><article className="meal-row" key={meal.id}>{editing===meal.id?<MealEditor meal={mealSchema.parse(meal)} onSaved={()=>setEditing(null)} onCancel={()=>setEditing(null)}/>:<><span className="meal-symbol"><Utensils size={21}/></span><div className="meal-info"><h3>{meal.name}</h3><p>{new Date(meal.created_at).toLocaleTimeString('uz-UZ',{timeZone:'Asia/Tashkent',hour:'2-digit',minute:'2-digit'})} <span>·</span> {meal.portion_g} g</p></div><strong>{Math.round(meal.kcal)}<small>kkal</small></strong><Button variant="ghost" size="icon" title="Tahrirlash" aria-label={`${meal.name} tahrirlash`} onClick={()=>setEditing(meal.id)}><Pencil/></Button><Button variant="ghost" size="icon" title="Oʻchirish" aria-label={`${meal.name} oʻchirish`} onClick={()=>setDeleting(meal.id)}><Trash2/></Button></>}{deleting===meal.id&&<div className="delete-confirm"><p>Ovqatni oʻchirishni tasdiqlaysizmi?</p><Button variant="outline" onClick={()=>setDeleting(null)}>Bekor qilish</Button><Button variant="destructive" disabled={busy} onClick={async()=>{setBusy(true);try{await remove({data:{id:meal.id}});await qc.invalidateQueries({queryKey:['nutria-tracker']});setDeleting(null);}catch{toast.error('Ovqat oʻchirilmadi.');}finally{setBusy(false);}}}>Oʻchirish</Button></div>}</article>)}</div>
}
