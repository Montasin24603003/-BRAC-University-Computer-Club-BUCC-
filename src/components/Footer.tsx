import { Link } from 'react-router-dom';
import { Sprout, Phone, Mail, MapPin } from 'lucide-react';
import { NAV_LINKS } from './Navbar';
import { useLanguage } from '../context/LanguageContext';

export function Footer() {
  const { bn, t } = useLanguage();
  return (
    <footer className="border-t border-emerald-950/10 bg-[#0d1f17] py-12 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-lime-300 text-[#123b27]">
                <Sprout className="h-4.5 w-4.5 stroke-[2.3]" />
              </div>
              <span className="text-sm font-extrabold text-white">
                {bn ? 'কৃষক বন্ধু AI' : 'KrishokBondhu AI'}
                <span className="ml-1.5 text-xs font-semibold text-lime-300">
                  {bn ? '· KrishokBondhu' : '· কৃষক বন্ধু'}
                </span>
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-emerald-50/70">
              {t(
                'A bilingual Bangladesh farm companion for crop diagnostics, live field weather, soil profiles, river outlooks, fertilizer planning, and seasonal farm guidance.',
                'ফসল রোগ নির্ণয়, মাঠের আবহাওয়া, মাটির গুণাগুণ, নদীর প্রবাহ, সার পরিকল্পনা ও মৌসুমি কৃষি পরামর্শের জন্য বাংলাদেশের দ্বিভাষিক কৃষি সহায়ক।'
              )}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">
              {t('All Tools', 'সকল সেবা')}
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-emerald-50/75">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="transition hover:text-lime-300">
                    {bn ? l.bn : l.en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">
              {t('National Helplines', 'জরুরি হেল্পলাইন')}
            </p>
            <ul className="mt-3 space-y-2.5 text-xs text-emerald-50/75">
              <li>
                {t('Krishi Call Center:', 'কৃষি কল সেন্টার:')}{' '}
                <strong className="text-lime-300">16123</strong>
              </li>
              <li>
                {t('Disaster Early Warning:', 'দুর্যোগের আগাম বার্তা:')}{' '}
                <strong className="text-lime-300">1090</strong>
              </li>
              <li>
                {t('National Emergency:', 'জাতীয় জরুরি সেবা:')}{' '}
                <strong className="text-lime-300">999</strong>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">
              {t('Connect', 'যোগাযোগ')}
            </p>
            <ul className="mt-3 space-y-2.5 text-xs text-emerald-50/75">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-lime-300" />
                <span>{t('Dhaka, Bangladesh', 'ঢাকা, বাংলাদেশ')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-lime-300" />
                <Link to="/contact" className="transition hover:text-lime-300">
                  {t('Send feedback or questions', 'মতামত বা প্রশ্ন পাঠান')}
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-lime-300" />
                <span>{t('Extension Helpline: 16123', 'কৃষি পরামর্শ: ১৬১২৩')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-[11px] text-emerald-100/50 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {t('KrishokBondhu AI · All rights reserved.', 'কৃষক বন্ধু AI · সর্বস্বত্ব সংরক্ষিত।')}
          </p>
          <div className="flex gap-4">
            <Link to="/contact" className="hover:text-emerald-100">
              {t('FAQ', 'প্রশ্নোত্তর')}
            </Link>
            <Link to="/biotech" className="hover:text-emerald-100">
              {t('Biosafety', 'জৈব-নিরাপত্তা')}
            </Link>
            <Link to="/contact" className="hover:text-emerald-100">
              {t('Support', 'সহায়তা')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
