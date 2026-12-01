import { createFileRoute, Link, redirect } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Plus, Flame, ArrowUpRight, Leaf, Sparkles, Footprints, Activity, Bike } from 'lucide-react';
import { trackerOptions } from '@/lib/nutria.functions';
import { dayKey, uzDate } from '@/lib/nutrition';
import { getExercisePlan } from '@/lib/exercise';
import { pageHead } from '@/lib/meta';
import { t } from '@/i18n/uz';
import { Shell } from '@/components/nutria/Shell';
import { MealList } from '@/components/nutria/MealList';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/_authenticated/today')({
  head: () => pageHead('Bugungi ovqatlar', 'Bugungi kaloriya, makronutrientlar va ovqatlar kundaligingiz.'),
  loader: async ({ context }) => {
    const data = await context.queryClient.ensureQueryData(trackerOptions);
    if (!data.profile.onboarded) throw redirect({ to: '/onboarding' });
  },
  component: Today,
  pendingComponent: () => <Shell><div className="loading-skeleton" /></Shell>,
});

function Today() {
  const { data } = useSuspenseQuery(trackerOptions);
  const meals = data.meals.filter((meal) => dayKey(meal.created_at) === dayKey());
  const totals = meals.reduce((total, meal) => ({
    kcal: total.kcal + meal.kcal,
    protein: total.protein + meal.protein_g,
    fat: total.fat + meal.fat_g,
    carbs: total.carbs + meal.carbs_g,
  }), { kcal: 0, protein: 0, fat: 0, carbs: 0 });
  const target = data.profile.daily_kcal_target;
  const percent = Math.min(totals.kcal / target, 1);
  const excess = Math.max(0, Math.round(totals.kcal - target));
  const exercisePlan = getExercisePlan(excess, data.profile.weight_kg);
  const firstName = data.profile.full_name.trim().split(/\s+/)[0] || 'Do‘stim';

  return (
    <Shell>
      <div className="page-title">
        <div>
          <span className="eyebrow">{uzDate(dayKey(), true)}</span>
          <h1>Bugungi kundalik<span className="brand-period">.</span></h1>
          <p>Har bir kichik qadam — maqsadingiz sari.</p>
        </div>
        <Button size="lg" asChild><Link to="/add"><Plus />Ovqat qoʻshish</Link></Button>
      </div>
      <div className="dashboard-grid">
        <section className="calorie-card">
          <div className="card-heading"><h2><Flame size={21} />Kaloriyalar</h2><span>Bugun</span></div>
          <div className="calorie-ring">
            <svg viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r="104" className="ring-track" />
              <circle cx="120" cy="120" r="104" className="ring-progress" strokeDasharray={`${percent * 653.45} 653.45`} />
            </svg>
            <div className="ring-content">
              <Flame size={24} /><strong>{Math.round(totals.kcal).toLocaleString()}</strong>
              <span>/ {target.toLocaleString()} kkal</span><small>{Math.round(percent * 100)}% bajarildi</small>
            </div>
          </div>
          <div className="calorie-remaining">
            <span>{totals.kcal > target ? 'Maqsaddan ortiq' : 'Qolgan kaloriya'}</span>
            <strong>{Math.round(Math.abs(target - totals.kcal))} <small>kkal</small></strong>
          </div>
        </section>
        <section className="macros-card">
          <div className="card-heading"><h2>Kunlik makrolar</h2><Leaf size={20} /></div>
          {[
            { label: 'Oqsil', key: 'protein', value: totals.protein, max: Math.round(target * .25 / 4), unit: 'g' },
            { label: 'Yogʻ', key: 'fat', value: totals.fat, max: Math.round(target * .3 / 9), unit: 'g' },
            { label: 'Uglevod', key: 'carbs', value: totals.carbs, max: Math.round(target * .45 / 4), unit: 'g' },
          ].map((macro) => (
            <div className={`macro ${macro.key}`} key={macro.key}>
              <div>
                <span><i />{macro.label}</span>
                <strong>{Math.round(macro.value)} <small>/ {macro.max} {macro.unit}</small></strong>
              </div>
              <progress value={Math.min(macro.value, macro.max)} max={macro.max} />
            </div>
          ))}
          <div className="macro-note"><Sparkles size={18} /><p>Muvozanatli ovqatlanish — sogʻlom odatlarning asosi.</p></div>
        </section>
      </div>

      {excess > 0 && (
        <section className="exercise-section" aria-labelledby="exercise-title">
          <div className="exercise-heading">
            <span className="exercise-symbol"><Activity size={28} /></span>
            <div>
              <span className="eyebrow"><Sparkles size={14} />{t.exercise.eyebrow}</span>
              <h2 id="exercise-title">{t.exercise.title(firstName, excess)}</h2>
              <p>{t.exercise.subtitle}</p>
            </div>
          </div>
          <div className="exercise-options">
            {exercisePlan.map((option) => {
              const Icon = option.kind === 'walk' ? Footprints : option.kind === 'run' ? Activity : Bike;
              const label = t.exercise.options[option.kind];
              const hours = Math.floor(option.minutes / 60);
              const minutes = option.minutes % 60;
              return (
                <article className="exercise-option" key={option.kind}>
                  <span className="exercise-option-icon"><Icon size={25} /></span>
                  <div><h3>{label.name}</h3><p>{label.note}</p></div>
                  <strong>{t.exercise.duration(hours, minutes)}</strong>
                </article>
              );
            })}
          </div>
          <div className="exercise-notes">
            {exercisePlan.some((option) => option.minutes > 120) && <p>{t.exercise.split}</p>}
            <small>{t.exercise.estimate}</small>
          </div>
        </section>
      )}

      <section className="today-meals">
        <div className="section-row">
          <h2>Bugungi ovqatlar <span>{meals.length}</span></h2>
          <Button variant="link" asChild><Link to="/history">Tarixni koʻrish<ArrowUpRight /></Link></Button>
        </div>
        <MealList meals={meals} />
      </section>
    </Shell>
  );
}
