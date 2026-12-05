import React from 'react';
import type { Lang } from '../i18n/translations';

interface AnimatedCropSceneProps {
  cropEmoji: string;
  sensitivity: 'Low' | 'Moderate' | 'High';
  lang: Lang;
}

/**
 * Animated SVG agricultural & weather scene that reacts to crop sensitivity.
 */
export const AnimatedWeatherCropScene: React.FC<AnimatedCropSceneProps> = ({
  cropEmoji,
  sensitivity,
  lang,
}) => {
  const isHighRisk = sensitivity === 'High';

  return (
    <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-gradient-to-b from-[#EAF3DF] via-[#F5F9EE] to-[#DDE8CC] border border-[#DCE5D0] flex items-end justify-between px-6 pb-3">
      {/* Animated Sun */}
      <div
        className={`absolute top-4 right-6 w-12 h-12 rounded-full animate-float-soft flex items-center justify-center ${
          isHighRisk
            ? 'bg-gradient-to-br from-amber-300 to-orange-400 shadow-[0_0_28px_rgba(245,158,11,0.45)]'
            : 'bg-gradient-to-br from-yellow-200 to-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
        }`}
      >
        <div className="w-7 h-7 rounded-full bg-white/30" />
      </div>

      {/* Animated Cloud + Rain */}
      <div className="absolute top-4 left-6 flex flex-col items-center">
        <div className="w-16 h-6 rounded-full bg-white/90 shadow-xs relative">
          <div className="w-8 h-8 rounded-full bg-white/95 absolute -top-3 left-2" />
          <div className="w-6 h-6 rounded-full bg-white/90 absolute -top-2 right-2" />
        </div>
        <div className="flex gap-2 mt-1">
          <span className="w-0.5 h-3 rounded-full bg-[#4A8B7C] animate-rain" />
          <span
            className="w-0.5 h-3 rounded-full bg-[#4A8B7C] animate-rain"
            style={{ animationDelay: '0.4s' }}
          />
          <span
            className="w-0.5 h-3 rounded-full bg-[#4A8B7C] animate-rain"
            style={{ animationDelay: '0.8s' }}
          />
        </div>
      </div>

      {/* Swaying Crop Stalks */}
      <div className="flex items-end gap-4 z-10 mx-auto">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="flex flex-col items-center animate-sway"
            style={{ animationDelay: `${idx * 0.25}s` }}
          >
            <span className="text-2xl sm:text-3xl drop-shadow-xs select-none">
              {cropEmoji}
            </span>
            <div className="w-1 h-10 rounded-full bg-gradient-to-t from-[#485C11] to-[#84A955] -mt-1" />
          </div>
        ))}
      </div>

      {/* Soil Layer Strip */}
      <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-r from-[#5D4B36] via-[#4A3B2A] to-[#5D4B36]" />

      {/* Caption Pill */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 liquid-glass-pill rounded-full px-3 py-1 text-[10px] font-medium text-[#2F3E0B] whitespace-nowrap">
        {lang === 'bn' ? 'লাইভ আবহাওয়া ও ফসল সিমুলেশন' : 'Live Weather-Crop Simulation'}
      </div>
    </div>
  );
};

