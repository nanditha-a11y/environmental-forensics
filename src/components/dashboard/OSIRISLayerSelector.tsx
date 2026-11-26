import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers,
  Ship,
  Plane,
  Camera,
  Radio,
  Activity,
  Cable,
  Sun,
  X,
  Check,
  ChevronDown,
  Sliders,
  ShieldAlert,
} from 'lucide-react';

export interface OSIRISLayerState {
  maritime: boolean;
  sdk_air: boolean;
  sdk_naval?: boolean;
  cctv: boolean;
  live_news: boolean;
  earthquakes: boolean;
  cables: boolean;
  day_night?: boolean;
}

interface OSIRISLayerSelectorProps {
  layers?: OSIRISLayerState;
  activeLayers?: OSIRISLayerState;
  onToggleLayer: (layerKey: keyof OSIRISLayerState) => void;
  className?: string;
}

const LAYER_CONFIG: Array<{
  key: keyof OSIRISLayerState;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
  badgeTone: string;
}> = [
  {
    key: 'maritime',
    label: 'Maritime & Naval AIS',
    description: 'Live AIS vessel positioning & naval routes',
    icon: Ship,
    color: 'text-cyan-400',
    badgeTone: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
  },
  {
    key: 'sdk_air',
    label: 'OpenSky ADS-B Air',
    description: 'Real-time flight vector telemetry & altitude',
    icon: Plane,
    color: 'text-purple-400',
    badgeTone: 'bg-purple-500/10 text-purple-300 border-purple-500/30',
  },
  {
    key: 'sdk_naval',
    label: 'Naval Surface Units',
    description: 'Tactical defense & maritime patrol units',
    icon: ShieldAlert,
    color: 'text-blue-400',
    badgeTone: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
  },
  {
    key: 'cctv',
    label: 'CCTV Camera Feeds',
    description: 'Traffic & environmental CCTV stream nodes',
    icon: Camera,
    color: 'text-sky-400',
    badgeTone: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
  },
  {
    key: 'earthquakes',
    label: 'Seismic & Earthquakes',
    description: 'Global USGS earthquake epicenters & magnitude',
    icon: Activity,
    color: 'text-rose-400',
    badgeTone: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  },
  {
    key: 'live_news',
    label: 'Live Incident News',
    description: 'Geo-located breaking hazard broadcasts',
    icon: Radio,
    color: 'text-amber-400',
    badgeTone: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  },
  {
    key: 'cables',
    label: 'Submarine Infrastructure',
    description: 'Telecommunication & energy cable lines',
    icon: Cable,
    color: 'text-emerald-400',
    badgeTone: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  },
  {
    key: 'day_night',
    label: 'Solar Day/Night Line',
    description: 'Real-time solar terminator overlay',
    icon: Sun,
    color: 'text-yellow-400',
    badgeTone: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30',
  },
];

export const OSIRISLayerSelector: React.FC<OSIRISLayerSelectorProps> = ({
  layers,
  activeLayers,
  onToggleLayer,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const currentLayers = activeLayers || layers || {
    maritime: true,
    sdk_air: true,
    sdk_naval: false,
    cctv: true,
    live_news: true,
    earthquakes: true,
    cables: true,
    day_night: false,
  };

  const activeCount = Object.values(currentLayers).filter(Boolean).length;

  return (
    <div className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="glass flex items-center gap-2 rounded-xl border border-white/10 bg-night-900/80 px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition-all hover:border-emerald-400/40 hover:text-white"
      >
        <Layers className="h-4 w-4 text-emerald-400" />
        <span>OSIRIS Layers</span>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-300 border border-emerald-400/30">
          {activeCount}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Floating Selector Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="glass-strong absolute left-0 top-12 z-[1100] w-72 rounded-2xl border border-white/10 bg-night-950/95 p-3.5 shadow-[0_15px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl"
          >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-emerald-400" />
                <span className="font-display text-xs font-bold uppercase tracking-wider text-white">
                  Spatial Overlays
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Layer List */}
            <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
              {LAYER_CONFIG.map((layer) => {
                const isActive = Boolean(currentLayers[layer.key]);
                const IconComponent = layer.icon;

                return (
                  <button
                    key={layer.key}
                    type="button"
                    onClick={() => onToggleLayer(layer.key)}
                    className={`flex w-full items-center justify-between rounded-xl p-2.5 text-left transition-all ${
                      isActive
                        ? 'border border-white/10 bg-white/5 shadow-inner'
                        : 'border border-transparent hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-lg border bg-night-900 shrink-0 ${layer.badgeTone}`}
                      >
                        <IconComponent className={`h-3.5 w-3.5 ${layer.color}`} />
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-medium truncate ${
                            isActive ? 'text-white' : 'text-slate-300'
                          }`}
                        >
                          {layer.label}
                        </p>
                        <p className="text-[10.5px] text-slate-400 truncate leading-tight">
                          {layer.description}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`ml-2 flex h-4 w-4 items-center justify-center rounded border transition-colors shrink-0 ${
                        isActive
                          ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                          : 'border-slate-600 bg-night-900'
                      }`}
                    >
                      {isActive && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OSIRISLayerSelector;