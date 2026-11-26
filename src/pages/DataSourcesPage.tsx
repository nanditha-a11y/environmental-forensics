import React, { useState, useEffect, useMemo } from 'react';
import {
  Globe,
  Search,
  ExternalLink,
  Terminal,
  Database,
  RefreshCw,
  Server,
  Filter,
  Maximize2,
  MapPin,
  FileText,
  Layers,
  Compass,
  Check,
  Radio,
  AlertCircle,
  Play,
} from 'lucide-react';
import { Shell } from '../components/layout/Shell';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { apiFetch } from '../utils/api';
import { OSINTIframeModal } from '../components/ui/OSINTIframeModal';

interface OsintTool {
  id: number;
  name: string;
  category: string;
  description: string;
  url: string;
  icon_name: string;
}

const OSIRIS_LAYERS = [
  { id: 'maritime', label: 'Maritime AIS', desc: 'Vessel tracking' },
  { id: 'sdk_sea', label: 'Sea Telemetry', desc: 'Oceanographic streams' },
  { id: 'sdk_naval', label: 'Naval Traffic', desc: 'Defense & patrol vessels' },
  { id: 'sdk_air', label: 'ADS-B Air Radar', desc: 'Aircraft flight tracks' },
  { id: 'cctv', label: 'CCTV Feeds', desc: 'Traffic & surveillance nodes' },
  { id: 'cctv_previews', label: 'CCTV Previews', desc: 'Live camera snap streams' },
  { id: 'live_news', label: 'Live Intel News', desc: 'Geolocated news events' },
  { id: 'earthquakes', label: 'Seismic Hazards', desc: 'Real-time seismic data' },
  { id: 'global_incidents', label: 'Global Incidents', desc: 'Environmental & threat alerts' },
  { id: 'cables', label: 'Subsea Cables', desc: 'Telecom & power infrastructure' },
  { id: 'day_night', label: 'Solar Terminator', desc: 'Day/night day-light boundary' },
  { id: 'wind_controls', label: 'Wind Dynamics', desc: 'Global wind vector animation' },
  { id: 'rain_controls', label: 'Precipitation', desc: 'Live rainfall & storm radar' },
];

