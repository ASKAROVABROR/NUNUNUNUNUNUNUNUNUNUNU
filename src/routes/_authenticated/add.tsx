import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState, useRef } from 'react';
import { Camera, Text, Upload, Sparkles, Check, LoaderCircle, ImagePlus } from 'lucide-react';
import { trackerOptions, analyzeMeal } from '@/lib/nutria.functions';
import { pageHead } from '@/lib/meta';
import { analysisLimit, type MealInput } from '@/lib/nutrition';
import { largePortion, portionsSchema, type Portion } from '@/lib/portions';
import { supabase } from '@/integrations/supabase/client';
import { Shell } from '@/components/nutria/Shell';
import { Premium } from '@/components/nutria/Premium';
import { MealEditor } from '@/components/nutria/MealEditor';
import { PortionFields } from '@/components/nutria/PortionFields';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { t } from '@/i18n/uz';

export const Route = createFileRoute('/_authenticated/add')({
  head: () => pageHead('Ovqat qoʻshish', 'Ovqat surati yoki matn tavsifidan kaloriyalarni AI bilan tahlil qiling.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(trackerOptions),
  component: AddMeal,
});

function AddMeal() {
  const { data } = useSuspenseQuery(trackerOptions);
  const [mode, setMode] = useState<'photo' | 'text'>('photo');
  const [text, setText] = useState('');
  const [portions, setPortions] = useState<Portion[]>([{ name: '', quantity: 0, unit: 'portion' }]);
  const [largeConfirmed, setLargeConfirmed] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<MealInput | null>(null);
  const [limit, setLimit] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const analyze = useServerFn(analyzeMeal);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const max = analysisLimit(data.profile.plan);
  const portionsValid = portionsSchema.safeParse(portions).success;
  const needsLargeConfirmation = portionsValid && largePortion(portions) && !largeConfirmed;

  async function choose(f: File | undefined) {
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 5 * 1024 * 1024) {
      setError('JPG, PNG yoki WebP rasm tanlang. Hajmi 5 MB gacha.');
      return;
    }
    setError('');
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') setPreview(reader.result); };
    reader.readAsDataURL(f);
  }

  async function run() {
    if (!portionsValid || needsLargeConfirmation) return;
    setBusy(true);
    setError('');
    let path: string | null = null;
    try {
      if (mode === 'photo' && file) {
        path = `${data.profile.user_id}/${crypto.randomUUID()}.${file.type.split('/')[1]}`;
        const upload = await supabase.storage.from('meal-photos').upload(path, file);
        if (upload.error) throw upload.error;
      }
      const r = await analyze({ data: { text: mode === 'text' ? text : '', imagePath: path, portions } });
      await qc.invalidateQueries({ queryKey: ['nutria-tracker'] });
      if (!r.ok) {
        if (path) await supabase.storage.from('meal-photos').remove([path]);
        if (r.reason === 'limit') setLimit(true); else setError(t.retry);
        return;
      }
      setResult({
        name: r.result.items.map(i => i.name).join(', ').slice(0, 200),
        ...r.result.total,
        portion_g: r.result.items.reduce((s, i) => s + i.portion_g, 0),
        source: mode,
        image_url: path,
      });
    } catch {
      if (path) await supabase.storage.from('meal-photos').remove([path]);
      setError(t.retry);
    } finally { setBusy(false); }
  }

  return <Shell>
    <div className="page-title"><div><span className="eyebrow">TAOMINGIZNI TANIYLIK</span><h1>Ovqat qoʻshish<span className="brand-period">.</span></h1><p>Taom nomi va aynan yegan miqdoringizni kiriting.</p></div><span className="usage-badge"><Sparkles size={16} />{Math.max(0, max - data.usage)} / {max} tahlil qoldi</span></div>
    <div className="add-layout">
      {limit || data.usage >= max && !result ? <Premium /> : <section className="add-panel">
        {result ? <>
          <span className="analysis-success"><Check size={18} />Tahlil tayyor</span><h2>{result.name}</h2>
          {preview && <img className="result-photo" src={preview} alt="Yuborilgan ovqat" />}
          <MealEditor meal={result} onSaved={() => void navigate({ to: '/today' })} onCancel={async () => { if (result.image_url) await supabase.storage.from('meal-photos').remove([result.image_url]); setResult(null); }} />
        </> : <>
          <div className="segmented add-modes"><Button variant={mode === 'photo' ? 'default' : 'ghost'} onClick={() => { setMode('photo'); setError(''); }} disabled={busy}><Camera />Surat orqali</Button><Button variant={mode === 'text' ? 'default' : 'ghost'} onClick={() => { setMode('text'); setError(''); }} disabled={busy}><Text />Matn orqali</Button></div>
          {mode === 'photo' ? <div className="photo-upload">{preview ? <img src={preview} alt="Tahlil uchun tanlangan ovqat" /> : <><span className="upload-symbol"><ImagePlus size={40} /></span><h3>Bugun nima yeyapsiz?</h3><p>Surat taomni tanishga yordam beradi; miqdorni siz belgilaysiz.</p></>}<div className="upload-actions"><Button variant="secondary" disabled={busy} onClick={() => input.current?.click()}><Upload />Rasm yuklash</Button><Button variant="outline" disabled={busy} onClick={() => camera.current?.click()}><Camera />Suratga olish</Button></div><small>JPG, PNG, WebP · 5 MB gacha</small><input hidden ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => void choose(e.target.files?.[0])} /><input hidden ref={camera} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e => void choose(e.target.files?.[0])} /></div> : <div className="description-input"><label htmlFor="meal-description">{t.portions.context}</label><Textarea id="meal-description" value={text} onChange={e => setText(e.target.value)} maxLength={2000} placeholder="Masalan: shakarsiz choy bilan yedim" disabled={busy} /></div>}
          <PortionFields value={portions} disabled={busy} onChange={value => { setPortions(value); setLargeConfirmed(false); }} />
          {portionsValid && largePortion(portions) && <label className="large-portion-warning"><input type="checkbox" checked={largeConfirmed} onChange={e => setLargeConfirmed(e.target.checked)} disabled={busy} /><span><strong>{t.portions.warning}</strong>{t.portions.confirm}</span></label>}
          {error && <p className="error-message" role="alert">{error}</p>}
          <Button className="analyze-button" size="lg" disabled={busy || !portionsValid || needsLargeConfirmation || (mode === 'photo' ? !file : false)} onClick={() => void run()}>{busy ? <><LoaderCircle className="spin" />Ovqat tahlil qilinmoqda…</> : <><Sparkles />AI bilan tahlil qilish</>}</Button>
          <p className="estimate-note">{t.estimate}</p>
        </>}
      </section>}
      <aside className="add-aside"><span className="aside-icon"><Sparkles size={28} /></span><h3>Sevimli taomlaringiz,<br />endi hisobda.</h3><p>Palov, somsa, manti yoki oddiy uy taomi — Nutria siz bilan.</p><div className="aside-divider" /><h4>Aniq miqdor — yaxshi tahlil</h4><ul><li><Check />Necha dona yoki porsiya yedim?</li><li><Check />Suratdagi hamma ovqat yeganim emas</li><li><Check />Saqlashdan oldin tahrirlash mumkin</li></ul><small>Faqat muvaffaqiyatli tahlillar kunlik limitdan hisoblanadi. Xato boʻlsa, urinish qaytariladi.</small></aside>
    </div>
  </Shell>;
}
