import { describe, expect, it } from 'vitest';
import { exerciseMinutes, getExercisePlan } from './exercise';

describe('exercise recommendations', () => {
  it('calculates walking time for 930 excess kcal at 70 kg', () => {
    expect(exerciseMinutes(930, 70, 'walk')).toBe(217);
  });

  it('calculates running time for 930 excess kcal at 70 kg', () => {
    expect(exerciseMinutes(930, 70, 'run')).toBe(95);
  });

  it('calculates cycling time for 930 excess kcal at 70 kg', () => {
    expect(exerciseMinutes(930, 70, 'cycle')).toBe(127);
  });

  it('offers all three exercise options for excess calories', () => {
    expect(getExercisePlan(930, 70).map((option) => option.kind)).toEqual(['walk', 'run', 'cycle']);
  });

  it('offers no exercise task at or below the calorie goal', () => {
    expect(getExercisePlan(0, 70)).toEqual([]);
    expect(getExercisePlan(-100, 70)).toEqual([]);
  });
});
