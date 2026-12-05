import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, ArrowRight, CheckCircle2, CloudSun, ImagePlus, LoaderCircle, MapPin, Microscope, ShieldCheck, Trash2, UploadCloud } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { BANGLADESH_REGIONS } from '../data/bangladeshRegions';
import { fetchPointTelemetry } from '../services/weatherApi';
import { generateAgriAdvisory } from '../services/agriAdvisor';
import { LiveWeatherTelemetry } from '../types/agri';
import { requestRiceDiagnosis, RiceReport, saveRiceReport } from '../services/riceReports';
import { CROP_GUIDELINES, DIVISION_SOIL_PROFILES, type CropId } from '../friendProject/data/agricultureData';
import { useLanguage } from '../context/LanguageContext';

const BRRI_RICE_SOLUTION='https://ricesolution.brri.gov.bd/';
const DISTRICTS:Record<string,string[]>={
  Dhaka:['Dhaka','Faridpur','Gazipur','Gopalganj','Kishoreganj','Madaripur','Manikganj','Munshiganj','Narayanganj','Narsingdi','Rajbari','Shariatpur','Tangail'],
  Mymensingh:['Jamalpur','Mymensingh','Netrokona','Sherpur'],
  Rajshahi:['Bogura','Joypurhat','Naogaon','Natore','Chapai Nawabganj','Pabna','Rajshahi','Sirajganj'],
  Rangpur:['Dinajpur','Gaibandha','Kurigram','Lalmonirhat','Nilphamari','Panchagarh','Rangpur','Thakurgaon'],
  Sylhet:['Habiganj','Moulvibazar','Sunamganj','Sylhet'],
  Khulna:['Bagerhat','Chuadanga','Jashore','Jhenaidah','Khulna','Kushtia','Magura','Meherpur','Narail','Satkhira'],
  Barishal:['Barguna','Barishal','Bhola','Jhalokati','Patuakhali','Pirojpur'],
  Chattogram:['Bandarban','Brahmanbaria','Chandpur','Chattogram','Cumilla',"Cox's Bazar",'Feni','Khagrachhari','Lakshmipur','Noakhali','Rangamati'],
};
const DIVISIONS=Object.keys(DISTRICTS);
const STAGES=['Nursery / seedling','Transplanting','Tillering','Panicle initiation','Flowering','Grain filling','Harvest'];
const SYMPTOM_OPTIONS=['Spots or lesions','Yellowing or wilting','Chewed or folded leaves','Stunted or dead plants','Insects visible','Unusual growth','Other / not sure'];
const STAGE_BN:Record<string,string>={'Nursery / seedling':'বীজতলা / চারা','Transplanting':'রোপণ','Tillering':'কুশি গজানো','Panicle initiation':'কাইচ থোড়','Flowering':'ফুল আসা','Grain filling':'দানা গঠন','Harvest':'ফসল কাটা'};
const SYMPTOM_BN:Record<string,string>={'Spots or lesions':'দাগ বা ক্ষত','Yellowing or wilting':'হলুদ হওয়া বা নেতিয়ে পড়া','Chewed or folded leaves':'কাটা বা মোড়ানো পাতা','Stunted or dead plants':'বৃদ্ধি কম বা মরা গাছ','Insects visible':'পোকা দেখা যাচ্ছে','Unusual growth':'অস্বাভাবিক বৃদ্ধি','Other / not sure':'অন্যান্য / নিশ্চিত নই'};
const inputClass='mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100';

