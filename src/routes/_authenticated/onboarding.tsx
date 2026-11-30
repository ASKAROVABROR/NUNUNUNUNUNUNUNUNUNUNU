import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { trackerOptions } from '@/lib/nutria.functions';
import { pageHead } from '@/lib/meta';
import { GoalForm } from '@/components/nutria/GoalForm';
import { Logo } from '@/components/nutria/Logo';
import { profileSchema } from '@/lib/nutrition';
export const Route=createFileRoute('/_authenticated/onboarding')({head:()=>pageHead('Shaxsiy maqsadingiz','Tana oʻlchovlaringiz va faolligingizga mos kunlik kaloriya maqsadini belgilang.'),loader:({context})=>context.queryClient.ensureQueryData(trackerOptions),component:Onboarding});
function Onboarding(){const {data}=useSuspenseQuery(trackerOptions);const navigate=useNavigate();return <div className="onboarding-page"><header className="simple-header"><Logo/><span className="eyebrow">SIZGA MOS MAQSAD</span></header><main className="onboarding-main"><span className="eyebrow">TANISHIB OLAMIZ</span><h1>Sizning maqsadingiz.<br/>Sizning Nutriangiz.</h1><p>Kunlik ehtiyojingizni birga hisoblaymiz.</p><GoalForm initial={profileSchema.parse(data.profile)} onboarding onSaved={()=>void navigate({to:'/today'})}/><p className="muted-note">Nutria tibbiy maslahat oʻrnini bosmaydi. Maxsus ehtiyojlar uchun mutaxassis bilan maslahatlashing.</p></main></div>}
