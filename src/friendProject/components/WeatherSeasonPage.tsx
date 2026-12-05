import React from 'react';
import { Calendar, CloudRain, Flame, Sun, Waves } from 'lucide-react';
import { CROP_GUIDELINES } from '../data/agricultureData';
import { TRANSLATIONS, type Lang } from '../i18n/translations';
import type { DivisionClimateSnapshot } from '../services/climateApi';

interface WeatherSeasonPageProps {
  lang: Lang;
  divisions: DivisionClimateSnapshot[];
  year: number;
}

export const WeatherSeasonPage: React.FC<WeatherSeasonPageProps> = ({
  lang,
  divisions,
  year,
}) => {
  const t = TRANSLATIONS[lang].weatherPage;
  const allCrops = Object.values(CROP_GUIDELINES);

  const seasons = [
    {
      name: lang === 'bn' ? 'রবি মৌসুম (Robi)' : 'Robi Season (Winter)',
      months: lang === 'bn' ? 'মধ্য-অক্টোবর থেকে মধ্য-মার্চ' : 'Mid-October to Mid-March',
      desc:
        lang === 'bn'
          ? 'শীতকালীন শুষ্ক ও শীতল আবহাওয়া। বোরো ধান, গম, আলু ও সরিষা চাষের সেরা সময়।'
          : 'Cool, dry winter window ideal for Boro Rice, Wheat, Potato, and Mustard.',
      badge: 'bg-[#DFECC6] text-[#2F3E0B]',
      icon: <Sun className="w-5 h-5 text-[#485C11]" />,
    },
    {
      name: lang === 'bn' ? 'খরিফ-১ (Kharif-1)' : 'Kharif-1 (Pre-Monsoon)',
      months: lang === 'bn' ? 'মধ্য-মার্চ থেকে মধ্য-জুলাই' : 'Mid-March to Mid-July',
      desc:
        lang === 'bn'
          ? 'উষ্ণ ও কালবৈশাখী প্রবণ মৌসুম। পাট, আউশ ধান ও গ্রীষ্মকালীন ফসলের উপযুক্ত সময়।'
          : 'Warm pre-monsoon season suited for Jute, Aus rice, and summer orchards.',
      badge: 'bg-amber-100 text-amber-900',
      icon: <Flame className="w-5 h-5 text-amber-700" />,
    },
    {
      name: lang === 'bn' ? 'খরিফ-২ (Kharif-2)' : 'Kharif-2 (Monsoon)',
      months: lang === 'bn' ? 'মধ্য-জুলাই থেকে মধ্য-অক্টোবর' : 'Mid-July to Mid-October',
      desc:
        lang === 'bn'
          ? 'বর্ষা নির্ভর প্রধান মৌসুম। রোপা আমন ধান ও জলমগ্নতা-সহিষ্ণু ফসল চাষের সময়।'
          : 'Monsoon-fed peak rainy season for Transplanted Aman Rice across floodplains.',
      badge: 'bg-teal-100 text-teal-900',
      icon: <CloudRain className="w-5 h-5 text-teal-700" />,
    },
  ];

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-8 max-w-6xl mx-auto">
      <div className="max-w-3xl mb-12">
        <span className="text-xs font-mono uppercase tracking-widest text-[#485C11]">
          {t.eyebrow}
        </span>
        <h1 className="font-serif text-4xl sm:text-6xl text-[#141A13] mt-2 mb-4 leading-tight">
          {t.title}
        </h1>
        <p className="text-sm sm:text-base text-[#616B5D] leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      {/* 3 Agricultural Seasons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
        {seasons.map((s) => (
          <div
            key={s.name}
            className="rounded-[26px] border border-[#E2E9DA] bg-[#FAFDF7] p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 rounded-full bg-white border border-[#E6EAE2] flex items-center justify-center">
                  {s.icon}
                </div>
                <span className={`text-[11px] font-medium px-3 py-1 rounded-full ${s.badge}`}>
                  {s.months}
                </span>
              </div>
              <h2 className="font-serif text-2xl text-[#141A13] mb-2">{s.name}</h2>
              <p className="text-xs sm:text-sm text-[#4F594B] leading-relaxed">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Seasonal Crop Planting Calendar */}
      <div className="mb-14">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#485C11] mb-4">
          <Calendar className="w-4 h-4" />
          {t.seasonalCalendar}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {allCrops.map((crop) => (
            <div
              key={crop.id}
              className="rounded-2xl border border-[#E2E9DA] bg-white p-5 hover:shadow-sm transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{crop.emoji}</span>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#F3F6EE] text-[#485C11]">
                  {crop.durationDays}
                </span>
              </div>
              <h3 className="font-semibold text-base text-[#141A13]">{crop.name[lang]}</h3>
              <div className="text-xs text-[#485C11] font-medium mt-1">
                {crop.season[lang]}
              </div>
              <div className="text-xs text-[#616B5D] mt-2 pt-2 border-t border-[#F0F3EC]">
                <div>
                  <span className="font-medium text-[#141A13]">
                    {lang === 'bn' ? 'রোপণ:' : 'Plant:'}
                  </span>{' '}
                  {crop.plantingWindow[lang]}
                </div>
                <div className="mt-0.5">
                  <span className="font-medium text-[#141A13]">
                    {lang === 'bn' ? 'সংগ্রহ:' : 'Harvest:'}
                  </span>{' '}
                  {crop.harvestWindow[lang]}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Division Climate Risk Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#485C11]">
            <Waves className="w-4 h-4" />
            {t.liveDivisionWeather} ({year})
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {divisions.map((div) => (
            <div
              key={div.id}
              className="rounded-2xl border border-[#E2E9DA] bg-[#FAFDF7] p-5"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-serif text-xl text-[#141A13]">
                  {lang === 'bn' ? div.bnName : div.name}
                </h4>
                <span className="font-mono text-xs font-semibold text-[#B85324]">
                  +{div.metrics.tempAnomalyC}°C
                </span>
              </div>
              <div className="text-xs text-[#616B5D] space-y-1">
                <div>
                  {lang === 'bn' ? 'বৃষ্টিপাত:' : 'Rainfall:'}{' '}
                  <span className="font-mono text-[#141A13]">{div.metrics.annualRainfallMm} mm</span>
                </div>
                <div>
                  {lang === 'bn' ? 'তাপদাহ:' : 'Heatwaves:'}{' '}
                  <span className="font-mono text-[#141A13]">{div.metrics.heatwaveDays} days</span>
                </div>
                <div>
                  {lang === 'bn' ? 'ঝুঁকি:' : 'Primary Risk:'}{' '}
                  <span className="font-medium text-[#485C11]">{div.primaryRisk}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

