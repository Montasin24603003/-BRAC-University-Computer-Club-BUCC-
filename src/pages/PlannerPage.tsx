import { FormEvent, useEffect, useMemo, useState } from 'react';
import { CalendarCheck2, Check, Circle, Plus, Sprout, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SIM_CROPS } from '../data/fertilizer';
import { useLanguage } from '../context/LanguageContext';

type Task = { id: number; title: string; when: string; crop: string; done: boolean };
const STORAGE_KEY = 'krishokbondhu-field-plan-v1';

function readTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Task[]) : [];
  } catch {
    return [];
  }
}

export function PlannerPage() {
  const { bn, t } = useLanguage();
  const [tasks, setTasks] = useState<Task[]>(readTasks);
  const [cropId, setCropId] = useState(SIM_CROPS[0].id);
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState('This week');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const crop = SIM_CROPS.find((c) => c.id === cropId) ?? SIM_CROPS[0];
  const remaining = useMemo(() => tasks.filter((x) => !x.done).length, [tasks]);

  function addTask(e: FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;
    setTasks((items) => [{ id: Date.now(), title: value, when, crop: crop.name, done: false }, ...items]);
    setTitle('');
  }

  function addCropPlan() {
    const batch = crop.schedule.map((s, i) => ({
      id: Date.now() + i,
      title: s.task,
      when: s.dayRange,
      crop: crop.name,
      done: false,
    }));
    setTasks((items) => [...batch, ...items]);
  }

  function toggle(id: number) {
    setTasks((items) => items.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  }

  function remove(id: number) {
    setTasks((items) => items.filter((x) => x.id !== id));
  }

  return (
    <>
      <PageHeader
        crumb={t('My Planner', 'আমার তালিকা')}
        eyebrow={t('Personal Farm Checklist', 'নিজস্ব কাজের তালিকা')}
        title={t('Keep Your Field Tasks Close at Hand', 'মাঠের পরবর্তী কাজগুলো গুছিয়ে রাখুন')}
        subtitle={t(
          'Add reminders, load crop fertilizer stages in one click, and tick tasks off as you go. Everything stays saved in this browser.',
          'সেচ, সার বা আগাছা দমনের রিমাইন্ডার যোগ করুন এবং কাজ শেষ হলে টিক দিন। আপনার তালিকা এই ডিভাইসেই সংরক্ষিত থাকে।'
        )}
        image="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[.75fr_1.25fr]">
          <aside className="h-fit rounded-2xl bg-[#123b27] p-5 text-white sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-300/15 text-lime-200">
                <CalendarCheck2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-lime-200">
                  {t('Your Field Plan', 'আপনার মাঠের পরিকল্পনা')}
                </p>
                <p className="text-lg font-extrabold">
                  {t('One step at a time', 'ধাপে ধাপে এগিয়ে যান')}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-white/[.06] p-4">
              <div className="flex items-end justify-between">
                <span className="text-xs text-emerald-50/75">{t('Tasks remaining', 'বাকি কাজ')}</span>
                <span className="text-3xl font-extrabold">
                  {remaining}
                  <span className="text-base text-emerald-100/50"> / {tasks.length}</span>
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-lime-300 transition-all duration-500"
                  style={{ width: `${tasks.length ? ((tasks.length - remaining) / tasks.length) * 100 : 0}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-emerald-100/65">
                {tasks.length
                  ? bn
                    ? `${tasks.length - remaining}টি কাজ সম্পন্ন হয়েছে`
                    : `${tasks.length - remaining} completed`
                  : t('Your checklist is ready when you are.', 'প্রথম কাজ যোগ করে শুরু করুন।')}
              </p>
            </div>

            <label className="mt-5 block text-xs font-semibold text-emerald-50">
              {t('Choose a crop template', 'ফসলের সূচি নির্বাচন করুন')}
              <select
                value={cropId}
                onChange={(e) => setCropId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/15 bg-[#1d4b34] px-3 py-3 text-sm text-white outline-none focus:border-lime-300"
              >
                {SIM_CROPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={addCropPlan}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 py-3 text-xs font-extrabold text-[#123b27] transition hover:bg-lime-200"
            >
              <Sprout className="h-4 w-4" />
              <span>
                {bn ? `${crop.name}-এর পরিচর্যা সূচি যোগ করুন` : `Add ${crop.name} care schedule`}
              </span>
            </button>
            <p className="mt-3 text-[11px] leading-5 text-emerald-50/60">
              {t(
                'Schedule stages are general planning prompts. Adjust dates to local field conditions.',
                'এগুলো সাধারণ পরিকল্পনার ধাপ। আপনার জমির অবস্থা অনুযায়ী সময় সমন্বয় করুন।'
              )}
            </p>
          </aside>

          <div>
            <form onSubmit={addTask} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-emerald-700">
                {t('Add a Field Task', 'নতুন কাজ যোগ করুন')}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_160px_auto]">
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('e.g. Check water level in Boro plot', 'যেমন: বোরো জমির পানির উচ্চতা পরীক্ষা')}
                  className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
                />
                <select
                  value={when}
                  onChange={(e) => setWhen(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700"
                >
                  <option value="Today">{t('Today', 'আজ')}</option>
                  <option value="This week">{t('This week', 'এই সপ্তাহে')}</option>
                  <option value="Next week">{t('Next week', 'আগামী সপ্তাহে')}</option>
                  <option value="When possible">{t('When possible', 'সুবিধামতো সময়ে')}</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#173e2a] px-4 py-3 text-xs font-extrabold text-white hover:bg-emerald-800"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t('Add', 'যোগ করুন')}</span>
                </button>
              </div>
            </form>

            <div className="mt-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-slate-400">
                  {t('Your Checklist', 'আপনার কাজের তালিকা')}
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#142b1e]">
                  {t('The work ahead', 'সামনের কাজসমূহ')}
                </h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800">
                {t('Saved on this device', 'এই ডিভাইসে সংরক্ষিত')}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {tasks.map((item) => (
                <article
                  key={item.id}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 transition ${
                    item.done
                      ? 'border-slate-100 bg-slate-50'
                      : 'border-slate-200 bg-white hover:border-emerald-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    aria-label={item.done ? 'Mark undone' : 'Mark done'}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                      item.done
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-slate-300 text-transparent hover:border-emerald-600'
                    }`}
                  >
                    {item.done ? <Check className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-bold ${
                        item.done ? 'text-slate-400 line-through' : 'text-[#142b1e]'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {item.crop} <span className="mx-1 text-slate-300">·</span> {item.when}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label="Remove task"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </article>
              ))}

              {!tasks.length && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                  <CalendarCheck2 className="mx-auto h-8 w-8 text-emerald-700" />
                  <h3 className="mt-3 text-sm font-extrabold text-[#142b1e]">
                    {t('A fresh page for your plans', 'আপনার তালিকা এখনো খালি')}
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                    {t(
                      'Add your first reminder above, or load a crop schedule from the left panel.',
                      'উপরে নতুন কাজ লিখুন অথবা বাম পাশ থেকে ফসলের পরিচর্যা সূচি যোগ করুন।'
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
