import { useState } from 'react';
import { Plus, Minus, CheckCircle2, Phone, AlertTriangle, Sprout } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';

const FAQS = [
  {
    id: '01',
    q: 'How often is the weather and river data updated?',
    a: 'Weather, soil moisture and river flow data refresh every time you open a page or press Sync. Forecasts cover the next 7 days for weather and 14 days for rivers.',
  },
  {
    id: '02',
    q: 'How is crop suitability calculated for each district?',
    a: 'We combine live temperature, humidity, soil moisture, 3-day rainfall and evapotranspiration with the Rabi, Kharif-1 and Kharif-2 crop calendars and each Agro-Ecological Zone’s soil profile.',
  },
  {
    id: '03',
    q: 'Can I check my own village or farmland?',
    a: 'Yes. Open the Farm Map and tap anywhere in Bangladesh. We locate the place and show live soil and weather data for that exact point.',
  },
  {
    id: '04',
    q: 'Are the fertilizer recommendations official?',
    a: 'The simulator follows the general approach of the national Fertilizer Recommendation Guide. Doses are estimates — always confirm with a soil test and your local Upazila Agriculture Officer.',
  },
  {
    id: '05',
    q: 'Who should I call during a disaster?',
    a: 'Call 1090 for free disaster early-warning messages, 999 for emergencies and 16123 (Krishi Call Center) for farming advice.',
  },
];

export function ContactPage() {
  const [openFaq, setOpenFaq] = useState('01');
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <PageHeader
        crumb="Contact"
        eyebrow="Get in touch"
        title="Questions, feedback or partnership ideas?"
        subtitle="Reach out about farm advice, data for your district or working together to support Bangladeshi farmers."
        image="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=2000&q=80"
      />

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Frequently Asked</p>
            <h2 className="mt-2 text-2xl font-bold text-[#141A17]">Common questions</h2>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {FAQS.map((item) => {
                const isOpen = openFaq === item.id;
                return (
                  <div key={item.id} className="py-5">
                    <button
                      onClick={() => setOpenFaq(isOpen ? '' : item.id)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <div className="flex items-center gap-5">
                        <span className="text-xs font-bold text-slate-400">{item.id}</span>
                        <span className="text-sm font-bold text-[#141A17]">{item.q}</span>
                      </div>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                          isOpen ? 'bg-[#141A17] text-white' : 'border border-slate-300 text-slate-600'
                        }`}
                      >
                        {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                    {isOpen && <p className="mt-3 pl-9 pr-10 text-sm leading-relaxed text-slate-600">{item.a}</p>}
                  </div>
                );
              })}
            </div>

            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { icon: AlertTriangle, label: 'Disaster Early Warning', num: '1090' },
                { icon: Sprout, label: 'Krishi Call Center', num: '16123' },
                { icon: Phone, label: 'National Emergency', num: '999' },
              ].map((h) => (
                <a
                  key={h.num}
                  href={`tel:${h.num}`}
                  className="rounded-lg border border-slate-200 bg-[#F7F8F5] p-4 transition-colors hover:border-[#F4C430]"
                >
                  <h.icon className="h-4 w-4 text-[#D99B00]" />
                  <p className="mt-2 text-2xl font-extrabold text-[#141A17]">{h.num}</p>
                  <p className="text-[11px] text-slate-500">{h.label}</p>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-md border border-slate-200 bg-white p-7 shadow-lg">
              <h3 className="text-xl font-bold text-[#141A17]">
                Have questions?
                <br />
                Get in touch!
              </h3>
              <p className="mt-1.5 text-xs text-slate-500">We usually reply within two working days.</p>

              {submitted ? (
                <div className="mt-6 flex items-center gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Thank you! Your message has been received.</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                  className="mt-5 space-y-3"
                >
                  <input required placeholder="Your Name" className="w-full border-b border-slate-200 py-2 text-sm focus:border-[#141A17] focus:outline-none" />
                  <input required type="email" placeholder="Email Address" className="w-full border-b border-slate-200 py-2 text-sm focus:border-[#141A17] focus:outline-none" />
                  <input placeholder="Phone (optional)" className="w-full border-b border-slate-200 py-2 text-sm focus:border-[#141A17] focus:outline-none" />
                  <input placeholder="District / Crop (e.g. Bogura, Potato)" className="w-full border-b border-slate-200 py-2 text-sm focus:border-[#141A17] focus:outline-none" />
                  <textarea rows={3} placeholder="Your message…" className="w-full resize-none border-b border-slate-200 py-2 text-sm focus:border-[#141A17] focus:outline-none" />
                  <button
                    type="submit"
                    className="mt-2 w-full rounded-sm bg-[#F4C430] py-2.5 text-xs font-bold uppercase tracking-wider text-[#141A17] hover:bg-[#ffd24d]"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
