import { useState } from 'react';
import { Plus, Minus, ArrowRight, CheckCircle2 } from 'lucide-react';

const FAQS = [
  {
    id: '01',
    q: 'How does the Bangladesh map get real-time weather and soil data without a backend?',
    a: 'KrishokBondhu AI connects directly from your browser to public, keyless meteorological APIs — Open-Meteo Forecast & Soil Telemetry, Open-Meteo Air Quality, Esri World Satellite Imagery, and OpenStreetMap Nominatim reverse geocoding.',
  },
  {
    id: '02',
    q: 'How is crop cultivation suitability calculated for each district?',
    a: 'Our client-side precision engine combines live temperature, relative humidity, volumetric soil moisture, 3-day rainfall forecasts, and FAO evapotranspiration (ET₀) with Bangladesh’s Rabi, Kharif-1, and Kharif-2 crop calendars and Agro-Ecological Zone (AEZ) profiles.',
  },
  {
    id: '03',
    q: 'Can I inspect my own village or farmland outside the 14 preset hubs?',
    a: 'Yes! Simply click anywhere on the interactive Bangladesh map. KrishokBondhu AI drops a GPS pin, identifies the local upazila or district via OpenStreetMap Nominatim, and streams live soil and weather analytics for that exact coordinate.',
  },
  {
    id: '04',
    q: 'How easy will it be to connect a custom backend or ML model later?',
    a: 'All API calls and suitability scoring live cleanly inside src/services/weatherApi.ts and src/services/agriAdvisor.ts. When you build your backend (Node.js, Django, or FastAPI), you only swap those service functions without touching the UI.',
  },
];

const INSIGHTS = [
  {
    image:
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=900&q=80',
    tag: 'Soil Health',
    title: 'How topsoil moisture sensors cut Boro irrigation water use by 25%',
    desc: 'Combining Alternate Wetting & Drying (AWD) with live ET₀ forecasts across Rajshahi and Bogura.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=80',
    tag: 'Haor Early Warning',
    title: 'Protecting single-crop Boro rice from April flash floods in Sunamganj',
    desc: 'Tracking 7-day upstream rainfall spikes so farmers can schedule timely mechanized harvesting.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=900&q=80',
    tag: 'Coastal Resilience',
    title: 'Saline-tolerant cultivation patterns in Khulna & Satkhira delta plains',
    desc: 'Pairing BRRI salt-tolerant varieties with precision rainwater storage and micro-climate alerts.',
  },
];

