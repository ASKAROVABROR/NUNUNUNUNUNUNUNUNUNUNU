import { z } from 'zod';
export const PREMIUM_PRICE = 19999;
export const analysisLimit = (plan: string) => plan === 'premium' ? 10 : 3;
export const dayKey = (date: Date | string = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date));
export const profileSchema = z.object({ full_name: z.string().trim().max(80), gender: z.enum(['male','female']), age: z.coerce.number().int().min(14).max(100), height_cm: z.coerce.number().min(100).max(230), weight_kg: z.coerce.number().min(30).max(300), activity: z.coerce.number().refine(n => [1.2,1.375,1.55,1.725,1.9].includes(n)), goal: z.enum(['lose','maintain','gain']), daily_kcal_target: z.coerce.number().int().min(1).max(10000), onboarded: z.boolean() });
export type GoalData = z.infer<typeof profileSchema>;
export function calculateTarget(p: Pick<GoalData,'gender'|'weight_kg'|'height_cm'|'age'|'activity'|'goal'>) {
  const bmr = 10*p.weight_kg + 6.25*p.height_cm - 5*p.age + (p.gender === 'male' ? 5 : -161);
  return Math.round(bmr*p.activity + ({ lose: -500, maintain: 0, gain: 300 }[p.goal]));
}
const number = z.number().finite().min(0).max(20000);
export const mealSchema = z.object({ id: z.string().uuid().optional(), name: z.string().trim().min(1).max(200), kcal: number, protein_g: number, fat_g: number, carbs_g: number, portion_g: number, source: z.enum(['text','photo']), image_url: z.string().max(300).nullable() });
export type MealInput = z.infer<typeof mealSchema>;
export const analysisSchema = z.object({ items: z.array(z.object({ name: z.string().min(1).max(200), portion_g: number, kcal: number, protein_g: number, fat_g: number, carbs_g: number })).min(1).max(20), total: z.object({ kcal: number, protein_g: number, fat_g: number, carbs_g: number }), confidence: z.enum(['low','medium','high']) });
export function aggregateDays(meals: {created_at: string; kcal: number}[], count: number, now = new Date()) {
  return Array.from({length: count}, (_,i) => {
    const date = new Date(now); date.setUTCDate(date.getUTCDate() - (count-1-i));
    const key = dayKey(date);
    return { day: key, label: String(Number(key.slice(-2))), kcal: meals.filter(m => dayKey(m.created_at) === key).reduce((sum,m) => sum + Number(m.kcal),0) };
  });
}
const months=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const weekdays=['yakshanba','dushanba','seshanba','chorshanba','payshanba','juma','shanba'];
/** Uzbek date labels without relying on browser locale data. */
export function uzDate(key=dayKey(),weekday=false){const [y=1970,m=1,d=1]=key.split('-').map(Number);const w=weekdays[new Date(Date.UTC(y,m-1,d)).getUTCDay()];return `${weekday?w+', ':''}${d}-${months[m-1]}`;}
/** Deterministic Tashkent timestamp for SSR and every browser locale. */
export function uzDateTime(value: string) {
  const date = new Date(value); date.setUTCHours(date.getUTCHours() + 5);
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getUTCDate()}-${months[date.getUTCMonth()]}, ${date.getUTCFullYear()}, ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}
