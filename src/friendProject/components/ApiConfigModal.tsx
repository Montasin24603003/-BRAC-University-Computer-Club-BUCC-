import React, { useState } from 'react';
import { X, CheckCircle2, RefreshCw, Globe } from 'lucide-react';
import { CLIMATE_API_CONFIG } from '../config/apiConfig';

interface ApiConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  customUrl: string;
  onSaveCustomUrl: (url: string) => void;
  activeSource: 'live-api' | 'baseline-model' | 'custom-api';
  year: number;
}

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({
  isOpen,
  onClose,
  customUrl,
  onSaveCustomUrl,
  activeSource,
  year,
}) => {
  const [draftUrl, setDraftUrl] = useState(customUrl);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCustomUrl(draftUrl.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141A13]/25 backdrop-blur-sm">
      <div className="liquid-glass-card w-full max-w-xl rounded-3xl p-6 sm:p-8 relative text-[#141A13]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-black/5 transition cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#485C11] mb-2">
          <Globe className="w-3.5 h-3.5" />
          Climate Data API Configuration
        </div>
        <h3 className="font-serif text-3xl text-[#141A13] mb-2">
          Live API & Custom Endpoint
        </h3>
        <p className="text-sm text-[#616B5D] leading-relaxed mb-5">
          Currently displaying year <span className="font-mono font-medium text-[#141A13]">{year}</span> via{' '}
          <span className="inline-flex items-center gap-1 font-medium text-[#485C11]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {activeSource === 'custom-api'
              ? 'Custom Backend API'
              : activeSource === 'live-api'
              ? 'Open-Meteo Live Archive API'
              : 'Baseline Climate Model (Syncing)'}
          </span>
          .
        </p>

        <div className="rounded-2xl bg-white/70 border border-[#E6EAE2] p-4 mb-5 text-xs font-mono text-[#3A4336] space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider text-[#616B5D]">
            Default Public Endpoint
          </div>
          <div className="break-all text-[#485C11]">
            {CLIMATE_API_CONFIG.OPEN_METEO_ARCHIVE_URL}
          </div>
          <div className="text-[11px] text-[#616B5D] pt-1">
            Expected custom JSON fields: avgTempC, tempAnomalyC, annualRainfallMm, seaLevelRiseMm, heatwaveDays, droughtRiskIndex, floodRiskIndex
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#141A13] mb-1.5">
              Your Custom Backend API URL (optional)
            </label>
            <input
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="https://your-api.example.com/v1/climate"
              className="w-full rounded-xl bg-white/85 border border-[#D4DCD0] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#485C11]/30"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            {draftUrl && (
              <button
                type="button"
                onClick={() => {
                  setDraftUrl('');
                  onSaveCustomUrl('');
                  onClose();
                }}
                className="px-4 py-2 rounded-full text-xs font-medium text-[#616B5D] hover:text-[#141A13] cursor-pointer"
              >
                Reset to Open-Meteo
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#485C11] hover:bg-[#37470C] text-white text-xs font-medium px-5 py-2.5 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Save & Sync API
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

