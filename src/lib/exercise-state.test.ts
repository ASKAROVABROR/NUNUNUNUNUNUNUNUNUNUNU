import { describe,it,expect } from 'vitest';
import {elapsedSeconds,exerciseCredit} from './exercise-state';
const base={elapsed_seconds:60,running_since:'2026-12-02T00:00:00Z',goal_seconds:180,kcal_per_second:0.5,status:'running'};
describe('exercise timer',()=>{
 it('counts cycling time while running',()=>expect(elapsedSeconds(base,Date.parse('2026-12-02T00:01:00Z'))).toBe(120));
 it('does not count paused time',()=>expect(elapsedSeconds({...base,status:'paused'},Date.parse('2026-12-02T01:00:00Z'))).toBe(60));
 it('keeps only performed time after stop',()=>expect(exerciseCredit({...base,status:'stopped'},Date.parse('2026-12-02T01:00:00Z'))).toBe(30));
 it('caps credit when the task finishes',()=>expect(exerciseCredit(base,Date.parse('2026-12-02T01:00:00Z'))).toBe(90));
});