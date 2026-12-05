import { useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, Check, ClipboardList, MapPin, Search, Sprout, Stethoscope, Trash2 } from 'lucide-react';
import { CROP_GUIDELINES, DIVISION_SOIL_PROFILES, type CropId } from '../data/agricultureData';
import districtsData from '../data/bd-districts.json';
import divisionsData from '../data/bd-divisions.json';
import type { Lang } from '../i18n/translations';

type ToolTab = 'doctor' | 'field' | 'season' | 'inputs';
type District = (typeof districtsData.districts)[number];
type FarmNote = { id: string; date: string; crop: string; input: string; amount: string; note: string };
const tabs: { id: ToolTab; bn: string; en: string; icon: typeof Sprout }[] = [
  { id: 'doctor', bn: 'ফসল ডাক্তার', en: 'Crop Doctor', icon: Stethoscope },
  { id: 'field', bn: 'নিজের জমি জানুন', en: 'Know Your Field', icon: Search },
  { id: 'season', bn: 'মৌসুম পরিকল্পনা', en: 'Plan the Season', icon: CalendarDays },
  { id: 'inputs', bn: 'খামারের ইনপুট', en: 'Plan Farm Input', icon: ClipboardList },
];
const cropIds = Object.keys(CROP_GUIDELINES) as CropId[];
const months = [
  ['জানুয়ারি','January','রবি: বোরো পরিচর্যা, সরিষা ও আলু সংগ্রহ','Rabi: tend Boro; harvest mustard and potato'],
  ['ফেব্রুয়ারি','February','বোরো সেচ ও আগাম সবজি; জমি প্রস্তুত','Irrigate Boro; prepare land for early vegetables'],
  ['মার্চ','March','পাট ও আউশ বপন; রবি ফসল কাটা','Sow jute and Aus; harvest Rabi crops'],
  ['এপ্রিল','April','আউশ ও পাটের পরিচর্যা; তাপ ও সেচ নজরে রাখুন','Tend Aus and jute; monitor heat and irrigation'],
  ['মে','May','আউশ/পাট; বর্ষার আগে বীজতলা প্রস্তুত','Aus/jute; prepare seedbeds before monsoon'],
  ['জুন','June','আমন বীজতলা ও রোপণ; পানি নিষ্কাশন দেখুন','Prepare Aman seedbeds and transplant; check drainage'],
  ['জুলাই','July','আমন রোপণ ও আগাছা দমন','Transplant Aman and manage weeds'],
  ['আগস্ট','August','আমন পরিচর্যা; বন্যার পানি পর্যবেক্ষণ','Tend Aman; monitor floodwater'],
  ['সেপ্টেম্বর','September','আমন পরিচর্যা; রবি বীজ ও জমি পরিকল্পনা','Tend Aman; plan Rabi seed and land'],
  ['অক্টোবর','October','রবি বপন: সরিষা, আলু, গম; আগাম আমন কাটা','Sow Rabi mustard, potato, wheat; harvest early Aman'],
  ['নভেম্বর','November','বোরো বীজতলা; সরিষা/গম/আলুর পরিচর্যা','Prepare Boro seedbeds; tend Rabi crops'],
  ['ডিসেম্বর','December','বোরো রোপণ ও সেচ; শীতকালীন সবজি','Transplant Boro and irrigate; grow winter vegetables'],
];
const readNotes = (): FarmNote[] => {
  try { return JSON.parse(localStorage.getItem('krishok-farm-notes') || '[]') as FarmNote[]; } catch { return []; }
};

