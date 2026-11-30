import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveMeal } from '@/lib/nutria.functions';
import type { MealInput } from '@/lib/nutrition';
import { toast } from 'sonner';
import { t } from '@/i18n/uz';
export function MealEditor({meal,onSaved,onCancel}:{meal:MealInput;onSaved:()=>void;onCancel?:()=>void}){
 const [form,setForm]=useState(meal);const [busy,setBusy]=useState(false); const save=useServerFn(saveMeal);const qc=useQueryClient();
 const fields=[['portion_g','Porsiya','g'],['kcal','Kaloriya','kkal'],['protein_g','Oqsil','g'],['fat_g','Yogʻ','g'],['carbs_g','Uglevod','g']] as const;
 return <form className="meal-editor" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await save({data:form});await qc.invalidateQueries({queryKey:['nutria-tracker']});toast.success(t.saved);onSaved();}catch{toast.error(t.error);}finally{setBusy(false);}}}><label>Ovqat nomi<Input required maxLength={200} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><div className="number-grid">{fields.map(([key,label,unit])=><label key={key}>{label} <span>({unit})</span><Input required type="number" min={0} max={20000} step="0.1" value={form[key]} onChange={e=>{const value=Number(e.target.value);if(key==='portion_g'&&form.portion_g>0){const ratio=value/form.portion_g;setForm({...form,portion_g:value,kcal:Math.round(form.kcal*ratio),protein_g:Math.round(form.protein_g*ratio*10)/10,fat_g:Math.round(form.fat_g*ratio*10)/10,carbs_g:Math.round(form.carbs_g*ratio*10)/10});}else setForm({...form,[key]:value});}}/></label>)}</div><p className="estimate-note">{t.estimate}</p><div className="form-actions">{onCancel&&<Button variant="outline" type="button" onClick={onCancel}>Bekor qilish</Button>}<Button size="lg" disabled={busy} type="submit">{busy?'Saqlanmoqda…':'Saqlash'}</Button></div></form>
}
