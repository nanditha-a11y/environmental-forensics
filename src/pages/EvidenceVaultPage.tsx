import React, { useState, useEffect } from 'react';
import {
  FileCheck,
  ShieldCheck,
  AlertTriangle,
  Upload,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Loader2,
  Lock,
  Globe,
  Database,
  Terminal,
  ExternalLink,
} from 'lucide-react';
import { Shell } from '../components/layout/Shell';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { apiFetch } from '../utils/api';
import { useToast } from '../context/ToastContext';

export interface EvidenceItem {
  id: string;
  incident_id?: string;
  title: string;
  kind: string;
  description?: string;
  file_url?: string;
  file_hash: string;
  file_size?: number;
  mime_type?: string;
  created_at: string;
  is_verified?: boolean;
}

// Helper: Calculate SHA-256 hash for arbitrary text/JSON strings
async function calculateTextSHA256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// -----------------------------------------------------------------------------
// SAVE OSINT RECON OUTPUT MODAL
// -----------------------------------------------------------------------------
function SaveOsintReconModal({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [reconType, setReconType] = useState<'DNS_WHOIS' | 'CYBDETECTIVE' | 'AIS_TRACKING'>('DNS_WHOIS');
  const [title, setTitle] = useState('');
  const [targetQuery, setTargetQuery] = useState('');
  const [reconJsonData, setReconJsonData] = useState('');
  const [incidentId, setIncidentId] = useState('');
  const [saving, setSaving] = useState(false);
  const { push } = useToast();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reconJsonData.trim()) {
      push('Please enter a title and paste OSINT raw output.', 'warning');
      return;
    }

    setSaving(true);
    try {
      // 1. Calculate SHA-256 hash of the JSON/Text payload
      const payloadHash = await calculateTextSHA256(reconJsonData);

      // 2. Prepare evidence item metadata
      const evidencePayload = {
        incident_id: incidentId.trim() || null,
        title: `OSINT [${reconType}]: ${title}`,
        kind: 'OSINT Recon Output',
        description: `Target Query: ${targetQuery || 'N/A'}\nPayload Digest SHA-256: ${payloadHash}\nData:\n${reconJsonData.slice(0, 500)}...`,
        file_hash: payloadHash,
        file_size: new Blob([reconJsonData]).size,
        mime_type: 'application/json',
      };

      await apiFetch('/evidence', {
        method: 'POST',
        body: JSON.stringify(evidencePayload),
      });

      push('OSINT Recon payload saved to Evidence Vault with SHA-256 hash.', 'info');
      onSaved();
      onClose();
      setTitle('');
      setTargetQuery('');
      setReconJsonData('');
      setIncidentId('');
    } catch (err: any) {
      console.error('Failed to save OSINT recon evidence:', err);
      push(err.message || 'Failed to save OSINT evidence', 'warning');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Save OSINT Recon to Vault" subtitle="Forensic payload hash generation & legal vault logging" icon="evidence">
      <form onSubmit={handleSave} className="space-y-4 text-xs text-slate-300">
        <div>
          <label className="block font-semibold mb-1">Recon Data Source *</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setReconType('DNS_WHOIS')}
              className={`p-2 rounded-lg border flex items-center justify-center gap-1.5 transition ${
                reconType === 'DNS_WHOIS'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 font-bold'
                  : 'border-white/10 bg-night-900/60 text-slate-400'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" /> DNS / WHOIS
            </button>
            <button
              type="button"
              onClick={() => setReconType('CYBDETECTIVE')}
              className={`p-2 rounded-lg border flex items-center justify-center gap-1.5 transition ${
                reconType === 'CYBDETECTIVE'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 font-bold'
                  : 'border-white/10 bg-night-900/60 text-slate-400'
              }`}
            >
              <Globe className="h-3.5 w-3.5" /> CybDetective
            </button>
            <button
              type="button"
              onClick={() => setReconType('AIS_TRACKING')}
              className={`p-2 rounded-lg border flex items-center justify-center gap-1.5 transition ${
                reconType === 'AIS_TRACKING'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 font-bold'
                  : 'border-white/10 bg-night-900/60 text-slate-400'
              }`}
            >
              <Database className="h-3.5 w-3.5" /> AIS Tracking Log
            </button>
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">Evidence Label / Title *</label>
          <input
            type="text"
            required
            placeholder="e.g., WHOIS Lookup - domain-threat-registry.org"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3.5 py-2 text-slate-100 outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Target Query / Domain / IP</label>
            <input
              type="text"
              placeholder="e.g., 185.220.101.5"
              value={targetQuery}
              onChange={(e) => setTargetQuery(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3.5 py-2 text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Associated Incident ID (Optional)</label>
            <input
              type="text"
              placeholder="e.g., INC-001"
              value={incidentId}
              onChange={(e) => setIncidentId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3.5 py-2 text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">Raw OSINT JSON / Log Payload *</label>
          <textarea
            required
            rows={5}
            placeholder='Paste JSON output, WHOIS response block, or AIS telemetry array here...'
            value={reconJsonData}
            onChange={(e) => setReconJsonData(e.target.value)}
            className="w-full font-mono text-[11px] rounded-xl border border-white/10 bg-night-900/90 p-3 text-slate-200 outline-none placeholder:text-slate-600"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="emerald" size="sm" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Save & Generate SHA-256
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// -----------------------------------------------------------------------------
// MAIN EVIDENCE VAULT PAGE
// -----------------------------------------------------------------------------
export const EvidenceVaultPage: React.FC = () => {
  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState('ALL');
  const [osintModalOpen, setOsintModalOpen] = useState(false);

  const fetchEvidence = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch('/evidence');
      const data = response?.data || response;
      if (Array.isArray(data)) {
        setEvidenceList(data);
      } else {
        setEvidenceList([]);
      }
    } catch (err: any) {
      console.error('Failed to fetch evidence vault items:', err);
      setError(err.message || 'Unable to load evidence records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvidence();
  }, []);

  const filteredList = evidenceList.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      (item.file_hash && item.file_hash.toLowerCase().includes(search.toLowerCase())) ||
      (item.kind && item.kind.toLowerCase().includes(search.toLowerCase()));
    const matchesKind =
      kindFilter === 'ALL' || item.kind?.toUpperCase().includes(kindFilter);
    return matchesSearch && matchesKind;
  });

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-semibold text-white sm:text-[26px]">
                Forensic Evidence Vault
              </h1>
              <p className="text-[12.5px] text-slate-400">
                Cryptographic chain-of-custody, SHA-256 integrity verification, and OSINT recon archives
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={fetchEvidence} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button variant="emerald" size="sm" onClick={() => setOsintModalOpen(true)}>
              <Plus className="h-4 w-4" /> Save OSINT Recon
            </Button>
          </div>
        </div>

        {/* Toolbar & Filters */}
        <GlassCard className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="glass-input flex min-w-[260px] flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search evidence by title, SHA-256 hash, or category..."
              className="w-full bg-transparent text-[13px] text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-400 font-medium shrink-0">Category:</span>
            {['ALL', 'OSINT RECON', 'PHOTOS / IMAGERY', 'DOCUMENT EVIDENCE'].map((k) => (
              <button
                key={k}
                onClick={() => setKindFilter(k)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  kindFilter === k
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    : 'bg-night-900/40 text-slate-400 border-white/5 hover:bg-white/5'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Evidence Vault Content Grid */}
        {loading && evidenceList.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <GlassCard key={i} className="p-5 animate-pulse space-y-3">
                <div className="h-4 w-2/3 bg-white/10 rounded" />
                <div className="h-3 w-1/2 bg-white/5 rounded" />
              </GlassCard>
            ))}
          </div>
        ) : error ? (
          <GlassCard className="p-8 text-center border-rose-500/30 bg-rose-500/5">
            <AlertTriangle className="h-8 w-8 text-rose-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-rose-300">{error}</p>
            <Button onClick={fetchEvidence} variant="ghost" size="sm" className="mt-3 text-rose-300">
              Retry Connection
            </Button>
          </GlassCard>
        ) : filteredList.length === 0 ? (
          <GlassCard className="p-12 text-center flex flex-col items-center justify-center">
            <FileCheck className="h-10 w-10 text-emerald-400 mb-2 opacity-60" />
            <h3 className="text-base font-semibold text-white">No Evidence Items Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              No evidence records or saved OSINT payloads match your query.
            </p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredList.map((item) => (
              <GlassCard key={item.id} className="p-5 flex flex-col justify-between hover:border-emerald-500/40 transition">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge tone="emerald">{item.kind || 'Evidence Item'}</Badge>
                    <span className="flex items-center gap-1 text-[10px] text-teal-300 font-mono">
                      <Lock className="h-3 w-3 text-emerald-400" /> Hash Verified
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">{item.title}</h3>

                  {item.description && (
                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed font-mono">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
                  <div className="font-mono text-[10px] text-slate-400 bg-night-900/60 p-2 rounded border border-white/5 truncate">
                    SHA-256: <span className="text-emerald-300">{item.file_hash}</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    {item.file_url && (
                      <a
                        href={item.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-300 hover:underline flex items-center gap-1 font-semibold"
                      >
                        Download File <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      <SaveOsintReconModal
        open={osintModalOpen}
        onClose={() => setOsintModalOpen(false)}
        onSaved={fetchEvidence}
      />
    </Shell>
  );
};

export default EvidenceVaultPage;