export const DataSourcesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'directory' | 'cybdetective' | 'globe' | 'recon'>('globe');
  const [tools, setTools] = useState<OsintTool[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(false);

  // OSINT iFrame Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalUrl, setModalUrl] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const [modalCategory, setModalCategory] = useState('');

  // Default OSIRIS Globe Layers matching requested URL parameters
  const [selectedLayers, setSelectedLayers] = useState<string[]>([
    'maritime',
    'cctv',
    'cctv_previews',
    'live_news',
    'earthquakes',
    'global_incidents',
    'day_night',
    'cables',
    'sdk_sea',
    'sdk_air',
    'sdk_naval',
    'wind_controls',
    'rain_controls',
  ]);

  // Recon State
  const [reconType, setReconType] = useState<'dns' | 'ssl' | 'whois' | 'ip'>('dns');
  const [reconInput, setReconInput] = useState('');
  const [reconResults, setReconResults] = useState<any>(null);
  const [reconLoading, setReconLoading] = useState(false);

  useEffect(() => {
    fetchTools();
  }, []);

  const fetchTools = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/osint/tools');
      if (Array.isArray(data)) {
        setTools(data);
      }
    } catch (err) {
      console.error('Failed to load OSINT Directory tools', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (url: string, title: string, category: string = 'OSINT Intelligence') => {
    setModalUrl(url);
    setModalTitle(title);
    setModalCategory(category);
    setModalOpen(true);
  };

  const handleReconSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reconInput.trim()) return;
    setReconLoading(true);
    setReconResults(null);
    try {
      const payload = reconType === 'ip' ? { ip: reconInput } : { domain: reconInput };
      const res = await apiFetch(`/osint/recon/${reconType}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setReconResults(res);
    } catch (err: any) {
      setReconResults({ error: err.message || 'Recon request failed' });
    } finally {
      setReconLoading(false);
    }
  };

  const toggleLayer = (id: string) => {
    setSelectedLayers((prev) =>
      prev.includes(id) ? prev.filter((l) => l !== id) : [...prev, id]
    );
  };

  // Exact target URL string construction matching requested parameters
  const osirisGlobeUrl = useMemo(() => {
    const layers = selectedLayers.join(',');
    return `https://osirisai.live/?layers=${layers}`;
  }, [selectedLayers]);

  const categories = ['All', ...Array.from(new Set(tools.map((t) => t.category)))];
  const filteredTools = tools.filter((tool) => {
    const matchesSearch =
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-semibold text-white sm:text-[26px]">
                OSINT Directory & OSIRIS Command Workspace
              </h1>
              <p className="text-[12.5px] text-slate-400">
                Global geographic intelligence, cadastral registries, live spatial radars, and target reconnaissance
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://share.google/jI6vMZgalq8g3HeJg"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-300 transition-all hover:border-purple-400/60 hover:bg-purple-500/20"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Master OSINT Index</span>
            </a>

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-night-900/60 p-1 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setActiveTab('globe')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'globe'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-950/50'
                    : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-emerald-300" />
                OSIRIS Live Globe
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('cybdetective')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'cybdetective'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-950/50'
                    : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                CybDetective GIS
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'directory'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-950/50'
                    : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                Directory Catalog
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('recon')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'recon'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-950/50'
                    : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                OSIRIS Recon
              </button>
            </div>
          </div>
        </div>

        {/* TAB 1: OSIRIS LIVE COMMAND GLOBE */}
        {activeTab === 'globe' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Layer Controls Panel */}
            <GlassCard className="p-4 space-y-4 lg:col-span-1">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    OSIRIS Radar Layers
                  </h3>
                </div>
                <Badge tone="emerald">{selectedLayers.length} Active</Badge>
              </div>

              <div className="space-y-1.5 max-h-[48vh] overflow-y-auto pr-1">
                {OSIRIS_LAYERS.map((layer) => {
                  const isActive = selectedLayers.includes(layer.id);
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => toggleLayer(layer.id)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                        isActive
                          ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                          : 'border-white/5 bg-night-900/30 text-slate-400 hover:bg-white/5'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                          {layer.label}
                        </div>
                        <div className="text-[10px] text-slate-400">{layer.desc}</div>
                      </div>
                      <div
                        className={`flex h-4 w-4 items-center justify-center rounded border transition-colors shrink-0 ${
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

              {/* Launcher Card */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>OSIRIS WebGL Command View</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Click below to launch OSIRIS AI live stream in a dedicated window with all {selectedLayers.length} active layers configured:
                </p>
                <a
                  href={osirisGlobeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Launch OSIRIS Stream
                </a>
              </div>
            </GlassCard>

            {/* Live Command Canvas / Launcher Placeholder */}
            <GlassCard className="p-0 overflow-hidden border border-emerald-500/30 lg:col-span-3 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-white/10 bg-night-900/90 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Radio className="h-4 w-4 text-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                    OSIRIS LIVE COMMAND STREAM ({selectedLayers.length} LAYERS LOADED)
                  </span>
                </div>
                <a
                  href={osirisGlobeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
                >
                  <span>Launch Standalone</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="relative h-[72vh] w-full bg-night-950 flex flex-col items-center justify-center p-6 text-center space-y-4">
                <div className="h-16 w-16 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-300">
                  <Compass className="h-8 w-8 animate-spin-slow" />
                </div>

                <div className="max-w-md space-y-2">
                  <h3 className="text-lg font-bold text-white">OSIRIS 3D Command Globe Engine</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Due to browser <code className="text-emerald-400">X-Frame-Options</code> security policies enforced by osirisai.live, this 3D map streams in a dedicated window to provide unrestricted WebGL acceleration and layer interactivity.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={osirisGlobeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold rounded-xl text-xs transition-all hover:brightness-110 shadow-lg flex items-center gap-2"
                  >
                    <Play className="h-4 w-4 fill-slate-950" /> Launch OSIRIS Live Stream
                  </a>
                </div>

                <div className="pt-4 border-t border-white/10 w-full max-w-lg">
                  <p className="text-[11px] font-mono text-slate-500 truncate">
                    Target URL: {osirisGlobeUrl}
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* TAB 2: CYBDETECTIVE OSINT WORLD MAP */}
        {activeTab === 'cybdetective' && (
          <GlassCard className="p-0 overflow-hidden border border-cyan-500/30">
            <div className="flex items-center justify-between border-b border-white/10 bg-night-900/90 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  CybDetective Cadastral & Geographic Intelligence World Map
                </span>
              </div>
              <a
                href="https://cybdetective.com/osintmap/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                <span>Full Tab</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="relative h-[78vh] w-full bg-night-950">
              <iframe
                src="https://cybdetective.com/osintmap/"
                title="CybDetective OSINT World Map"
                className="h-full w-full border-0"
                allow="geolocation; camera; encrypted-media"
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
              />
            </div>
          </GlassCard>
        )}

        {/* TAB 3: DIRECTORY CATALOG */}
        {activeTab === 'directory' && (
          <div className="space-y-6">
            <GlassCard className="p-4">
              <div className="flex flex-col md:flex-row gap-3 justify-between items-center">
                <div className="glass-input flex min-w-[260px] w-full md:w-96 items-center gap-2.5 rounded-xl px-3.5 py-2">
                  <Search className="h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search tools or descriptions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-[13px] text-slate-100 outline-none placeholder:text-slate-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 sm:pb-0">
                  <Filter className="mr-1 h-3.5 w-3.5 text-slate-500" />
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                        selectedCategory === cat
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'border border-white/5 bg-night-900/30 text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </GlassCard>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTools.map((tool) => (
                <GlassCard
                  key={tool.id}
                  className="p-5 flex flex-col justify-between hover:border-emerald-500/40 transition group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Badge tone="emerald">{tool.category}</Badge>
                      <button
                        type="button"
                        onClick={() => handleOpenModal(tool.url, tool.name, tool.category)}
                        title="Embedded View"
                        className="text-slate-500 hover:text-emerald-400 transition-colors p-1"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition">
                      {tool.name}
                    </h3>
                    <p className="text-slate-400 text-xs mt-2 line-clamp-3 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(tool.url, tool.name, tool.category)}
                      className="py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Maximize2 className="h-3 w-3" />
                      In-App Modal
                    </button>
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="h-3 w-3" />
                      External Tab
                    </a>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: OSIRIS RECON TOOLKIT */}
        {activeTab === 'recon' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard className="p-5 space-y-4">
              <h2 className="text-base font-bold text-emerald-400 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-400" /> OSIRIS Active Recon
              </h2>
              <p className="text-slate-400 text-xs leading-relaxed">
                Perform server, network, and registry lookups for forensic target analysis.
              </p>

              <form onSubmit={handleReconSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Reconnaissance Target Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'dns', label: 'DNS Lookup' },
                      { id: 'ssl', label: 'SSL Inspector' },
                      { id: 'whois', label: 'RDAP / WHOIS' },
                      { id: 'ip', label: 'IP Intelligence' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setReconType(t.id as any)}
                        className={`p-2 rounded-lg text-xs font-medium border text-center transition-all ${
                          reconType === t.id
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                            : 'bg-night-900/40 text-slate-400 border-white/5 hover:bg-white/5'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {reconType === 'ip' ? 'IP Address' : 'Domain Name'}
                  </label>
                  <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                    <input
                      type="text"
                      placeholder={reconType === 'ip' ? 'e.g., 8.8.8.8' : 'e.g., epa.gov'}
                      value={reconInput}
                      onChange={(e) => setReconInput(e.target.value)}
                      className="w-full bg-transparent text-xs text-slate-100 outline-none placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={reconLoading}
                  variant="emerald"
                  className="w-full justify-center"
                >
                  {reconLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  Execute Reconnaissance
                </Button>
              </form>
            </GlassCard>

            <GlassCard className="lg:col-span-2 p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-300 mb-3 flex items-center gap-2 font-mono">
                  <Server className="w-4 h-4 text-emerald-400" />
                  Terminal Console Output
                </h3>

                {reconResults ? (
                  <pre className="bg-night-950/80 border border-white/10 p-4 rounded-xl text-xs font-mono text-emerald-300 overflow-x-auto max-h-[450px]">
                    {JSON.stringify(reconResults, null, 2)}
                  </pre>
                ) : (
                  <div className="bg-night-950/50 border border-white/10 rounded-xl h-[350px] flex items-center justify-center text-slate-500 text-xs font-mono">
                    Enter a target and click execute to view live output.
                  </div>
                )}
              </div>
            </GlassCard>
          </div>
        )}
      </div>

      {/* Embedded OSINT Modal */}
      <OSINTIframeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        url={modalUrl}
        title={modalTitle}
        category={modalCategory}
      />
    </Shell>
  );
};

export default DataSourcesPage;