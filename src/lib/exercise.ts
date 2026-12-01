export type ExerciseKind = 'walk' | 'run' | 'cycle';

const MET_VALUES: Record<ExerciseKind, number> = {
  walk: 3.5,
  run: 8,
  cycle: 6,
};

export function exerciseMinutes(excessKcal: number, weightKg: number, kind: ExerciseKind) {
  if (excessKcal <= 0 || weightKg <= 0) return 0;
  // Standard MET estimate: kcal/minute = MET × 3.5 × kg / 200.
  return Math.ceil((excessKcal * 200) / (MET_VALUES[kind] * 3.5 * weightKg));
}

export function getExercisePlan(excessKcal: number, weightKg: number) {
  if (excessKcal <= 0) return [];
  return (Object.keys(MET_VALUES) as ExerciseKind[]).map((kind) => ({
    kind,
    minutes: exerciseMinutes(excessKcal, weightKg, kind),
  }));
}
