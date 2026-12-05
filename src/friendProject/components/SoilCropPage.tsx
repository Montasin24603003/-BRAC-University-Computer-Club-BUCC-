import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  CloudRain,
  Droplets,
  Flame,
  MapPin,
  ShieldAlert,
  Sprout,
} from 'lucide-react';
import {
  CROP_GUIDELINES,
  DIVISION_SOIL_PROFILES,
  type CropId,
} from '../data/agricultureData';
import { TRANSLATIONS, type Lang } from '../i18n/translations';
import type { DivisionClimateSnapshot, DivisionId } from '../services/climateApi';
import { AnimatedWeatherCropScene } from './AnimatedScenes';

interface SoilCropPageProps {
  lang: Lang;
  divisions: DivisionClimateSnapshot[];
  selectedDivisionId: DivisionId;
  onSelectDivision: (id: DivisionId) => void;
  year: number;
}

export const SoilCropPage: React.FC<SoilCropPageProps> = ({
  lang,
  divisions,
  selectedDivisionId,
  onSelectDivision,
  year,
}) => {
  const t = TRANSLATIONS[lang].soilPage;
  const soil = DIVISION_SOIL_PROFILES[selectedDivisionId];
  const [selectedCropId, setSelectedCropId] = useState<CropId>(soil.recommendedCrops[0]);

  useEffect(() => {
    if (!soil.recommendedCrops.includes(selectedCropId)) {
      setSelectedCropId(soil.recommendedCrops[0]);
    }
  }, [selectedDivisionId, soil, selectedCropId]);

  const activeCrop = CROP_GUIDELINES[selectedCropId];
  const divClimate = divisions.find((d) => d.id === selectedDivisionId);

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="max-w-3xl mb-10">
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

      {/* Step 1: Select Native Area */}
      <div className="mb-10">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#485C11] mb-3">
          <MapPin className="w-4 h-4" />
          {t.selectArea}
        </div>
        <div className="flex flex-wrap gap-2">
          {divisions.map((div) => {
            const active = div.id === selectedDivisionId;
            return (
              <button
                key={div.id}
                type="button"
                onClick={() => onSelectDivision(div.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#485C11] text-white shadow-sm'
                    : 'bg-[#F3F6EE] text-[#3A4336] hover:bg-[#DFECC6]'
                }`}
              >
                {lang === 'bn' ? div.bnName : div.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Native Soil Contents + Realistic Animated Photo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 items-stretch">
        {/* Realistic Soil Photo with Ken Burns animation */}
        <div className="lg:col-span-5 relative rounded-[28px] overflow-hidden min-h-[280px] bg-[#EFF3EA] border border-[#E2E9DA]">
          <img
            src="/assets/soil-farmer.jpg"
            alt="Bangladeshi farmer inspecting field"
            className="w-full h-full object-cover animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141A13]/70 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 liquid-glass-card rounded-2xl p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#485C11]">
              {soil.areaName[lang]}
            </div>
            <div className="text-sm font-semibold text-[#141A13] mt-0.5">
              {soil.soilType[lang]}
            </div>
            <p className="text-xs text-[#3A4336] mt-1.5 leading-relaxed">
              {soil.localTip[lang]}
            </p>
          </div>
        </div>

        {/* Soil Content Metrics */}
        <div className="lg:col-span-7 rounded-[28px] bg-[#FAFDF7] border border-[#E2E9DA] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-3xl text-[#141A13]">{t.soilProfile}</h2>
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-[#DFECC6] text-[#2F3E0B]">
                pH {soil.ph}
              </span>
            </div>

            {/* NPK Animated Bars */}
            <div className="space-y-4 mb-6">
              {[
                { label: lang === 'bn' ? 'নাইট্রোজেন (N)' : 'Nitrogen (N)', val: soil.nitrogenPct, color: 'bg-[#485C11]' },
                { label: lang === 'bn' ? 'ফসফরাস (P)' : 'Phosphorus (P)', val: soil.phosphorusPct, color: 'bg-[#6F8F29]' },
                { label: lang === 'bn' ? 'পটাশিয়াম (K)' : 'Potassium (K)', val: soil.potassiumPct, color: 'bg-[#8D9A76]' },
              ].map((nutrient) => (
                <div key={nutrient.label}>
                  <div className="flex justify-between text-xs font-medium text-[#3A4336] mb-1.5">
                    <span>{nutrient.label}</span>
                    <span className="font-mono">{nutrient.val}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#E8EFE0] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${nutrient.color} transition-all duration-700`}
                      style={{ width: `${nutrient.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-[#E6EAE2]">
            <div className="rounded-2xl bg-white p-3.5 border border-[#E6EAE2]">
              <div className="text-[11px] text-[#616B5D]">{t.organicMatter}</div>
              <div className="font-mono text-base font-semibold text-[#141A13] mt-0.5">
                {soil.organicMatterPct}%
              </div>
            </div>
            <div className="rounded-2xl bg-white p-3.5 border border-[#E6EAE2]">
              <div className="text-[11px] text-[#616B5D]">{t.moisture}</div>
              <div className="text-xs sm:text-sm font-semibold text-[#141A13] mt-1">
                {soil.moistureRetention[lang]}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-3.5 border border-[#E6EAE2] col-span-2 sm:col-span-1">
              <div className="text-[11px] text-[#616B5D]">{t.salinity}</div>
              <div className="font-mono text-xs sm:text-sm font-semibold text-[#141A13] mt-1">
                {soil.salinityDsM}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Best-Suited Crops Selector */}
      <div className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="font-serif text-3xl text-[#141A13]">{t.recommendedCrops}</h2>
            <p className="text-xs text-[#616B5D] mt-1">{t.selectCropHint}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {soil.recommendedCrops.map((cropId) => {
            const crop = CROP_GUIDELINES[cropId];
            const active = cropId === selectedCropId;
            return (
              <button
                key={cropId}
                type="button"
                onClick={() => setSelectedCropId(cropId)}
                className={`text-left rounded-2xl p-4 border transition cursor-pointer ${
                  active
                    ? 'bg-[#485C11] text-white border-[#485C11] shadow-md'
                    : 'bg-white text-[#141A13] border-[#E2E9DA] hover:bg-[#F5F9EE]'
                }`}
              >
                <div className="text-2xl mb-2">{crop.emoji}</div>
                <div className="font-semibold text-sm sm:text-base">{crop.name[lang]}</div>
                <div
                  className={`text-[11px] mt-1 ${
                    active ? 'text-[#DFECC6]' : 'text-[#616B5D]'
                  }`}
                >
                  {crop.season[lang]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 4: Selected Crop Guideline + Shifting Weather Impact */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Cultivation Guideline */}
        <div className="lg:col-span-7 rounded-[28px] border border-[#E2E9DA] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#EAEFE5] mb-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{activeCrop.emoji}</span>
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-[#485C11]">
                  {t.guidelineTitle}
                </div>
                <h3 className="font-serif text-3xl text-[#141A13]">
                  {activeCrop.name[lang]}
                </h3>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DFECC6] text-[#2F3E0B] px-3 py-1 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                {activeCrop.plantingWindow[lang]}
              </span>
            </div>
          </div>

          {/* Season & Ideal Conditions */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 text-xs">
            <div className="rounded-xl bg-[#F7FAF4] p-3">
              <div className="text-[#616B5D]">{t.bestSeason}</div>
              <div className="font-semibold text-[#141A13] mt-0.5">{activeCrop.season[lang]}</div>
            </div>
            <div className="rounded-xl bg-[#F7FAF4] p-3">
              <div className="text-[#616B5D]">{t.plantingWindow}</div>
              <div className="font-semibold text-[#141A13] mt-0.5">{activeCrop.plantingWindow[lang]}</div>
            </div>
            <div className="rounded-xl bg-[#F7FAF4] p-3 col-span-2 sm:col-span-1">
              <div className="text-[#616B5D]">Ideal pH / Temp</div>
              <div className="font-mono font-semibold text-[#141A13] mt-0.5">
                {activeCrop.idealPh} · {activeCrop.idealTemp}
              </div>
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-4">
            {activeCrop.steps.map((step) => (
              <div
                key={step.title.en}
                className="rounded-2xl bg-[#FAFDF7] border border-[#E8EFE0] p-4"
              >
                <div className="flex items-center gap-2 font-semibold text-sm text-[#141A13] mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#485C11] shrink-0" />
                  {step.title[lang]}
                </div>
                <p className="text-xs sm:text-sm text-[#4F594B] leading-relaxed pl-6">
                  {step.detail[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Shifting Weather Impact + Animated Scene */}
        <div className="lg:col-span-5 rounded-[28px] border border-[#E2E9DA] bg-[#FAFDF7] p-6 sm:p-8 flex flex-col gap-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#B85324]">
                {t.climateRiskLevel}:{' '}
                {lang === 'bn' ? activeCrop.sensitivityBn : activeCrop.sensitivity}
              </span>
              {divClimate && (
                <span className="text-xs font-mono text-[#485C11]">
                  {year}: +{divClimate.metrics.tempAnomalyC}°C
                </span>
              )}
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#141A13]">
              {t.weatherImpactTitle}
            </h3>
          </div>

          {/* Animated Weather-Crop Visual */}
          <AnimatedWeatherCropScene
            cropEmoji={activeCrop.emoji}
            sensitivity={activeCrop.sensitivity}
            lang={lang}
          />

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="rounded-2xl bg-white p-4 border border-[#E6EAE2]">
              <div className="flex items-center gap-2 font-semibold text-[#B85324] mb-1">
                <Flame className="w-4 h-4" />
                {lang === 'bn' ? 'তাপমাত্রার প্রভাব' : 'Temperature Shift Effect'}
              </div>
              <p className="text-[#4F594B] leading-relaxed">
                {activeCrop.weatherImpact.heatEffect[lang]}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4 border border-[#E6EAE2]">
              <div className="flex items-center gap-2 font-semibold text-[#1B5E63] mb-1">
                <CloudRain className="w-4 h-4" />
                {lang === 'bn' ? 'বৃষ্টিপাত ও বন্যার প্রভাব' : 'Monsoon & Rainfall Effect'}
              </div>
              <p className="text-[#4F594B] leading-relaxed">
                {activeCrop.weatherImpact.rainEffect[lang]}
              </p>
            </div>

            <div className="rounded-2xl bg-[#DFECC6]/65 p-4 border border-[#C9DBA6]">
              <div className="flex items-center gap-2 font-semibold text-[#2F3E0B] mb-1">
                <Sprout className="w-4 h-4" />
                {lang === 'bn' ? 'কৃষকের জন্য করণীয়' : 'Recommended Adaptation'}
              </div>
              <p className="text-[#2F3E0B] leading-relaxed">
                {activeCrop.weatherImpact.adaptation[lang]}
              </p>
            </div>
          </div>

          {divClimate && (
            <div className="flex items-center justify-between text-[11px] text-[#616B5D] pt-2 border-t border-[#E6EAE2]">
              <span className="inline-flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-[#485C11]" />
                {lang === 'bn' ? 'বার্ষিক বৃষ্টি' : 'Annual Rain'}: {divClimate.metrics.annualRainfallMm} mm
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-[#B85324]" />
                {lang === 'bn' ? 'তাপদাহ' : 'Heatwaves'}: {divClimate.metrics.heatwaveDays}d
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

