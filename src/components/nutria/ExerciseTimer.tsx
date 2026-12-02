import { useEffect, useState, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Play, Pause, Square, Check, X, Bike, Activity, Footprints } from 'lucide-react';
import { updateExercise } from '@/lib/premium.functions';
import { getExercisePlan, type ExerciseKind } from '@/lib/exercise';
import { elapsedSeconds,exerciseCredit,timerLabel,type TimerState } from '@/lib/exercise-state';
import { Button } from '@/components/ui/button';
import { t } from '@/i18n/uz';
import { toast } from 'sonner';
type Session=TimerState & {kind:string};
export function ExerciseTimer({session,excess,weight,plan,name}:{session:Session|null;excess:number;weight:number;plan:string;name:string}){
 const [now,setNow]=useState(Date.now());const [busy,setBusy]=useState(false);const [kind,setKind]=useState<ExerciseKind>('walk');
 const update=useServerFn(updateExercise);const qc=useQueryClient();const finishing=useRef(false);
 const elapsed=elapsedSeconds(session,now);const credited=exerciseCredit(session,now);const remaining=Math.max(0,Math.round(excess-credited));
 const selected=session?.kind==='walk'||session?.kind==='run'||session?.kind==='cycle'?session.kind:kind;
 async function act(action:'start'|'pause'|'stop'|'complete'|'skip'){
  setBusy(true);try{await update({data:{action,kind:selected}});await qc.invalidateQueries({queryKey:['nutria-tracker']});setNow(Date.now());}catch{toast.error(t.error);}finally{setBusy(false);}
 }
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id);},[]);
 useEffect(()=>{if(session?.status==='running'&&elapsed>=session.goal_seconds&&!finishing.current){finishing.current=true;void act('complete').finally(()=>{finishing.current=false;});}},[elapsed,session?.status,session?.goal_seconds]);
 if(excess<=0&&!session)return null;
 const options=getExercisePlan(Math.max(0,excess-credited),weight);
 return <section className="exercise-section"><div className="exercise-heading"><span className="exercise-symbol"><Activity/></span><div><span className="eyebrow">{t.timer.title}</span><h2>{t.exercise.title(name,Math.round(excess))}</h2><p>{t.timer.caution}</p></div></div>{options.length>0&&<div className="exercise-options">{options.map(o=>{const Icon=o.kind==='cycle'?Bike:o.kind==='run'?Activity:Footprints;return <article className={`exercise-option ${selected===o.kind?'exercise-selected':''}`} key={o.kind}><span className="exercise-option-icon"><Icon/></span><div><h3>{t.exercise.options[o.kind].name}</h3><p>{t.exercise.options[o.kind].note}</p></div><strong>{t.exercise.duration(Math.floor(o.minutes/60),o.minutes%60)}</strong>{plan==='premium'&&!session?.elapsed_seconds&&session?.status!=='running'&&<Button variant="secondary" onClick={()=>setKind(o.kind)} disabled={busy} aria-pressed={selected===o.kind}>{t.exercise.options[o.kind].name}</Button>}</article>;})}</div>}{plan!=='premium'?<div className="timer-controls"><p>{t.timer.premium}</p><Button variant="lime" asChild><Link to="/payment">Premium</Link></Button></div>:<div className="exercise-timer"><div className="timer-summary"><span>{t.exercise.options[selected].name}</span><strong className="timer-clock" aria-label="Mashq taymeri">{timerLabel(elapsed)}</strong><small>{session?.status==='running'?t.timer.running:session?.status==='paused'?t.timer.paused:session?.status==='skipped'?t.timer.skippedLabel:session?.status==='completed'?t.timer.complete:t.timer.stopped}</small></div><progress max={session?.goal_seconds||1} value={elapsed}/><div className="timer-progress"><span>{t.timer.credit(Math.floor(credited))}</span><strong>{remaining===0?t.timer.cleared:t.timer.remaining(remaining)}</strong></div><div className="timer-controls">{session?.status==='running'?<Button variant="lime" onClick={()=>void act('pause')} disabled={busy}><Pause/>{t.timer.pause}</Button>:remaining>0&&<Button variant="lime" onClick={()=>void act('start')} disabled={busy}><Play/>{session&&elapsed>0?t.timer.resume:t.timer.start}</Button>}{session&&session.status!=='completed'&&<Button variant="secondary" onClick={()=>void act('stop')} disabled={busy}><Square/>{t.timer.stop}</Button>}<Button variant="secondary" onClick={()=>void act('complete')} disabled={busy||!session||elapsed<session.goal_seconds}><Check/>{t.timer.done}</Button>{session?.status!=='completed'&&<Button variant="secondary" onClick={()=>void act('skip')} disabled={busy}><X/>{t.timer.skipped}</Button>}</div></div>}<div className="exercise-notes"><small>{t.exercise.estimate}</small></div></section>;
}