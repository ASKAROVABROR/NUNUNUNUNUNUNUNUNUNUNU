import { describe, it, expect } from 'vitest';
import { consumedPortions, portionsSchema, largePortion, fitAdvice, remainingCalories } from './portions';
describe('consumed portions and advice', () => {
  it('does not estimate an egg without a count', () => {expect(portionsSchema.safeParse([{name:'Tuxum',quantity:0,unit:'piece'}]).success).toBe(false);});
  it('sends the two eggs the user actually ate', () => {expect(consumedPortions([{name:'Tuxum',quantity:2,unit:'piece'}])).toBe('Tuxum: 2 dona');});
  it('sends one consumed osh portion rather than the whole photo', () => {expect(consumedPortions([{name:'Osh',quantity:1,unit:'portion'}])).toBe('Osh: 1 porsiya');});
  it('warns about an unusually large single-person meal', () => {expect(largePortion([{name:'Osh',quantity:2000,unit:'g'}])).toBe(true); expect(largePortion([{name:'Osh',quantity:350,unit:'g'}])).toBe(false);});
  it('shows 2222 remaining kcal from the daily goal', () => {expect(remainingCalories(2500,278)).toBe(2222);});
  it('never recommends a portion above the remaining calories', () => {expect(fitAdvice([{name:'Osh',portion_g:350,kcal:700}],222)).toEqual([{name:'Osh',portion_g:111,kcal:222}]);});
});