export function FarmerToolsPage({ lang }: { lang: Lang }) {
  const bn = lang === 'bn';
  const requestedTool = new URLSearchParams(window.location.hash.split('?')[1] || '').get('tool') as ToolTab | null;
  const [tab, setTab] = useState<ToolTab>(tabs.some((item) => item.id === requestedTool) ? requestedTool as ToolTab : 'doctor');
  const [cropId, setCropId] = useState<CropId>('boro-rice');
  const [area, setArea] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);
  const [month, setMonth] = useState(new Date().getMonth());
  const [notes, setNotes] = useState<FarmNote[]>(readNotes);
  const [draft, setDraft] = useState({ crop: 'ধান', input: '', amount: '', note: '' });
  const results = useMemo(() => area.trim() ? districtsData.districts.filter((d) => `${d.name} ${d.bn_name}`.toLowerCase().includes(area.trim().toLowerCase())).slice(0, 8) : [], [area]);
  const selectedDivision = selectedDistrict ? divisionsData.divisions.find((d) => d.id === selectedDistrict.division_id) : undefined;
  const soilKey = selectedDivision?.name.toLowerCase() as keyof typeof DIVISION_SOIL_PROFILES | undefined;
  const soil = soilKey ? DIVISION_SOIL_PROFILES[soilKey] : undefined;
  const crop = CROP_GUIDELINES[cropId];

  function saveNote(event: FormEvent) {
    event.preventDefault();
    const next = [{ ...draft, id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10) }, ...notes];
    setNotes(next);
    localStorage.setItem('krishok-farm-notes', JSON.stringify(next));
    setDraft({ crop: 'ধান', input: '', amount: '', note: '' });
  }
  function removeNote(id: string) {
    const next = notes.filter((item) => item.id !== id);
    setNotes(next);
    localStorage.setItem('krishok-farm-notes', JSON.stringify(next));
  }

  return <main className="pt-28 sm:pt-32 pb-20 px-4 sm:px-8 max-w-6xl mx-auto">
    <header className="max-w-3xl mb-8">
      <span className="text-xs font-mono uppercase tracking-widest text-[#485C11]">{bn ? 'আপনার কৃষি সহায়ক' : 'YOUR FARM COMPANION'}</span>
      <h1 className="font-serif text-4xl sm:text-6xl mt-2 mb-3">{bn ? 'আমার কৃষি কেন্দ্র' : 'My Farm Desk'}</h1>
      <p className="text-sm sm:text-base text-[#616B5D]">{bn ? 'ফসল বাছাই, এলাকার মাটি দেখা, মৌসুম সাজানো এবং নিজের মাঠের অভিজ্ঞতা এক জায়গায় রাখুন।' : 'Choose crops, explore local soil, plan the season, and keep your own field notes in one place.'}</p>
    </header>
    <div className="flex gap-2 overflow-x-auto pb-3 mb-6" role="tablist" aria-label={bn ? 'কৃষি টুল' : 'Farm tools'}>
      {tabs.map(({ id, icon: Icon, bn: labelBn, en }) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium ${tab === id ? 'bg-[#485C11] text-white' : 'bg-[#F3F6EE] text-[#3A4336] hover:bg-[#DFECC6]'}`}><Icon size={16}/>{bn ? labelBn : en}</button>)}
    </div>
    <section className="rounded-[28px] border border-[#E2E9DA] bg-[#FAFDF7] p-5 sm:p-8">
      {tab === 'doctor' && <div className="grid lg:grid-cols-2 gap-8">
        <div><h2 className="font-serif text-3xl mb-2">{bn ? 'আপনার জমির জন্য ফসল খুঁজুন' : 'Find a crop for your field'}</h2><p className="text-sm text-[#616B5D] mb-5">{bn ? 'এলাকা ও ফসল বাছুন। নিচের তথ্য সাধারণ নির্দেশনা—রোগ নিশ্চিত করতে স্থানীয় কৃষি কর্মকর্তার পরামর্শ নিন।' : 'Choose an area and crop. Guidance is general; consult a local extension officer to confirm disease concerns.'}</p>
          <label className="block text-sm font-medium mb-2">{bn ? 'ফসল' : 'Crop'}</label><select value={cropId} onChange={(e) => setCropId(e.target.value as CropId)} className="w-full rounded-xl border border-[#D4DCD0] bg-white px-4 py-3 mb-4">{cropIds.map((id) => <option key={id} value={id}>{CROP_GUIDELINES[id].emoji} {CROP_GUIDELINES[id].name[lang]}</option>)}</select>
          <label className="block text-sm font-medium mb-2">{bn ? 'জেলা (ঐচ্ছিক)' : 'District (optional)'}</label><div className="relative"><MapPin className="absolute left-3 top-3.5 text-[#718067]" size={17}/><input value={area} onChange={(e) => { setArea(e.target.value); setSelectedDistrict(null); }} placeholder={bn ? 'যেমন: রাজশাহী' : 'e.g. Rajshahi'} className="w-full rounded-xl border border-[#D4DCD0] bg-white py-3 pl-10 pr-4"/>{results.length > 0 && <div className="absolute z-10 top-full left-0 right-0 bg-white border rounded-xl shadow-lg max-h-56 overflow-auto">{results.map((d) => <button key={d.id} onClick={() => { setSelectedDistrict(d); setArea(lang === 'bn' ? d.bn_name : d.name); }} className="w-full text-left px-4 py-2.5 hover:bg-[#F3F6EE]">{lang === 'bn' ? d.bn_name : d.name}</button>)}</div>}</div>
        </div>
        <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5"><div className="text-5xl mb-3">{crop.emoji}</div><h3 className="font-serif text-2xl">{crop.name[lang]}</h3><p className="text-sm text-[#616B5D] mt-1">{crop.season[lang]}</p><div className="grid grid-cols-2 gap-3 my-5">{[[bn ? 'বপনের সময়' : 'Planting window', crop.plantingWindow[lang]],[bn ? 'ফসল তোলার সময়' : 'Harvest window', crop.harvestWindow[lang]],[bn ? 'সময়কাল' : 'Duration', crop.durationDays],[bn ? 'উপযুক্ত pH' : 'Suitable pH', crop.idealPh]].map(([k,v]) => <div key={k} className="rounded-xl bg-[#F7F9F4] p-3"><div className="text-xs text-[#718067]">{k}</div><div className="text-sm font-medium mt-1">{v}</div></div>)}</div>{soil && <p className="text-sm mb-4"><strong>{bn ? 'এলাকার মাটি:' : 'Local soil:'}</strong> {soil.soilType[lang]} · pH {soil.ph}</p>}<p className="text-sm text-[#485C11] bg-[#F3F6EE] rounded-xl p-4">{crop.weatherImpact.adaptation[lang]}</p><p className="text-xs text-[#718067] mt-3">{bn ? 'এলাকাভিত্তিক মাটির তথ্য বিভাগীয় গড়; মাঠ পরীক্ষার বিকল্প নয়। রোগের ছবি বিশ্লেষণ এই সংস্করণে সংযুক্ত নয়।' : 'Soil data is a division-level estimate, not a field test. Image-based disease diagnosis is not connected in this version.'}</p></div>
      </div>}
      {tab === 'field' && <div><h2 className="font-serif text-3xl mb-2">{bn ? 'বাংলাদেশের এলাকা খুঁজুন' : 'Search a place in Bangladesh'}</h2><p className="text-sm text-[#616B5D] mb-5">{bn ? 'জেলা বা এলাকার নাম লিখে বিভাগীয় মাটির প্রোফাইল দেখুন।' : 'Enter a district or place name to view its division-level soil profile.'}</p><div className="relative max-w-xl"><Search className="absolute left-3 top-3.5 text-[#718067]" size={17}/><input value={area} onChange={(e) => { setArea(e.target.value); setSelectedDistrict(null); }} placeholder={bn ? 'জেলা খুঁজুন…' : 'Search districts…'} className="w-full rounded-xl border border-[#D4DCD0] bg-white py-3 pl-10 pr-4"/></div>{results.length > 0 && <div className="max-w-xl bg-white border rounded-xl shadow-sm mt-2 overflow-hidden">{results.map((d) => <button key={d.id} onClick={() => { setSelectedDistrict(d); setArea(lang === 'bn' ? d.bn_name : d.name); }} className="block w-full text-left px-4 py-3 hover:bg-[#F3F6EE]">{lang === 'bn' ? d.bn_name : d.name}<span className="text-xs text-[#718067] ml-2">{divisionsData.divisions.find((v) => v.id === d.division_id)?.[lang === 'bn' ? 'bn_name' : 'name']}</span></button>)}</div>}{soil && selectedDistrict && <div className="mt-6 max-w-2xl rounded-2xl bg-white border p-5"><span className="text-xs uppercase tracking-wide text-[#485C11]">{selectedDistrict[lang === 'bn' ? 'bn_name' : 'name']} · {soil.areaName[lang]}</span><h3 className="font-serif text-2xl mt-2">{soil.soilType[lang]}</h3><div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">{[['pH', soil.ph],['N',`${soil.nitrogenPct}%`],['P',`${soil.phosphorusPct}%`],['K',`${soil.potassiumPct}%`]].map(([k,v]) => <div key={k} className="rounded-xl bg-[#F7F9F4] p-3"><div className="text-xs text-[#718067]">{k}</div><strong>{v}</strong></div>)}</div><p className="text-sm mt-4">{soil.localTip[lang]}</p><p className="text-xs text-[#718067] mt-3">{bn ? 'বিভাগীয় আনুমানিক প্রোফাইল; নির্ভুল ফলের জন্য মাটি পরীক্ষা করুন।' : 'Division-level estimate; test your soil for precise results.'}</p></div>}</div>}
      {tab === 'season' && <div><h2 className="font-serif text-3xl mb-2">{bn ? 'মাসভিত্তিক ফসল পরিকল্পনা' : 'Month-by-month crop planner'}</h2><p className="text-sm text-[#616B5D] mb-5">{bn ? 'বাংলাদেশের সাধারণ রবি, খরিফ-১ ও খরিফ-২ সময়সূচি—এলাকা ও আবহাওয়া অনুযায়ী তারিখ বদলাতে পারে।' : 'Typical Rabi, Kharif-1, and Kharif-2 timing in Bangladesh; local weather may shift dates.'}</p><label className="text-sm font-medium">{bn ? 'মাস বাছুন' : 'Select month'}</label><select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="ml-3 rounded-xl border border-[#D4DCD0] bg-white px-4 py-2">{months.map((m,i) => <option key={m[1]} value={i}>{bn ? m[0] : m[1]}</option>)}</select><div className="grid sm:grid-cols-3 gap-3 mt-5">{months.map((m,i) => <button key={m[1]} onClick={() => setMonth(i)} className={`text-left rounded-xl p-4 border ${i === month ? 'border-[#485C11] bg-[#F3F6EE]' : 'border-[#E6EAE2] bg-white'}`}><div className="font-semibold">{bn ? m[0] : m[1]}</div><p className="text-xs text-[#616B5D] mt-2">{bn ? m[2] : m[3]}</p></button>)}</div><div className="mt-5 rounded-2xl bg-white p-5 border border-[#E6EAE2]"><div className="flex items-center gap-2 text-[#485C11] font-medium"><CalendarDays size={17}/>{bn ? months[month][0] : months[month][1]}</div><p className="mt-2">{bn ? months[month][2] : months[month][3]}</p><p className="text-xs text-[#718067] mt-2">{bn ? 'বন্যা, বৃষ্টিপাত ও স্থানীয় DAE পরামর্শ দেখে পরিকল্পনা চূড়ান্ত করুন।' : 'Adjust plans for floods, rainfall, and advice from your local DAE extension office.'}</p></div></div>}
      {tab === 'inputs' && <div className="grid lg:grid-cols-2 gap-8"><div><h2 className="font-serif text-3xl mb-2">{bn ? 'নিজের মাঠের অভিজ্ঞতা লিখুন' : 'Record your field experience'}</h2><p className="text-sm text-[#616B5D] mb-5">{bn ? 'বীজ, সার, সেচ বা অন্য ইনপুটের পরিমাণ ও ফলাফল লিখে রাখুন। তথ্য শুধু এই ব্রাউজারে সংরক্ষিত থাকবে।' : 'Track seed, fertilizer, irrigation, or other inputs and outcomes. Notes stay in this browser.'}</p><form onSubmit={saveNote} className="space-y-3"><label className="block text-sm font-medium">{bn ? 'ফসল' : 'Crop'}<input required value={draft.crop} onChange={(e) => setDraft({...draft,crop:e.target.value})} className="block w-full mt-1 rounded-xl border border-[#D4DCD0] bg-white p-3"/></label><label className="block text-sm font-medium">{bn ? 'ইনপুট (যেমন বীজ/সার/সেচ)' : 'Input (seed/fertilizer/irrigation)'}<input required value={draft.input} onChange={(e) => setDraft({...draft,input:e.target.value})} className="block w-full mt-1 rounded-xl border border-[#D4DCD0] bg-white p-3"/></label><label className="block text-sm font-medium">{bn ? 'পরিমাণ ও একক' : 'Amount and unit'}<input value={draft.amount} onChange={(e) => setDraft({...draft,amount:e.target.value})} placeholder={bn ? 'যেমন: ৫ কেজি' : 'e.g. 5 kg'} className="block w-full mt-1 rounded-xl border border-[#D4DCD0] bg-white p-3"/></label><label className="block text-sm font-medium">{bn ? 'অভিজ্ঞতা / নোট' : 'Experience / notes'}<textarea value={draft.note} onChange={(e) => setDraft({...draft,note:e.target.value})} rows={3} className="block w-full mt-1 rounded-xl border border-[#D4DCD0] bg-white p-3"/></label><button className="inline-flex items-center gap-2 rounded-full bg-[#485C11] text-white px-5 py-3"><Check size={16}/>{bn ? 'নোট সংরক্ষণ' : 'Save note'}</button></form></div><div><h3 className="font-serif text-2xl mb-3">{bn ? 'সাম্প্রতিক নোট' : 'Recent notes'}</h3>{notes.length === 0 ? <p className="rounded-xl bg-white p-5 text-sm text-[#718067]">{bn ? 'এখনো কোনো নোট নেই।' : 'No notes yet.'}</p> : <div className="space-y-3 max-h-[540px] overflow-auto">{notes.map((n) => <article key={n.id} className="bg-white border border-[#E6EAE2] rounded-xl p-4"><div className="flex justify-between gap-3"><div className="font-semibold">{n.crop} · {n.date}</div><button aria-label={bn ? 'নোট মুছুন' : 'Delete note'} onClick={() => removeNote(n.id)} className="text-[#718067] hover:text-red-700"><Trash2 size={16}/></button></div><div className="text-sm mt-1">{n.input}{n.amount && ` · ${n.amount}`}</div>{n.note && <p className="text-sm text-[#616B5D] mt-2">{n.note}</p>}</article>)}</div>}</div></div>}
    </section>
    <p className="text-xs text-[#718067] mt-4">{bn ? 'তথ্য সাধারণ শিক্ষামূলক নির্দেশনা। রোগ নির্ণয়, সার প্রয়োগ ও রোপণের সিদ্ধান্তে স্থানীয় কৃষি সম্প্রসারণ কর্মকর্তার পরামর্শ নিন।' : 'Information is general guidance. Consult local agricultural extension officers for diagnosis, fertilizer rates, and planting decisions.'}</p>
  </main>;
}