export function CapabilitiesSection() {
  const [openFaq, setOpenFaq] = useState<string>('02');
  const [submitted, setSubmitted] = useState(false);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <>
      {/* Editorial Statement + 2x4 Alternating Checkerboard Grid (matches template section 3) */}
      <section id="solutions" className="bg-[#F7F8F5] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-2xl font-bold leading-snug tracking-tight text-[#141A17] sm:text-3xl">
              Caring for land with smart data.{' '}
              <span className="text-slate-400">
                Growing resilient crops across Bangladesh
              </span>{' '}
              to help our local farmers each day.
            </h2>
            <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center sm:pl-24">
              <p className="max-w-md text-xs leading-relaxed text-slate-500">
                Built with live meteorological APIs, satellite map layers, and Agro-Ecological
                Zone intelligence — designed as a modular frontend ready for your future backend.
              </p>
              <a
                href="#bangladesh-map"
                className="shrink-0 rounded-sm bg-[#141A17] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#2a3630]"
              >
                Live Map
              </a>
            </div>
          </div>

          {/* 4-column x 2-row alternating photo & crisp white card mosaic */}
          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Row 1 */}
            <div className="aspect-[4/3.6] overflow-hidden rounded-md bg-slate-200">
              <img
                src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80"
                alt="Golden wheat harvest field"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>

            <div className="flex flex-col justify-between rounded-md border border-slate-200/80 bg-white p-6">
              <div>
                <h3 className="text-sm font-bold text-[#141A17]">
                  Open-Meteo Soil & Weather
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Streams live air temp, humidity, topsoil moisture (0–1cm), and 7-day rainfall
                  with zero API keys required.
                </p>
              </div>
              <a
                href="#bangladesh-map"
                className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[#141A17] hover:text-[#D99B00]"
              >
                Inspect live data <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            <div className="aspect-[4/3.6] overflow-hidden rounded-md bg-slate-200">
              <img
                src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80"
                alt="Hand inspecting golden crop ears in field"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>

            <div className="flex flex-col justify-between rounded-md border border-slate-200/80 bg-white p-6">
              <div>
                <h3 className="text-sm font-bold text-[#141A17]">
                  Smart Farming Analytics
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Real-time Rabi & Kharif suitability scoring for Rice, Potato, Wheat, Tea,
                  Mango, Jute, and Vegetables.
                </p>
              </div>
              <a
                href="#bangladesh-map"
                className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[#141A17] hover:text-[#D99B00]"
              >
                View crop scores <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            {/* Row 2 */}
            <div className="flex flex-col justify-between rounded-md border border-slate-200/80 bg-white p-6">
              <div>
                <h3 className="text-sm font-bold text-[#141A17]">
                  Satellite Field Layers
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Toggle Esri World Satellite Imagery, street grids, and agro-climate risk
                  overlays for all 8 divisions.
                </p>
              </div>
              <a
                href="#bangladesh-map"
                className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[#141A17] hover:text-[#D99B00]"
              >
                Open satellite <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            <div className="aspect-[4/3.6] overflow-hidden rounded-md bg-slate-200">
              <img
                src="https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=800&q=80"
                alt="Lush green rice paddy terraces"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>

            <div className="flex flex-col justify-between rounded-md border border-slate-200/80 bg-white p-6">
              <div>
                <h3 className="text-sm font-bold text-[#141A17]">
                  Pest & Irrigation Alerts
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Detects fungal blight humidity windows and calculates AWD irrigation needs
                  from daily evapotranspiration.
                </p>
              </div>
              <a
                href="#bangladesh-map"
                className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[#141A17] hover:text-[#D99B00]"
              >
                Check alerts <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            <div className="aspect-[4/3.6] overflow-hidden rounded-md bg-slate-200">
              <img
                src="https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=800&q=80"
                alt="Green agricultural rows and irrigation"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full-Bleed Dark-Green Aerial Farmland CTA Banner (matches template middle banner) */}
      <section className="relative h-[320px] w-full overflow-hidden sm:h-[360px]">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=80"
          alt="Aerial view of lush green farmland rows"
          className="h-full w-full object-cover object-bottom brightness-50"
        />
        <div className="absolute inset-0 bg-[#0d2312]/55" />
        <div className="relative mx-auto flex h-full max-w-3xl flex-col items-center justify-center px-4 text-center">
          <h2 className="text-2xl font-bold leading-snug text-white sm:text-3xl">
            Start your journey to smart, data-driven
            <br />
            farming in Bangladesh today
          </h2>
          <a
            href="#bangladesh-map"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#F4C430] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#141A17] shadow-lg transition-all hover:bg-[#ffd24d]"
          >
            Launch Live Map
          </a>
        </div>
      </section>

      {/* 2-Column Cultivation Showcase + Testimonial (matches "Food shapes your health") */}
      <section id="showcase" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Regional Intelligence
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-snug text-[#141A17] sm:text-3xl">
                Data shapes your harvest
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                From the drought-prone High Barind Tract in Rajshahi to the flash-flood Haor
                wetlands of Sunamganj, precision weather telemetry adapts to every terrain.
              </p>
              <a
                href="#bangladesh-map"
                className="mt-6 inline-block rounded-sm bg-[#141A17] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#2a3630]"
              >
                Explore Zones
              </a>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
              <div>
                <div className="relative aspect-[4/4.2] overflow-hidden rounded-md bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=900&q=80"
                    alt="Modern greenhouse and crop cultivation"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-sm bg-[#F4C430] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#141A17]">
                    Rabi & Kharif
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#141A17]">
                  High-Yield Rice & Vegetable Belts
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Mymensingh · Bogura · Cumilla · Jashore
                </p>
              </div>

              <div>
                <div className="relative aspect-[4/4.2] overflow-hidden rounded-md bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=900&q=80"
                    alt="Tea plantation and hillside agriculture"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-sm bg-[#F4C430] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#141A17]">
                    Micro-Climate
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#141A17]">
                  Sylhet Tea Estates & Coastal Delta
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Sylhet · Sunamganj · Khulna · Barishal
                </p>
              </div>
            </div>
          </div>

          {/* Centered Editorial Quote / Testimonial */}
          <div className="mx-auto mt-20 max-w-xl border-t border-slate-100 pt-14 text-center">
            <h3 className="text-base font-bold text-[#141A17]">
              Precision insights for resilient harvests
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 sm:text-sm">
              “Combining live satellite weather, topsoil moisture, and Agro-Ecological Zone
              data in one accessible map empowers Bangladeshi growers and agronomists to make
              confident field decisions every single day.”
            </p>
            <div className="mt-5 flex flex-col items-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#141A17] text-xs font-bold text-[#F4C430]">
                BU
              </div>
              <p className="mt-2 text-xs font-bold text-[#141A17]">
                BRAC University Agri-Tech Initiative
              </p>
              <p className="text-[11px] text-slate-400">Frontend Prototype · v1.0</p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Accordion FAQ Section (matches "Questions about our farm") */}
      <section id="faq" className="bg-[#F7F8F5] py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Frequently Asked
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#141A17] sm:text-3xl">
            Questions about KrishokBondhu AI
          </h2>

          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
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
                      <span className="text-sm font-bold text-[#141A17] sm:text-base">
                        {item.q}
                      </span>
                    </div>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isOpen
                          ? 'bg-[#141A17] text-white'
                          : 'border border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 pl-9 pr-10 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* 3-Column Field Guides Grid (matches "We grow fresh organic food for you") */}
          <div className="mt-20">
            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Bangladesh Field Guides
              </p>
              <h3 className="mt-2 text-2xl font-bold text-[#141A17]">
                We bring precision insights for you
              </h3>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {INSIGHTS.map((card) => (
                <article key={card.title} className="group">
                  <div className="aspect-[16/11] overflow-hidden rounded-md bg-slate-200">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#D99B00]">
                    {card.tag}
                  </p>
                  <h4 className="mt-1 text-sm font-bold leading-snug text-[#141A17]">
                    {card.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {card.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scenic Field Inquiry Banner (matches bottom contact card overlay) */}
      <section className="relative overflow-hidden py-20">
        <img
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=2000&q=80"
          alt="Lush green agricultural farmland"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[#101c14]/55" />

        <div className="relative mx-auto flex max-w-6xl justify-end px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-md rounded-md bg-white p-7 shadow-2xl">
            <h3 className="text-xl font-bold text-[#141A17]">
              Have questions?
              <br />
              Get in touch!
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Frontend preview form — ready to wire to your backend API later.
            </p>

            {submitted ? (
              <div className="mt-6 flex items-center gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Message captured locally! Connect your backend endpoint later to store
                  inquiries.
                </span>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="mt-5 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  className="w-full border-b border-slate-200 py-2 text-xs text-[#141A17] placeholder-slate-400 focus:border-[#141A17] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  className="w-full border-b border-slate-200 py-2 text-xs text-[#141A17] placeholder-slate-400 focus:border-[#141A17] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="District / Crop Focus (e.g. Bogura Potato)"
                  className="w-full border-b border-slate-200 py-2 text-xs text-[#141A17] placeholder-slate-400 focus:border-[#141A17] focus:outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Tell us about your farming or research question…"
                  className="w-full resize-none border-b border-slate-200 py-2 text-xs text-[#141A17] placeholder-slate-400 focus:border-[#141A17] focus:outline-none"
                />
                <button
                  type="submit"
                  className="mt-2 w-full rounded-sm bg-[#F4C430] py-2.5 text-xs font-bold uppercase tracking-wider text-[#141A17] transition-colors hover:bg-[#ffd24d]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
