import React from 'react';
import { ArrowUp, Mail, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../i18n/translations';
import type { PageId } from './Navbar';

interface FooterProps {
  lang: Lang;
  onNavigate: (page: PageId) => void;
  onOpenApiModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  onNavigate,
  onOpenApiModal,
}) => {
  const t = TRANSLATIONS[lang];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#132110] text-[#E9EFE3] pt-16 pb-10 px-4 sm:px-8 mt-10">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Summary */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/assets/krishok-banner.png"
                alt="কৃষক বন্ধু"
                className="h-11 w-11 rounded-full object-cover border border-white/20"
              />
              <div>
                <div className="font-serif text-2xl text-white leading-none">
                  {t.brand}
                </div>
                <div className="text-[11px] text-[#A8BA97] mt-1">
                  {t.brandSub}
                </div>
              </div>
            </div>
            <p className="text-xs text-[#B7C6AA] leading-relaxed">
              {lang === 'bn'
                ? 'বাংলাদেশের কৃষকদের জন্য নিজ এলাকার মাটি, উপযুক্ত ফসল, মৌসুম ও জলবায়ু ঝুঁকির নির্ভরযোগ্য ডিজিটাল সহায়ক।'
                : 'A smart agricultural & climate observatory helping Bangladeshi farmers match soil, crops, and shifting weather.'}
            </p>
          </div>

          {/* Emergency Lines */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#DFECC6]" />
              {lang === 'bn' ? 'জরুরি হেল্পলাইন' : 'EMERGENCY LINES'}
            </h3>
            <ul className="space-y-3 text-sm text-[#B7C6AA]">
              <li>
                <a href="tel:1090" className="hover:text-white transition">
                  {lang === 'bn' ? 'দুর্যোগের আগাম বার্তা:' : 'Disaster Early Warning:'}{' '}
                  <span className="font-semibold text-white">1090</span>
                </a>
              </li>
              <li>
                <a href="tel:16123" className="hover:text-white transition">
                  {lang === 'bn' ? 'কৃষি কল সেন্টার:' : 'Krishi Call Center:'}{' '}
                  <span className="font-semibold text-white">16123</span>
                </a>
              </li>
              <li>
                <a href="tel:999" className="hover:text-white transition">
                  {lang === 'bn' ? 'জাতীয় জরুরি সেবা:' : 'National Emergency:'}{' '}
                  <span className="font-semibold text-white">999</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {lang === 'bn' ? 'যোগাযোগ' : 'CONTACT'}
            </h3>
            <ul className="space-y-3 text-sm text-[#B7C6AA]">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#DFECC6] shrink-0" />
                <span>{lang === 'bn' ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh'}</span>
              </li>
              <li>
                <a
                  href="mailto:support@krishokbondhu.bd"
                  className="flex items-center gap-2.5 hover:text-white transition"
                >
                  <Mail className="w-4 h-4 text-[#DFECC6] shrink-0" />
                  <span>{lang === 'bn' ? 'আমাদের বার্তা পাঠান' : 'Send us a message'}</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:16123"
                  className="flex items-center gap-2.5 hover:text-white transition"
                >
                  <Phone className="w-4 h-4 text-[#DFECC6] shrink-0" />
                  <span>
                    {lang === 'bn' ? 'কৃষি পরামর্শ: ১৬১২৩' : 'Farm advice: 16123'}
                  </span>
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Pages */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {lang === 'bn' ? 'দ্রুত নেভিগেশন' : 'EXPLORE'}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B7C6AA]">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-white transition cursor-pointer">
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('soil-crop')} className="hover:text-white transition cursor-pointer">
                  {t.nav.soilCrop}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('weather-season')} className="hover:text-white transition cursor-pointer">
                  {t.nav.weatherSeason}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('map-3d')} className="hover:text-white transition cursor-pointer">
                  {t.nav.map3d}
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenApiModal} className="hover:text-white transition cursor-pointer">
                  {t.nav.apiSource}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-8 flex flex-col items-center justify-center gap-3 text-center">
          <div className="text-xs sm:text-sm text-[#A8BA97]">
            © 2026 KrishokBondhu · কৃষক বন্ধু
          </div>
          <div className="flex items-center gap-6 text-xs text-[#91A481]">
            <a href="#privacy" onClick={(e) => { e.preventDefault(); scrollToTop(); }} className="hover:text-white transition">
              {lang === 'bn' ? 'গোপনীয়তা' : 'Privacy'}
            </a>
            <a href="#terms" onClick={(e) => { e.preventDefault(); scrollToTop(); }} className="hover:text-white transition">
              {lang === 'bn' ? 'শর্তাবলী' : 'Terms'}
            </a>
            <a href="tel:16123" className="hover:text-white transition">
              {lang === 'bn' ? 'সহায়তা' : 'Support'}
            </a>
          </div>
        </div>
      </div>

      {/* Scroll-to-top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className="absolute right-6 bottom-6 h-11 w-11 rounded-xl bg-[#DFECC6] hover:bg-white text-[#141A13] flex items-center justify-center shadow-lg transition cursor-pointer"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </footer>
  );
};