export function RiceDoctorPage(){
  const { setLang: setLanguage, bn } = useLanguage();
  const [selectedCrop,setSelectedCrop]=useState<CropId>(()=>{
    const requested=new URLSearchParams(window.location.hash.split('?')[1]||'').get('crop') as CropId|null;
    return requested && requested in CROP_GUIDELINES ? requested : 'boro-rice';
  });
  const [sendToModel,setSendToModel]=useState(false);
  const [division,setDivision]=useState('Dhaka'); const [district,setDistrict]=useState('Dhaka'); const [stage,setStage]=useState(STAGES[0]);
  const [symptoms,setSymptoms]=useState<string[]>([]); const [notes,setNotes]=useState(''); const [photos,setPhotos]=useState<File[]>([]); const [previews,setPreviews]=useState<string[]>([]);
  const [telemetry,setTelemetry]=useState<LiveWeatherTelemetry|null>(null); const [weatherMessage,setWeatherMessage]=useState('Loading nearby forecast…');
  const [busy,setBusy]=useState(false); const [saved,setSaved]=useState<RiceReport|null>(null); const [diagnosisMessage,setDiagnosisMessage]=useState(''); const [error,setError]=useState('');
  const diagnosisEndpoint=import.meta.env.VITE_RICE_DIAGNOSIS_API_URL as string|undefined;
  const districts=DISTRICTS[division]??[];
  const weatherRegion=useMemo(()=>BANGLADESH_REGIONS.find(r=>r.division===division)??BANGLADESH_REGIONS[0],[division]);

  useEffect(()=>{
    let active=true; setTelemetry(null); setWeatherMessage('Loading nearby forecast…');
    fetchPointTelemetry(weatherRegion.lat,weatherRegion.lng).then(data=>{if(active){setTelemetry(data);setWeatherMessage(`${data.weatherLabel} · ${Math.round(data.temperature)}°C · ${data.precipitation} mm rain now`);}}).catch(()=>{if(active)setWeatherMessage('Weather unavailable; report can still be saved.');});
    return()=>{active=false;};
  },[weatherRegion]);

  useEffect(()=>{
    const urls=photos.map(file=>URL.createObjectURL(file)); setPreviews(urls);
    return()=>urls.forEach(url=>URL.revokeObjectURL(url));
  },[photos]);

  function onPhotosChange(e:ChangeEvent<HTMLInputElement>){
    const selected=Array.from(e.target.files??[]); e.target.value=''; setError('');
    const combined=[...photos,...selected];
    if(combined.length>5){setError('Choose up to 5 photos. Remove one before adding another.');return;}
    const invalid=selected.find(file=>!file.type.startsWith('image/'));
    if(invalid){setError('Please select image files only.');return;}
    const tooLarge=combined.reduce((sum,file)=>sum+file.size,0)>15*1024*1024;
    if(tooLarge){setError('Keep the total photo size under 15 MB so reports can be saved on this device.');return;}
    setPhotos(combined);
  }

  function toggleSymptom(value:string){setSymptoms(items=>items.includes(value)?items.filter(x=>x!==value):[...items,value]);}

  const advisory=telemetry?generateAgriAdvisory(telemetry,weatherRegion):null;
  const cropGuide=CROP_GUIDELINES[selectedCrop];
  const soilProfile=DIVISION_SOIL_PROFILES[division.toLowerCase() as keyof typeof DIVISION_SOIL_PROFILES];

  async function submitReport(e:FormEvent){
    e.preventDefault(); setError(''); setSaved(null); setDiagnosisMessage('');
    if(!photos.length){setError('Add at least one clear photo of the affected rice plant.');return;}
    setBusy(true);
    const report:RiceReport={id:crypto.randomUUID(),createdAt:new Date().toISOString(),division,district,cropStage:stage,symptoms:[...symptoms,notes.trim()].filter(Boolean).join('; '),weather:telemetry?{temperature:telemetry.temperature,humidity:telemetry.humidity,rainMm:telemetry.precipitation,soilMoisture:telemetry.soilMoisture,evapotranspiration:telemetry.evapotranspiration}:null,photos:photos.map(file=>({name:file.name,type:file.type,blob:file})),status:'waiting-for-diagnosis'};
    try{
      await saveRiceReport(report); setSaved(report);
      if(diagnosisEndpoint&&sendToModel){
        try{
          const diagnosis=await requestRiceDiagnosis(report); const complete={...report,status:'diagnosed' as const,diagnosis}; await saveRiceReport(complete); setSaved(complete); setDiagnosisMessage('A configured image analysis service returned a possible match. Please confirm it with a local agriculture officer.');
        }catch(diagnosisError){setDiagnosisMessage(diagnosisError instanceof Error?diagnosisError.message:'AI diagnosis is unavailable. The report is saved on this device.');}
      }else setDiagnosisMessage(diagnosisEndpoint?'AI analysis was not requested. Your photos remain on this device.':'AI diagnosis is not connected in this build. The report and photos are saved on this device.');
      setPhotos([]); setSymptoms([]); setNotes('');
    }catch(saveError){setError(saveError instanceof Error?saveError.message:'Could not save the report on this device.');}
    finally{setBusy(false);}
  }

  return <>
    <PageHeader crumb={bn?'ধান ডাক্তার':'Rice Doctor'} eyebrow={bn?'ধানের রোগ ও পোকা প্রতিবেদন':'Rice pest & disease reporting'} title={bn?'আগে শনাক্ত করুন, ফসল বাঁচান':'A closer look can save a crop'} subtitle={bn?'ধানের আক্রান্ত গাছের ছবি তুলুন, রোগের লক্ষণ ও এলাকার তথ্য দিন। প্রতিবেদনটি সংরক্ষণ করুন বা ব্রি’র নির্ভরযোগ্য রোগ শনাক্তকরণ সেবা ব্যবহার করুন।':'Capture the symptoms, add the crop stage and district, and keep a field report ready for diagnosis. Clear photos help an expert see what is happening.'} image="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1800&q=85">
      <div className="flex flex-wrap gap-3"><Link to="/surveillance" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-xs font-bold text-white ring-1 ring-white/20 hover:bg-white/15"><Activity className="h-4 w-4"/> {bn?'পোকা নজরদারি':'Pest e-surveillance'}</Link><a href={BRRI_RICE_SOLUTION} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-lime-300 px-4 py-2.5 text-xs font-extrabold text-[#123b27] hover:bg-lime-200">{bn?'ব্রি ধান সুরক্ষা খুলুন':'Open official BRRI Rice Solution'} <ArrowRight className="h-4 w-4"/></a></div>
    </PageHeader>
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
      <div className="mb-7 grid gap-5 rounded-2xl border border-emerald-900/10 bg-[#f3f8ef] p-5 sm:p-6 lg:grid-cols-[.8fr_1.2fr]">
        <div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-700">{bn?'ফসল ডাক্তার':'CROP DOCTOR'}</p><h2 className="mt-2 text-xl font-extrabold text-[#142b1e]">{bn?'ফসল, মৌসুম ও চাষের সময় জানুন':'Crop guidance for your area'}</h2><p className="mt-1 text-xs leading-5 text-slate-600">{bn?'ফসল বেছে নিলে উপযুক্ত মৌসুম, বপন ও কাটার সময় এবং এলাকার মাটির পরামর্শ দেখুন।':'Select a crop for its season, planting and harvest windows, and locally relevant soil guidance.'}</p>
          <label className="mt-4 block text-xs font-bold text-slate-700">{bn?'ফসল বাছুন':'Choose crop'}<select value={selectedCrop} onChange={e=>setSelectedCrop(e.target.value as CropId)} className={inputClass}>{Object.values(CROP_GUIDELINES).map(item=><option key={item.id} value={item.id}>{item.emoji} {item.name[bn?'bn':'en']}</option>)}</select></label>
          <label className="mt-3 block text-xs font-bold text-slate-700">{bn?'বিভাগ':'Division'}<select value={division} onChange={e=>{setDivision(e.target.value);setDistrict(DISTRICTS[e.target.value]?.[0]??'');}} className={inputClass}>{DIVISIONS.map(item=><option key={item}>{item}</option>)}</select></label>
        </div>
        <div className="rounded-xl border border-white bg-white p-4 sm:p-5"><div className="flex items-center gap-3"><span className="text-4xl">{cropGuide.emoji}</span><div><h3 className="text-lg font-extrabold text-[#142b1e]">{cropGuide.name[bn?'bn':'en']}</h3><p className="text-xs font-semibold text-emerald-800">{cropGuide.season[bn?'bn':'en']}</p></div></div>
          <div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-xl bg-[#f6f8f3] p-3"><span className="text-[10px] text-slate-500">{bn?'বপনের সময়':'Planting window'}</span><b className="mt-1 block text-xs">{cropGuide.plantingWindow[bn?'bn':'en']}</b></div><div className="rounded-xl bg-[#f6f8f3] p-3"><span className="text-[10px] text-slate-500">{bn?'ফসল কাটার সময়':'Harvest window'}</span><b className="mt-1 block text-xs">{cropGuide.harvestWindow[bn?'bn':'en']}</b></div><div className="rounded-xl bg-[#f6f8f3] p-3"><span className="text-[10px] text-slate-500">{bn?'সময়কাল':'Time frame'}</span><b className="mt-1 block text-xs">{cropGuide.durationDays}</b></div><div className="rounded-xl bg-[#f6f8f3] p-3"><span className="text-[10px] text-slate-500">pH</span><b className="mt-1 block text-xs">{soilProfile.ph} · {cropGuide.idealPh}</b></div></div>
          <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-950">{soilProfile.localTip[bn?'bn':'en']} {cropGuide.weatherImpact.adaptation[bn?'bn':'en']}</p><p className="mt-2 text-[10px] text-slate-500">{bn?'মাটির তথ্য বিভাগীয় অনুমান; জমি পরীক্ষা ও স্থানীয় কৃষি কর্মকর্তার পরামর্শ নিন।':'Soil figures are division-level estimates; test your field and confirm with local extension staff.'}</p>
        </div>
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">{[{n:'1',title:bn?'গাছের ছবি তুলুন':'Photograph the plant',desc:bn?'আক্রান্ত ধানের সর্বোচ্চ ৫টি পরিষ্কার ছবি দিন।':'Add up to five clear images of the affected rice.'},{n:'2',title:bn?'মাঠের তথ্য যোগ করুন':'Add field context',desc:bn?'জেলা, ধানের পর্যায় ও লক্ষণ নির্বাচন করুন।':'Choose your district, crop stage and symptoms.'},{n:'3',title:bn?'প্রতিবেদন সংরক্ষণ করুন':'Save or get a diagnosis',desc:bn?'এই ডিভাইসে রাখুন বা যুক্ত AI সেবা ব্যবহার করুন।':'Store the report locally, or use an AI service if connected.'}].map(item=><div key={item.n} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-extrabold text-emerald-800">{item.n}</span><div><p className="text-xs font-extrabold text-[#142b1e]">{item.title}</p><p className="mt-1 text-[11px] leading-5 text-slate-500">{item.desc}</p></div></div>)}</div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_.75fr]">
        <form onSubmit={submitReport} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800"><Microscope className="h-5 w-5"/></span><div className="min-w-0 flex-1"><h2 className="text-lg font-extrabold text-[#142b1e]">{bn?'ধানের মাঠের প্রতিবেদন তৈরি করুন':'Create a rice field report'}</h2><p className="text-xs text-slate-500">{bn?'কৃষকের নাম বা ফোন নম্বর লাগবে না।':'No farmer name or phone number required.'}</p></div><button type="button" onClick={()=>setLanguage(bn?'en':'bn')} className="rounded-full border border-slate-200 px-3 py-2 text-[10px] font-extrabold text-emerald-800 hover:bg-emerald-50">{bn?'English':'বাংলা'}</button></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs font-bold text-slate-700">{bn?'বিভাগ':'Division'}<select className={inputClass} value={division} onChange={e=>{setDivision(e.target.value);setDistrict(DISTRICTS[e.target.value]?.[0]??'');}}>{DIVISIONS.map(d=><option key={d}>{d}</option>)}</select></label><label className="text-xs font-bold text-slate-700">{bn?'জেলা':'District'}<select className={inputClass} value={district} onChange={e=>setDistrict(e.target.value)}>{districts.map(d=><option key={d}>{d}</option>)}</select></label><label className="text-xs font-bold text-slate-700 sm:col-span-2">{bn?'ধানের বৃদ্ধির পর্যায়':'Rice growth stage'}<select className={inputClass} value={stage} onChange={e=>setStage(e.target.value)}>{STAGES.map(s=><option key={s} value={s}>{bn?STAGE_BN[s]:s}</option>)}</select></label></div>
          <fieldset className="mt-5"><legend className="text-xs font-bold text-slate-700">{bn?'কী লক্ষণ দেখছেন?':'What are you noticing?'} <span className="font-normal text-slate-400">{bn?'যা মেলে সব নির্বাচন করুন':'Choose any that fit'}</span></legend><div className="mt-2 flex flex-wrap gap-2">{SYMPTOM_OPTIONS.map(option=><button type="button" key={option} aria-pressed={symptoms.includes(option)} onClick={()=>toggleSymptom(option)} className={`rounded-full border px-3 py-2 text-[11px] font-semibold transition ${symptoms.includes(option)?'border-emerald-700 bg-emerald-700 text-white':'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'}`}>{bn?SYMPTOM_BN[option]:option}</button>)}</div></fieldset>
          <label className="mt-4 block text-xs font-bold text-slate-700">{bn?'তথ্য যোগ করুন':'Anything else to add?'} <span className="font-normal text-slate-400">{bn?'ঐচ্ছিক':'Optional'}</span><textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={500} rows={3} placeholder={bn?'কবে শুরু হয়েছে? ছড়াচ্ছে কি? কী দেখেছেন?':'When did it start? Is it spreading? What did you observe?'} className={`${inputClass} resize-y`}/></label>
          <div className="mt-5"><div className="flex items-end justify-between"><div><p className="text-xs font-bold text-slate-700">{bn?'আক্রান্ত ধানের ছবি':'Photos of affected rice'}</p><p className="mt-1 text-[10px] text-slate-500">{bn?'সর্বোচ্চ ৫টি ছবি · মোট ১৫ এমবি':'Up to 5 images · 15 MB total · close-ups and whole-plant views help'}</p></div><span className="text-[10px] font-semibold text-slate-400">{photos.length}/5</span></div>
            <label className="mt-2 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-5 text-center transition hover:border-emerald-400 hover:bg-emerald-50"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm"><ImagePlus className="h-5 w-5"/></span><span className="mt-2 text-xs font-extrabold text-[#142b1e]">{bn?'মাঠের ছবি যোগ করতে চাপ দিন':'Tap to add field photos'}</span><span className="mt-1 text-[10px] text-slate-500">{bn?'মোবাইলে ক্যামেরা দিয়ে নতুন ছবি তুলতে পারবেন।':'On a phone, choose the camera to take a new photo.'}</span><input type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={onPhotosChange} disabled={photos.length>=5}/></label>
            {!!photos.length&&<div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">{photos.map((file,i)=><div key={`${file.name}-${i}`} className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100"><img src={previews[i]} alt={`Rice field image ${i+1}`} className="h-full w-full object-cover"/><button type="button" onClick={()=>setPhotos(items=>items.filter((_,idx)=>idx!==i))} aria-label={`Remove image ${i+1}`} className="absolute right-1 top-1 rounded-full bg-black/65 p-1.5 text-white opacity-100 transition hover:bg-rose-600"><Trash2 className="h-3.5 w-3.5"/></button></div>)}</div>}
          </div>
          <div className="mt-5 flex flex-col gap-3 rounded-xl bg-sky-50 p-3.5 sm:flex-row sm:items-center"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700"><CloudSun className="h-4.5 w-4.5"/></span><div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold uppercase tracking-wider text-sky-900">{bn?'কাছাকাছি আবহাওয়ার তথ্য':'Nearby weather context'}</p><p className="mt-0.5 text-xs text-sky-800">{weatherMessage}</p></div><span className="inline-flex items-center gap-1 text-[9px] text-sky-700"><MapPin className="h-3 w-3"/> {bn?'আনুমানিক':'Approx.'} {weatherRegion.name} {bn?'এলাকা':'hub'}</span></div>
          {advisory&&<div className="mt-3 grid gap-3 sm:grid-cols-2"><article className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5"><p className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-800">{bn?'সেচ পরামর্শ (আনুমানিক)':'Irrigation suggestion · estimated'}</p><p className="mt-1 text-sm font-extrabold text-[#142b1e]">{advisory.irrigationAdvice.level}</p><p className="mt-1 text-[10px] leading-5 text-emerald-950/75">{advisory.irrigationAdvice.detail}</p></article><article className="rounded-xl border border-amber-200 bg-amber-50 p-3.5"><p className="text-[9px] font-extrabold uppercase tracking-wider text-amber-800">{bn?'পোকা ও রোগের আবহাওয়াজনিত ঝুঁকি':'Weather-related pest & disease risk'}</p><p className="mt-1 text-sm font-extrabold text-[#142b1e]">{advisory.pestRisk.level}</p><p className="mt-1 text-[10px] leading-5 text-amber-950/75">{advisory.pestRisk.detail}</p></article><p className="sm:col-span-2 text-[9px] leading-4 text-slate-400">{bn?'নিকটবর্তী আবহাওয়া কেন্দ্রের মডেলভিত্তিক মাটির আর্দ্রতা; আপনার জমির সেন্সর বা সরাসরি মাপ নয়। জমির অবস্থা দেখে সিদ্ধান্ত নিন।':'Regional model estimate from the nearest hub, not an on-field sensor or measurement. Check your field before acting.'}</p></div>}
          {diagnosisEndpoint&&<label className="mt-4 flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 p-3 text-[11px] leading-5 text-slate-600"><input type="checkbox" checked={sendToModel} onChange={e=>setSendToModel(e.target.checked)} className="mt-1 accent-emerald-700"/><span><b className="text-slate-800">{bn?'AI বিশ্লেষণের জন্য ছবি পাঠান':'Send photos to the configured AI service for analysis'}</b><br/>{bn?'নির্বাচন করলে ছবিগুলো আপনার ডিভাইস ছেড়ে কনফিগার করা সেবায় যাবে।':'If checked, your photos leave this device and are sent to the configured endpoint.'}</span></label>}
          {error&&<p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-800"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0"/>{error}</p>}
          {saved&&<div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><div className="flex items-center gap-2 text-emerald-800"><CheckCircle2 className="h-4 w-4"/><p className="text-xs font-extrabold">Field report saved on this device</p></div><p className="mt-1 text-[11px] leading-5 text-emerald-900/80">{diagnosisMessage}</p>{saved.diagnosis&&<div className="mt-3 rounded-lg bg-white p-3"><p className="text-xs font-extrabold">Possible match: {saved.diagnosis.issue} · {Math.round(saved.diagnosis.confidence*100)}% model confidence</p><ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-slate-600">{saved.diagnosis.actions.map(a=><li key={a}>{a}</li>)}</ul><p className="mt-2 text-[10px] font-semibold text-amber-800">Model output is not a confirmed diagnosis. Ask an extension officer before treatment.</p></div>}<Link to="/surveillance" className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 hover:underline">View your reports <ArrowRight className="h-3.5 w-3.5"/></Link></div>}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><button type="submit" disabled={busy||!photos.length} className="inline-flex items-center gap-2 rounded-full bg-[#173e2a] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">{busy?<><LoaderCircle className="h-4 w-4 animate-spin"/>{bn?'প্রতিবেদন সংরক্ষণ হচ্ছে…':'Saving report…'}</>:<><UploadCloud className="h-4 w-4"/>{bn?'প্রতিবেদন সংরক্ষণ করুন':'Save field report'}</>}</button><span className="text-[10px] text-slate-400">{bn?'বাহ্যিক সেবায় পাঠানো না হলে ছবি এই ব্রাউজারেই থাকে।':'Images remain in this browser unless you submit them to an external service.'}</span></div>
        </form>

        <aside className="space-y-4"><div className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex gap-3"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"/><div><h3 className="text-sm font-extrabold text-amber-950">{diagnosisEndpoint?(bn?'AI ছবি বিশ্লেষণ ঐচ্ছিক':'AI image analysis is opt-in'):(bn?'ছবি থেকে রোগ নির্ণয়ে যাচাইকৃত মডেল প্রয়োজন':'Diagnosis needs a real image model')}</h3><p className="mt-2 text-xs leading-5 text-amber-900/80">{diagnosisEndpoint?(bn?'অনুমতি দিলেই কেবল আপনার ছবি বিশ্লেষণ সেবায় পাঠানো হবে। ফলাফল কেবল সম্ভাব্য ইঙ্গিত।':'Your photos stay on this device unless you check the consent box before saving. Any model result is only a possible match.'):(bn?'এই অ্যাপটি অফলাইনে প্রতিবেদন সংরক্ষণ করে, কিন্তু ছবি দেখে আন্দাজে রোগ বলে না। ছবিভিত্তিক নির্ণয়ের জন্য ব্রি রাইস সলিউশন ব্যবহার করুন।':'This app saves reports offline, and does not guess disease from a photo. Until an image model is connected, BRRI Rice Solution provides official photo-based guidance.')}</p><a href={BRRI_RICE_SOLUTION} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-amber-950 underline underline-offset-2">{bn?'ব্রি রাইস সলিউশন ব্যবহার করুন':'Use the official BRRI tool'} <ArrowRight className="h-3.5 w-3.5"/></a></div></div></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-700"/><h3 className="text-sm font-extrabold text-[#142b1e]">{bn?'ভালো ছবি তোলার নিয়ম':'A useful photo checklist'}</h3></div><ul className="mt-3 space-y-2 text-xs leading-5 text-slate-600">{(bn?['পুরো গাছ এবং আক্রান্ত অংশ দুটোরই ছবি তুলুন।','দিনের স্বাভাবিক আলোতে কাছ থেকে স্পষ্ট ছবি নিন।','তুলনার জন্য পাশের সুস্থ গাছও ছবিতে রাখুন।','একাধিক গাছ পরীক্ষা করুন এবং কত দ্রুত ছড়াচ্ছে লক্ষ্য করুন।']:['Photograph the whole plant and the affected part.','Take one close-up in natural light; avoid filters.','Include healthy plants nearby for comparison.','Check more than one plant and note how fast it is spreading.']).map(t=><li key={t} className="flex gap-2"><span className="font-bold text-emerald-700">✓</span>{t}</li>)}</ul></div>
          <div className="rounded-2xl bg-[#123b27] p-5 text-white"><p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-lime-200">{bn?'আপনার তথ্য, আপনার নিয়ন্ত্রণে':'Your report, your control'}</p><p className="mt-2 text-sm font-bold">{bn?'ছবিসহ এই ডিভাইসেই সংরক্ষিত':'Saved locally with its photos'}</p><p className="mt-1 text-xs leading-5 text-emerald-50/70">{bn?'প্রতিবেদনগুলো আপনার ব্রাউজারেই সংরক্ষিত থাকে, স্বয়ংক্রিয়ভাবে কোথাও পাঠানো হয় না।':'Reports stay on this device and are not shared automatically.'}</p><Link to="/surveillance" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-lime-200 hover:text-lime-100">{bn?'স্থানীয় প্রতিবেদন বোর্ড খুলুন':'Open local surveillance board'} <ArrowRight className="h-3.5 w-3.5"/></Link></div>
        </aside>
      </div>
    </section>
  </>;
}
