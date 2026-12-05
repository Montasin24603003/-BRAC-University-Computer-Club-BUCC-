import { useState } from 'react';
import { Plus, Minus, CheckCircle2, Phone, AlertTriangle, Sprout } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useLanguage } from '../context/LanguageContext';

const FAQS = [
  {
    id: '01',
    qEn: 'How often are weather, soil, and river forecasts updated?',
    qBn: 'আবহাওয়া, মাটি ও নদীর তথ্য কতক্ষণ পরপর হালনাগাদ হয়?',
    aEn: 'Weather, soil moisture, and river discharge refresh automatically whenever you open a page or click Sync. Weather forecasts cover 7 days and river outlooks cover 14 days.',
    aBn: 'পাতা খোলার সাথে সাথে বা হালনাগাদ বোতামে চাপ দিলে তাৎক্ষণিকভাবে তথ্য আপডেট হয়। আবহাওয়ার পূর্বাভাস ৭ দিনের এবং নদীর প্রবাহ ১৪ দিনের জন্য দেখানো হয়।',
  },
  {
    id: '02',
    qEn: 'How is crop suitability calculated for each Bangladesh district?',
    qBn: 'প্রতিটি জেলার জন্য ফসলের উপযোগিতা কীভাবে হিসাব করা হয়?',
    aEn: 'We combine live temperature, relative humidity, topsoil moisture, 3-day rainfall, and evapotranspiration with Bangladesh’s Rabi, Kharif-1, and Kharif-2 crop calendars and Agro-Ecological Zone (AEZ) profiles.',
    aBn: 'লাইভ তাপমাত্রা, আর্দ্রতা, মাটির রস, ৩ দিনের সম্ভাব্য বৃষ্টিপাত এবং বাষ্পীভবনের তথ্যের সাথে রবি, খরিফ-১ ও খরিফ-২ মৌসুম এবং কৃষি পরিবেশ অঞ্চলের (AEZ) মাটির বৈশিষ্ট্য মিলিয়ে হিসাব করা হয়।',
  },
  {
    id: '03',
    qEn: 'Can I check my own village or farmland outside the 14 hubs?',
    qBn: '১৪টি কেন্দ্রের বাইরে আমার নিজস্ব গ্রাম বা জমির তথ্য দেখা যাবে কি?',
    aEn: 'Yes! Open the Farm Map and tap anywhere in Bangladesh. We reverse-geocode the location and load live soil and weather telemetry for that exact coordinate.',
    aBn: 'হ্যাঁ! মাঠের মানচিত্র পাতায় গিয়ে বাংলাদেশের যেকোনো স্থানে ক্লিক করলেই সেই স্থানের নামসহ লাইভ মাটি ও আবহাওয়ার তথ্য চলে আসবে।',
  },
  {
    id: '04',
    qEn: 'Are the fertilizer doses and loan numbers official prescriptions?',
    qBn: 'সারের মাত্রা ও ঋণের কিস্তির হিসাব কি সরকারি চূড়ান্ত সুপারিশ?',
    aEn: 'No — they are transparent planning estimates to help you prepare. Always confirm nutrient rates with a soil test (SRDI) and your local Upazila Agriculture Officer (16123), and verify loan terms directly with the bank or MFI.',
    aBn: 'না — এগুলো আপনার প্রাথমিক পরিকল্পনার জন্য স্বচ্ছ আনুমানিক হিসাব। সার প্রয়োগের আগে মৃত্তিকা পরীক্ষা ও কৃষি অফিসের (১৬১২৩) পরামর্শ নিন এবং ঋণের শর্ত সরাসরি ব্যাংকে যাচাই করুন।',
  },
  {
    id: '05',
    qEn: 'Who should I call during an agricultural or weather emergency?',
    qBn: 'দুর্যোগ বা জরুরি কৃষি সমস্যায় কোথায় ফোন করব?',
    aEn: 'Call 1090 (toll-free disaster early warning), 16123 (Krishi Call Center for crop/livestock/fisheries advice), or 999 (National Emergency Service).',
    aBn: 'দুর্যোগের আগাম বার্তার জন্য ১০৯০, কৃষি-মৎস্য-প্রাণিসম্পদ পরামর্শের জন্য ১৬১২৩ এবং জরুরি সহায়তার জন্য ৯৯৯ নম্বরে কল করুন।',
  },
];

