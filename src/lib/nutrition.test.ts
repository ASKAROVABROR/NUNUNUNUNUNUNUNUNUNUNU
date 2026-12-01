import { describe,it,expect } from 'vitest';
import { calculateTarget,analysisLimit,PREMIUM_PRICE,dayKey,analysisSchema,uzDateTime } from './nutrition';
const person={gender:'male' as const,weight_kg:70,height_cm:170,age:25,activity:1.2,goal:'maintain' as const};
describe('Nutria nutrition rules',()=>{
 it('uses Mifflin-St Jeor times activity',()=>expect(calculateTarget(person)).toBe(1971));
 it('subtracts 500 kcal for weight loss',()=>expect(calculateTarget({...person,goal:'lose'})).toBe(1471));
 it('adds 300 kcal for weight gain',()=>expect(calculateTarget({...person,goal:'gain'})).toBe(2271));
 it('uses female Mifflin-St Jeor constant',()=>expect(calculateTarget({...person,gender:'female'})).toBe(1772));
 it('allows 3 free analyses per day',()=>expect(analysisLimit('free')).toBe(3));
 it('allows 10 premium analyses per day',()=>expect(analysisLimit('premium')).toBe(10));
 it('sets monthly premium price to 19 999',()=>expect(PREMIUM_PRICE).toBe(19999));
 it('uses Uzbekistan midnight for the daily limit',()=>expect(dayKey('2026-11-30T19:01:00Z')).toBe('2026-12-01'));
 it('formats admin timestamps consistently in Tashkent',()=>expect(uzDateTime('2026-12-01T05:23:43.547585+00:00')).toBe('1-dekabr, 2026, 10:23'));
 it('rejects malformed analysis values',()=>expect(analysisSchema.safeParse({items:[{name:'Palov',kcal:-1}],total:{},confidence:'certain'}).success).toBe(false));
});
