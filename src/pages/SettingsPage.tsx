import React, { useState } from 'react';
import {
  Settings,
  Database,
  Key,
  Globe,
  Camera,
  Save,
  Check,
} from 'lucide-react';
import { Shell } from '../components/layout/Shell';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

export const SettingsPage: React.FC = () => {
  const { push } = useToast();
  const [saved, setSaved] = useState(false);

  // Form Configuration State
  const [s3Endpoint, setS3Endpoint] = useState(
    import.meta.env.VITE_S3_ENDPOINT || 'https://s3.ap-south-1.amazonaws.com'
  );
  const [s3BucketName, setS3BucketName] = useState('efif-evidence-vault');
  const [awsAccessKey, setAwsAccessKey] = useState('AKIAIOSFODNN7EXAMPLE');
  const [awsSecretKey, setAwsSecretKey] = useState('••••••••••••••••••••••••••••••••');

  const [openAiKey, setOpenAiKey] = useState('sk-proj-••••••••••••••••••••••••••••••••');
  const [geminiKey, setGeminiKey] = useState('AIzaSy••••••••••••••••••••••••••••');

  const [osintEndpoint, setOsintEndpoint] = useState('https://opensky-network.org/api/states/all');
  const [aisStreamEndpoint, setAisStreamEndpoint] = useState('wss://stream.aisstream.io/v0/stream');

  const [cctvStream1, setCctvStream1] = useState('https://cctv.traffic.gov.in/hls/node_401.m3u8');
  const [cctvStream2, setCctvStream2] = useState('https://cctv.traffic.gov.in/hls/node_402.m3u8');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    push('System settings and API endpoint credentials saved successfully.');
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <Shell>
      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <Settings className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-semibold text-white sm:text-[26px]">
                System Settings & API Configuration
              </h1>
              <p className="text-[12.5px] text-slate-400">
                Configure object storage credentials, OpenAI API keys, OSINT scanner endpoints, and CCTV streams
              </p>
            </div>
          </div>
          <Button type="submit" variant="emerald" size="sm">
            {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            <span>{saved ? 'Settings Saved' : 'Save Configurations'}</span>
          </Button>
        </div>

        {/* SECTION 1: S3 BUCKET & STORAGE CREDENTIALS */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-emerald-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                1. S3 Object Storage & Bucket Credentials
              </h2>
            </div>
            <Badge tone="emerald">Vault Storage Connected</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">S3 Endpoint URL</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="text"
                  value={s3Endpoint}
                  onChange={(e) => setS3Endpoint(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">S3 Target Bucket Name</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="text"
                  value={s3BucketName}
                  onChange={(e) => setS3BucketName(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">AWS Access Key ID</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="text"
                  value={awsAccessKey}
                  onChange={(e) => setAwsAccessKey(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">AWS Secret Access Key</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="password"
                  value={awsSecretKey}
                  onChange={(e) => setAwsSecretKey(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* SECTION 2: OPENAI & LLM API KEYS */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-cyan-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                2. OpenAI & Gemini Intelligence API Keys
              </h2>
            </div>
            <Badge tone="cyan">Legal Narrative Synthesis Active</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">OpenAI API Key (GPT-4o / GPT-4o-mini)</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="password"
                  value={openAiKey}
                  onChange={(e) => setOpenAiKey(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Google Gemini API Key (Fallback Engine)</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* SECTION 3: OSINT SCANNER ENDPOINTS */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-cyan-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                3. OSINT Air & Maritime Radar Endpoints
              </h2>
            </div>
            <Badge tone="cyan">OpenSky & AIS Active</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">OpenSky Flight ADS-B Endpoint</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="text"
                  value={osintEndpoint}
                  onChange={(e) => setOsintEndpoint(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">AIS Vessel Tracking Stream</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="text"
                  value={aisStreamEndpoint}
                  onChange={(e) => setAisStreamEndpoint(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* SECTION 4: CCTV STREAM LINKS */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-sky-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                4. Environmental CCTV Camera Stream Nodes
              </h2>
            </div>
            <Badge tone="sky">Live Feeds Configured</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">CCTV Node #1 HLS Stream URL</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="text"
                  value={cctvStream1}
                  onChange={(e) => setCctvStream1(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">CCTV Node #2 HLS Stream URL</label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type="text"
                  value={cctvStream2}
                  onChange={(e) => setCctvStream2(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 font-mono outline-none"
                />
              </div>
            </div>
          </div>
        </GlassCard>
      </form>
    </Shell>
  );
};

export default SettingsPage;
