import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Maximize2,
  Minimize2,
  X,
  ExternalLink,
  RefreshCw,
  Loader2,
  Globe,
} from 'lucide-react';

export interface OSINTIframeModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  title: string;
  category?: string;
}

export const OSINTIframeModal: React.FC<OSINTIframeModalProps> = ({
  open,
  onClose,
  url,
  title,
  category = 'OSINT Intelligence Platform',
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);

  if (!open) return null;

  const handleRefresh = () => {
    setLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1200] flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className={`glass-strong relative flex flex-col overflow-hidden rounded-2xl border border-emerald-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-300 ${
            isFullscreen
              ? 'h-full w-full max-w-none rounded-none'
              : 'h-[85vh] w-full max-w-6xl'
          }`}
        >
          {/* Header Toolbar */}
          <div className="flex items-center justify-between border-b border-white/10 bg-night-950/90 px-4 py-3 backdrop-blur-xl">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/10 text-emerald-300 shrink-0">
                <Globe className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-display truncate text-sm font-semibold text-white">
                    {title}
                  </h3>
                  {category && (
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-400/30 uppercase tracking-wider shrink-0">
                      {category}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-slate-400 font-mono">
                  {url}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                title="Reload Frame"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? 'animate-spin text-emerald-400' : ''}`}
                />
              </button>

              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in external browser tab"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={() => setIsFullscreen((prev) => !prev)}
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                title="Close OSINT Viewer"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/20 hover:text-rose-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Embedded iFrame Canvas */}
          <div className="relative flex-1 bg-night-950">
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-night-950/90 backdrop-blur-sm z-10">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                <p className="text-xs font-mono text-slate-300">
                  Loading OSINT Target Stream...
                </p>
                <p className="text-[11px] text-slate-500">
                  Preserving framework state & session
                </p>
              </div>
            )}

            <iframe
              key={iframeKey}
              src={url}
              title={title}
              className="h-full w-full border-0"
              onLoad={() => setLoading(false)}
              allow="geolocation; microphone; camera; encrypted-media; autoplay"
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default OSINTIframeModal;