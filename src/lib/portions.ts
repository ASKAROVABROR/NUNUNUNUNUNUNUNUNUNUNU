import { z } from 'zod';

export const portionSchema = z.object({
  name: z.string().trim().min(1).max(200),
  quantity: z.number().finite().positive().max(20000),
  unit: z.enum(['g', 'piece', 'portion']),
});
export type Portion = z.infer<typeof portionSchema>;
export const portionsSchema = z.array(portionSchema).min(1).max(20);
export function largePortion(portions: Portion[]) {
  return portions.some(p => p.quantity > (p.unit === 'g' ? 1500 : p.unit === 'piece' ? 20 : 5));
}
export function consumedPortions(portions: Portion[]) {
  return portions.map(p => `${p.name}: ${p.quantity} ${p.unit === 'g' ? 'gramm' : p.unit === 'piece' ? 'dona' : 'porsiya'}`).join('; ');
}
export function remainingCalories(target: number, eaten: number) { return Math.max(0, Math.round(target - eaten)); }
export function fitAdvice(items: {name: string; portion_g: number; kcal: number}[], budget: number) {
  return items.filter(i => i.kcal > 0 && budget > 0).map(i => {
    const ratio = Math.min(1, budget / i.kcal);
    // A tiny epsilon prevents exact ratios such as 111.00000000000001 from rounding down twice.
    return {name: i.name, portion_g: Math.floor(i.portion_g * ratio + 1e-9), kcal: Math.min(budget, Math.floor(i.kcal * ratio + 1e-9))};
  }).filter(i => i.portion_g > 0);
}