export function ContactPage() {
  const { bn, t } = useLanguage();
  const [openFaq, setOpenFaq] = useState('01');
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <PageHeader
        crumb={t('Contact & Help', 'যোগাযোগ ও সহায়তা')}
        eyebrow={t('Support & FAQs', 'সহায়তা ও সাধারণ প্রশ্নোত্তর')}
        title={t('Questions, Feedback or Partnership Ideas?', 'প্রশ্ন, মতামত বা পরামর্শ জানাতে চান?')}
        subtitle={t(
          'Find answers to common questions, reach national agricultural helplines, or send us a message.',
          'সাধারণ প্রশ্নের উত্তর দেখুন, জাতীয় কৃষি হেল্পলাইনে যোগাযোগ করুন অথবা আমাদের বার্তা পাঠান।'
        )}
        image="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=2000&q=80"
      />

      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700">
              {t('Frequently Asked Questions', 'সচরাচর জিজ্ঞাসিত প্রশ্ন')}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#141A17]">
              {t('Common Questions', 'সাধারণ প্রশ্নোত্তর')}
            </h2>

            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {FAQS.map((item) => {
                const isOpen = openFaq === item.id;
                return (
                  <div key={item.id} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? '' : item.id)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-xs font-bold text-slate-400">{item.id}</span>
                        <span className="text-sm font-bold text-[#141A17]">
                          {bn ? item.qBn : item.qEn}
                        </span>
                      </div>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                          isOpen ? 'bg-[#173e2a] text-white' : 'border border-slate-300 text-slate-600'
                        }`}
                      >
                        {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-3 pl-8 pr-6 text-sm leading-relaxed text-slate-600">
                        {bn ? item.aBn : item.aEn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { icon: AlertTriangle, label: t('Disaster Warning', 'দুর্যোগ সতর্কবার্তা'), num: '1090' },
                { icon: Sprout, label: t('Krishi Call Center', 'কৃষি কল সেন্টার'), num: '16123' },
                { icon: Phone, label: t('National Emergency', 'জাতীয় জরুরি সেবা'), num: '999' },
              ].map((h) => (
                <a
                  key={h.num}
                  href={`tel:${h.num}`}
                  className="rounded-2xl border border-slate-200 bg-[#F7F8F5] p-4 transition-colors hover:border-emerald-400"
                >
                  <h.icon className="h-4 w-4 text-emerald-700" />
                  <p className="mt-2 text-2xl font-extrabold text-[#141A17]">{h.num}</p>
                  <p className="text-xs font-medium text-slate-600">{h.label}</p>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-7">
              <h3 className="text-xl font-extrabold text-[#141A17]">
                {t('Send Us a Message', 'আমাদের বার্তা পাঠান')}
              </h3>
              <p className="mt-1.5 text-xs text-slate-500">
                {t(
                  'Share feedback, report a local data issue, or suggest a feature.',
                  'আপনার মতামত, এলাকার তথ্যের সংশোধন বা নতুন ফিচারের প্রস্তাব জানান।'
                )}
              </p>

              {submitted ? (
                <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    {t(
                      'Thank you! Your note has been recorded locally.',
                      'ধন্যবাদ! আপনার বার্তাটি গৃহীত হয়েছে।'
                    )}
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                  className="mt-5 space-y-3.5"
                >
                  <input
                    required
                    placeholder={t('Your Name', 'আপনার নাম')}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                  />
                  <input
                    required
                    type="email"
                    placeholder={t('Email Address', 'ইমেইল ঠিকানা')}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                  />
                  <input
                    placeholder={t('District / Crop (e.g. Bogura, Potato)', 'জেলা / ফসল (যেমন: বগুড়া, আলু)')}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder={t('Write your message…', 'আপনার বার্তা লিখুন…')}
                    className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#173e2a] py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-emerald-800"
                  >
                    {t('Send Message', 'বার্তা পাঠান')}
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
