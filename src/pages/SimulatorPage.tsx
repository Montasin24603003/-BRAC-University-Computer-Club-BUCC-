import { useMemo, useState } from 'react';
import { BarChart3, Calculator, Leaf } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DEFAULT_PRICES, FERTILIZER_PRODUCTS, LandUnit, PhosphorusSource, SIM_CROPS } from '../data/fertilizer';
import { runSimulation, SimInputs } from '../services/simulator';

const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-BD')}`;
const inputClass = 'mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600';

export function SimulatorPage() {
  const [cropId, setCropId] = useState(SIM_CROPS[0].id);
  const [area, setArea] = useState(50);
  const [unit, setUnit] = useState<LandUnit>('decimal');
  const [fertility, setFertility] = useState<SimInputs['fertility']>('Medium');
  const [irrigation, setIrrigation] = useState<SimInputs['irrigation']>('Full');
  const [variety, setVariety] = useState<SimInputs['variety']>('HYV');
  const [timing, setTiming] = useState<SimInputs['timing']>('Optimal');
  const [pSource, setPSource] = useState<PhosphorusSource>('TSP');
  const [dosePct, setDosePct] = useState(100);
  const [cowdung, setCowdung] = useState(0);
  const [vermicompost, setVermicompost] = useState(0);
  const [ipm, setIpm] = useState(true);
  const crop = SIM_CROPS.find(c => c.id === cropId) ?? SIM_CROPS[0];
  const inputs: SimInputs = { crop, area: Math.max(0, area), unit, fertility, irrigation, variety, timing, pSource, cowdungTPerHa: cowdung, vermicompostTPerHa: vermicompost, dosePct, ipm, weatherFactor: 1, riskFactor: 1, cropPrice: crop.pricePerKg, prices: DEFAULT_PRICES };
  const result = useMemo(() => runSimulation(inputs), [crop, area, unit, fertility, irrigation, variety, timing, pSource, dosePct, cowdung, vermicompost, ipm]);
  return <>
    <PageHeader crumb="Crop Simulator" eyebrow="Plan inputs and returns" title="Estimate fertilizer, yield and farm margin" subtitle="Adjust crop and field conditions to estimate nutrient products, input costs and potential returns for your land." image="https://images.unsplash.com/photo-1499529112087-3cb3b73ceafb?auto=format&fit=crop&w=1800&q=85" />
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-md border border-slate-200 p-5"><div className="mb-4 flex items-center gap-2"><Calculator className="h-4 w-4 text-emerald-700"/><h2 className="font-bold">Field assumptions</h2></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold">Crop<select className={inputClass} value={cropId} onChange={e => setCropId(e.target.value)}>{SIM_CROPS.map(c => <option key={c.id} value={c.id}>{c.name} — {c.season}</option>)}</select></label>
            <label className="text-xs font-semibold">Field size<div className="flex gap-2"><input className={inputClass} type="number" min="0" step="0.1" value={area} onChange={e => setArea(Number(e.target.value))}/><select className={inputClass} value={unit} onChange={e => setUnit(e.target.value as LandUnit)}><option value="decimal">decimal</option><option value="bigha">bigha</option><option value="acre">acre</option><option value="hectare">hectare</option></select></div></label>
            <label className="text-xs font-semibold">Soil fertility<select className={inputClass} value={fertility} onChange={e => setFertility(e.target.value as SimInputs['fertility'])}>{['Low','Medium','Optimum','High'].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="text-xs font-semibold">Irrigation<select className={inputClass} value={irrigation} onChange={e => setIrrigation(e.target.value as SimInputs['irrigation'])}>{['Full','Partial','Rain-fed'].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="text-xs font-semibold">Variety<select className={inputClass} value={variety} onChange={e => setVariety(e.target.value as SimInputs['variety'])}>{['Local','HYV','Hybrid'].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="text-xs font-semibold">Sowing time<select className={inputClass} value={timing} onChange={e => setTiming(e.target.value as SimInputs['timing'])}>{['Early','Optimal','Late'].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="text-xs font-semibold">Phosphorus source<select className={inputClass} value={pSource} onChange={e => setPSource(e.target.value as PhosphorusSource)}><option>TSP</option><option>DAP</option></select></label>
            <label className="text-xs font-semibold">Recommended dose applied <span className="font-normal text-slate-500">{dosePct}%</span><input className="mt-2 w-full accent-emerald-700" type="range" min="0" max="150" step="5" value={dosePct} onChange={e => setDosePct(Number(e.target.value))}/></label>
            <label className="text-xs font-semibold">Cow dung <span className="font-normal">(t/ha)</span><input className={inputClass} type="number" min="0" max="30" step="0.5" value={cowdung} onChange={e => setCowdung(Number(e.target.value))}/></label>
            <label className="text-xs font-semibold">Vermicompost <span className="font-normal">(t/ha)</span><input className={inputClass} type="number" min="0" max="10" step="0.25" value={vermicompost} onChange={e => setVermicompost(Number(e.target.value))}/></label>
          </div>
          <label className="mt-4 flex items-center gap-2 text-xs font-medium"><input type="checkbox" checked={ipm} onChange={e => setIpm(e.target.checked)} className="accent-emerald-700"/> Integrated pest management planned</label>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Area', `${result.hectares} ha`],['Expected yield', `${result.totalYieldMaund.toLocaleString('en-BD')} maund`],['Estimated cost', taka(result.totalCost)],['Estimated profit', taka(result.profit)]].map(([label,value]) => <div key={label} className="rounded-md border border-slate-200 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className={`mt-1 text-lg font-extrabold ${label === 'Estimated profit' ? result.profit >= 0 ? 'text-emerald-700' : 'text-rose-700' : ''}`}>{value}</p></div>)}</div>
          <div className="rounded-md border border-slate-200 p-4"><div className="flex items-center gap-2"><Leaf className="h-4 w-4 text-emerald-700"/><h3 className="text-sm font-bold">Fertilizer requirement</h3><span className="ml-auto text-[10px] text-slate-500">50 kg bag equivalents</span></div><div className="mt-3 overflow-x-auto"><table className="w-full text-left text-xs"><thead className="border-b text-[10px] uppercase text-slate-500"><tr><th className="py-2">Product</th><th className="py-2">kg/ha</th><th className="py-2">Total kg</th><th className="py-2">Bags</th><th className="py-2 text-right">Cost</th></tr></thead><tbody>{result.products.map(p => <tr key={p.key} className="border-b border-slate-100"><td className="py-2 font-semibold">{FERTILIZER_PRODUCTS[p.key].label}</td><td className="py-2">{p.kgPerHa}</td><td className="py-2">{p.kgTotal}</td><td className="py-2">{p.bags}</td><td className="py-2 text-right">{taka(p.cost)}</td></tr>)}</tbody></table>{!result.products.length && <p className="py-5 text-center text-xs text-slate-500">No mineral fertilizer dose at the current settings.</p>}</div><div className="mt-3 flex justify-between border-t pt-3 text-xs"><span>Fertilizer cost</span><b>{taka(result.fertilizerCost)}</b></div></div>
          <div className="rounded-md border border-slate-200 p-4"><div className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-emerald-700"/><h3 className="text-sm font-bold">Yield response to fertilizer dose</h3><span className="ml-auto text-[10px] text-slate-500">tonnes / ha</span></div><div className="mt-4 flex h-32 items-end gap-1">{result.responseCurve.map(p => <div key={p.dose} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${p.dose}% dose: ${p.yield} t/ha`}><div className={`w-full max-w-6 rounded-t ${p.dose === dosePct ? 'bg-amber-400' : 'bg-emerald-600'}`} style={{height: `${Math.max(3,p.yield / Math.max(...result.responseCurve.map(x => x.yield),1) * 100)}%`}}/><span className="text-[8px] text-slate-400">{p.dose}</span></div>)}</div><div className="mt-3 flex justify-between text-xs"><span>Revenue <b>{taka(result.revenue)}</b></span><span>Benefit/cost ratio <b>{result.bcr.toFixed(2)}</b></span></div></div>
        </div>
      </div>
      <div className="mt-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950"><b>Planning estimate only.</b> The model uses indicative yield, price and fertilizer assumptions. Soil fertility and price vary by location and season. Confirm nutrient doses with a soil test and local Upazila Agriculture Officer before purchasing or applying fertilizer. Revenue and profit are not guaranteed.</div>
    </section>
  </>;
}
