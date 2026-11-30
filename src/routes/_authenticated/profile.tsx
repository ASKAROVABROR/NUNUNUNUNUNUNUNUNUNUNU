import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { LogOut, UserRound, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { trackerOptions } from '@/lib/nutria.functions';
import { profileSchema, analysisLimit } from '@/lib/nutrition';
import { pageHead } from '@/lib/meta';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/integrations/supabase/client';
import { Shell } from '@/components/nutria/Shell';
import { GoalForm } from '@/components/nutria/GoalForm';
import { Premium } from '@/components/nutria/Premium';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
export const Route=createFileRoute('/_authenticated/profile')({head:()=>pageHead('Shaxsiy profil','Nutria profilingiz, kaloriya maqsadingiz va rejangizni boshqaring.'),loader:({context})=>context.queryClient.ensureQueryData(trackerOptions),component:Profile});
function Profile(){const {data}=useSuspenseQuery(trackerOptions);const {user}=useAuth();const qc=useQueryClient();const navigate=useNavigate();const [premium,setPremium]=useState(false);return <Shell><div className="page-title"><div><span className="eyebrow">SIZGA MOS NUTRIA</span><h1>Profil<span className="brand-period">.</span></h1><p>Maqsadingiz va shaxsiy maʼlumotlaringiz.</p></div><Button variant="outline" onClick={async()=>{await qc.cancelQueries();qc.clear();const {error}=await supabase.auth.signOut();if(error){toast.error('Chiqish amalga oshmadi.');return;}await navigate({to:'/auth',replace:true});}}><LogOut/>Chiqish</Button></div><div className="profile-layout"><section className="profile-panel"><div className="profile-identity"><span><UserRound size={26}/></span><div><h2>Shaxsiy maʼlumotlar</h2><p>{user?.email}</p></div></div><GoalForm initial={profileSchema.parse(data.profile)}/></section><aside>{premium?<Premium onClose={()=>setPremium(false)}/>:<section className="plan-status"><Sparkles size={28}/><span className="eyebrow">SIZNING REJANGIZ</span><h2>{data.profile.plan==='premium'?'Premium':'Bepul'}</h2><p>Kuniga {analysisLimit(data.profile.plan)} ta AI tahlil</p><div className="plan-usage"><strong>{data.usage}</strong> / {analysisLimit(data.profile.plan)} bugun ishlatildi</div>{data.profile.plan==='free'&&<Button variant="lime" size="lg" onClick={()=>setPremium(true)}><Sparkles/>Premiumga oʻtish</Button>}</section>}</aside></div></Shell>}
