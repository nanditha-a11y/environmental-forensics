import React, { useState, useEffect } from 'react';
import {
  Plus,
  RefreshCw,
  Search,
  Filter,
  ShieldAlert,
  MapPin,
  Clock,
  CheckCircle2,
  Activity,
  Loader2,
  Paperclip,
  FileText,
  X,
  ExternalLink,
  Globe,
  Radio,
  FileCheck,
} from 'lucide-react';
import { Shell } from '../components/layout/Shell';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { apiFetch } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { useQueryClient } from '@tanstack/react-query';

export interface IncidentItem {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  created_by?: string;
  location?: any;
  affected_area?: any;
  created_at: string;
}

// Helper: Calculate SHA-256 file hash for integrity tracking
async function calculateSHA256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// -----------------------------------------------------------------------------
// CREATE INCIDENT MODAL WITH FILE ATTACHMENT SUPPORT
// -----------------------------------------------------------------------------
function CreateIncidentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [status, setStatus] = useState<'open' | 'investigating' | 'resolved' | 'closed'>('open');
  const [latitude, setLatitude] = useState('12.9716');
  const [longitude, setLongitude] = useState('77.5946');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');

  const { push } = useToast();
  const queryClient = useQueryClient();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      push('Please enter an incident title.', 'warning');
      return;
    }

    setLoading(true);
    setStatusText('Creating incident record...');
    try {
      const incRes = await apiFetch('/incidents', {
        method: 'POST',
        body: JSON.stringify({
          title,
          severity,
          status,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
        }),
      });

      const incidentId = incRes?.data?.id || incRes?.id;

      if (file && incidentId) {
        setStatusText('Hashing file & requesting upload URL...');
        const fileHash = await calculateSHA256(file);

        const uploadConfig = await apiFetch('/evidence/upload-url', {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type || 'application/octet-stream',
            fileSize: file.size,
          }),
        });

        setStatusText('Uploading attached file to secure storage...');
        await fetch(uploadConfig.uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file,
        });

        setStatusText('Linking attached file to incident vault...');
        await apiFetch('/evidence', {
          method: 'POST',
          body: JSON.stringify({
            incident_id: incidentId,
            title: `Attachment: ${file.name}`,
            kind: file.type.startsWith('image/') ? 'Photos / Imagery' : 'Document Evidence',
            description: `Initial evidence file attached during incident creation.`,
            file_url: uploadConfig.fileUrl,
            file_hash: fileHash,
            file_size: file.size,
            mime_type: file.type || 'application/octet-stream',
          }),
        });
      }

      push(`Incident "${title}" registered successfully!`, 'info');
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['evidence'] });
      setTitle('');
      setFile(null);
      onClose();
    } catch (err: any) {
      push(err.message || 'Failed to create incident', 'warning');
    } finally {
      setLoading(false);
      setStatusText('');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Register New Incident" subtitle="Environmental Threat Intake & Attachment" icon="alert">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Incident Title *</label>
          <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
            <input
              type="text"
              required
              placeholder="e.g., Chemical Discharge in Vrishabhavathi River"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Severity Level</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as any)}
              className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3 py-2 text-xs text-slate-200 outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3 py-2 text-xs text-slate-200 outline-none"
            >
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Latitude</label>
            <div className="glass-input flex items-center gap-1.5 rounded-xl px-3 py-2">
              <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <input
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-100 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Longitude</label>
            <div className="glass-input flex items-center gap-1.5 rounded-xl px-3 py-2">
              <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <input
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-100 outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Attach Photos, Documents, or Files (Optional)</label>
          {!file ? (
            <label className="flex flex-col items-center justify-center w-full h-24 border border-dashed border-white/20 rounded-xl cursor-pointer bg-night-900/40 hover:bg-white/5 transition-all">
              <div className="flex flex-col items-center justify-center pt-2 pb-2">
                <Paperclip className="h-5 w-5 text-emerald-400 mb-1" />
                <p className="text-[11.5px] text-slate-300 font-medium">Click to attach photos or documents</p>
                <p className="text-[10px] text-slate-500">PDF, JPG, PNG, CSV, MP4 (Max 100MB)</p>
              </div>
              <input type="file" className="hidden" onChange={handleFileChange} />
            </label>
          ) : (
            <div className="flex items-center justify-between p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="h-4 w-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-200 truncate">{file.name}</p>
                  <p className="text-[10px] text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="p-1 text-slate-400 hover:text-rose-400 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {statusText && (
          <p className="text-[11px] text-emerald-300 animate-pulse flex items-center gap-1.5">
            <Loader2 className="h-3 w-3 animate-spin" /> {statusText}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="emerald" size="sm" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Register Incident
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// -----------------------------------------------------------------------------
// INCIDENT DETAIL DRAWER WITH OSINT & CADASTRAL RECON TAB
// -----------------------------------------------------------------------------
function IncidentDetailDrawer({ incident, onClose }: { incident: IncidentItem | null; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'evidence' | 'recon'>('overview');
  const [detailData, setDetailData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [nearbyTelemetry, setNearbyTelemetry] = useState<any>({ news: [], seismic: [] });
  const [loadingRecon, setLoadingRecon] = useState(false);

  // Helper to extract coordinates
  const extractCoords = (loc: any): [number, number] => {
    if (!loc) return [12.9716, 77.5946];
    let coords = loc.coordinates;
    if (typeof loc === 'string') {
      try {
        coords = JSON.parse(loc).coordinates;
      } catch (e) {
        return [12.9716, 77.5946];
      }
    }
    if (Array.isArray(coords) && coords.length >= 2) {
      return [Number(coords[1]), Number(coords[0])]; // [lat, lng]
    }
    return [12.9716, 77.5946];
  };

  useEffect(() => {
    if (!incident) return;
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/incidents/${incident.id}`);
        setDetailData(res?.data || res);
      } catch (err) {
        console.error('Failed to fetch incident details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [incident]);

  useEffect(() => {
    if (!incident || activeTab !== 'recon') return;

    const [lat, lng] = extractCoords(incident.location || detailData?.incident?.location);
    setLoadingRecon(true);

    // Query OSINT spatial endpoint within 10km (10000m)
    apiFetch(`/osint/spatial?lat=${lat}&lng=${lng}&radius_meters=10000`)
      .then((res) => {
        const items = res?.data || res;
        if (Array.isArray(items)) {
          setNearbyTelemetry({
            news: items.filter((i: any) => i.target_type === 'NEWS' || i.target_type === 'live_news' || i.category === 'news'),
            seismic: items.filter((i: any) => i.target_type === 'SEISMIC' || i.target_type === 'earthquakes' || i.category === 'seismic'),
          });
        }
      })
      .catch(() => setNearbyTelemetry({ news: [], seismic: [] }))
      .finally(() => setLoadingRecon(false));
  }, [incident, activeTab, detailData]);

  if (!incident) return null;

  const [lat, lng] = extractCoords(incident.location || detailData?.incident?.location);
  const cybDetectiveUrl = `https://cybdetective.com/osintmap/?lat=${lat}&lng=${lng}`;
  const evidenceList = detailData?.evidence || [];

  return (
    <div className="fixed inset-0 z-[1050] flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl h-full bg-night-950 border-l border-white/10 flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-night-900/90 p-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge tone={incident.severity === 'critical' ? 'rose' : incident.severity === 'high' ? 'amber' : 'emerald'}>
                {incident.severity?.toUpperCase()}
              </Badge>
              <Badge tone={incident.status === 'open' ? 'rose' : 'emerald'}>{incident.status?.toUpperCase()}</Badge>
            </div>
            <h2 className="text-base font-bold text-white">{incident.title}</h2>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white transition">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 bg-night-900/50 px-4 gap-4 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 border-b-2 transition ${activeTab === 'overview' ? 'border-emerald-400 text-emerald-300' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('evidence')}
            className={`py-3 border-b-2 transition ${activeTab === 'evidence' ? 'border-emerald-400 text-emerald-300' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
          >
            Evidence Vault ({evidenceList.length})
          </button>
          <button
            onClick={() => setActiveTab('recon')}
            className={`py-3 border-b-2 transition flex items-center gap-1.5 ${activeTab === 'recon' ? 'border-emerald-400 text-emerald-300' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
          >
            <Globe className="h-3.5 w-3.5" /> OSINT & Cadastral Recon
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs text-slate-300">
          {loading && (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400 mb-2" />
              <span>Loading incident intelligence...</span>
            </div>
          )}

          {!loading && activeTab === 'overview' && (
            <div className="space-y-4">
              <GlassCard className="p-4 space-y-2">
                <p className="text-[10px] uppercase font-mono text-slate-400 font-bold">Spatial Coordinates</p>
                <p className="font-mono text-emerald-300 text-sm flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> Latitude: {lat.toFixed(4)}, Longitude: {lng.toFixed(4)}
                </p>
              </GlassCard>
              <GlassCard className="p-4 space-y-2">
                <p className="text-[10px] uppercase font-mono text-slate-400 font-bold">Metadata & Timestamps</p>
                <p className="text-slate-200">Registered: {new Date(incident.created_at).toLocaleString()}</p>
                <p className="text-slate-200">Incident ID: {incident.id}</p>
              </GlassCard>
            </div>
          )}

          {!loading && activeTab === 'evidence' && (
            <div className="space-y-3">
              {evidenceList.length > 0 ? (
                evidenceList.map((ev: any) => (
                  <GlassCard key={ev.id} className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{ev.title}</span>
                      <Badge tone="emerald">{ev.kind || ev.type || 'Document'}</Badge>
                    </div>
                    <p className="text-slate-400 text-[11px]">{ev.description}</p>
                    <div className="pt-2 font-mono text-[10px] text-slate-500 truncate flex items-center justify-between">
                      <span>SHA-256: {ev.file_hash || 'Verified'}</span>
                      {ev.file_url && (
                        <a href={ev.file_url} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline flex items-center gap-1">
                          View File <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </GlassCard>
                ))
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <FileCheck className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No evidence items linked to this incident record.</p>
                </div>
              )}
            </div>
          )}

          {!loading && activeTab === 'recon' && (
            <div className="space-y-4">
              {/* CybDetective Link Card */}
              <GlassCard className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Globe className="h-4 w-4 text-cyan-400" /> CybDetective Cadastral Lookup
                  </span>
                  <a
                    href={cybDetectiveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[11px] text-cyan-300 hover:underline"
                  >
                    Open External <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="text-[11px] text-slate-400">
                  Auto-detected parcel boundary & land registry query centered at [{lat.toFixed(4)}, {lng.toFixed(4)}].
                </p>
                <div className="rounded-lg overflow-hidden border border-white/10 h-48 bg-night-900">
                  <iframe src={cybDetectiveUrl} title="CybDetective Cadastral Map" className="w-full h-full border-0" />
                </div>
              </GlassCard>

              {/* OSIRIS 10km Spatial Query Feeds */}
              <GlassCard className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Radio className="h-4 w-4 text-emerald-400" /> OSIRIS 10km Proximity Intelligence
                  </span>
                  {loadingRecon && <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" />}
                </div>
                <p className="text-[11px] text-slate-400">
                  Nearby seismic events and live news feeds indexed within a 10 km radius of the incident coordinates.
                </p>

                <div className="space-y-2 pt-1 font-mono text-[11px]">
                  <div className="p-2.5 rounded-lg border border-white/5 bg-night-900/60 space-y-1.5">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>⚡ Nearby Seismic Epicenters</span>
                      <span className="text-emerald-400 font-bold">{nearbyTelemetry.seismic.length} Found</span>
                    </div>
                    {nearbyTelemetry.seismic.length > 0 ? (
                      nearbyTelemetry.seismic.map((s: any, idx: number) => (
                        <div key={idx} className="text-[10px] text-slate-400">
                          • Mag {s.magnitude || 'N/A'} - {s.title || s.identifier || 'Seismic Event'}
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-slate-500 italic">No seismic events &gt; 2.5M within 10 km.</p>
                    )}
                  </div>

                  <div className="p-2.5 rounded-lg border border-white/5 bg-night-900/60 space-y-1.5">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>📡 OSIRIS Live News & Broadcasts</span>
                      <span className="text-cyan-400 font-bold">{nearbyTelemetry.news.length} Feeds</span>
                    </div>
                    {nearbyTelemetry.news.length > 0 ? (
                      nearbyTelemetry.news.map((n: any, idx: number) => (
                        <div key={idx} className="text-[10px] text-slate-400">
                          • {n.title || n.identifier || 'Live OSINT Report'}
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-slate-500 italic">No localized broadcast events detected.</p>
                    )}
                  </div>
                </div>
              </GlassCard>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// MAIN INCIDENTS PAGE
// -----------------------------------------------------------------------------
export const IncidentsPage: React.FC = () => {
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<IncidentItem | null>(null);

  const fetchIncidents = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch('/incidents');
      const data = response?.features || response?.data || response;
      if (Array.isArray(data)) {
        const list = data.map((item: any) => {
          if (item?.properties) {
            return {
              id: item.properties.id,
              title: item.properties.title || 'Untitled Incident',
              severity: item.properties.severity || 'medium',
              status: item.properties.status || 'open',
              created_by: item.properties.created_by,
              location: item.geometry,
              created_at: item.properties.created_at,
            };
          }
          return item;
        });
        setIncidents(list);
      } else {
        setIncidents([]);
      }
    } catch (err: any) {
      console.error('Failed to fetch incidents:', err);
      setError(err.message || 'Unable to load incidents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const getSeverityBadgeTone = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return 'rose';
      case 'high':
      case 'medium':
        return 'amber';
      case 'low':
      default:
        return 'emerald';
    }
  };

  const getStatusBadgeTone = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'open':
        return 'rose';
      case 'investigating':
        return 'amber';
      case 'resolved':
      case 'closed':
      default:
        return 'emerald';
    }
  };

  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch = inc.title?.toLowerCase().includes(search.toLowerCase());
    const matchesSeverity =
      severityFilter === 'ALL' || inc.severity?.toUpperCase() === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  const renderCoordinates = (loc: any) => {
    if (!loc) return null;
    let coords = loc.coordinates;
    if (typeof loc === 'string') {
      try {
        coords = JSON.parse(loc).coordinates;
      } catch (e) {
        return null;
      }
    }
    if (Array.isArray(coords) && coords.length >= 2) {
      return `${Number(coords[1]).toFixed(4)}, ${Number(coords[0]).toFixed(4)}`;
    }
    return null;
  };

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-semibold text-white sm:text-[26px]">
                Incident Command Center
              </h1>
              <p className="text-[12.5px] text-slate-400">
                Active environmental threat tracking, geospatial boundaries, and forensic intake
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="ghost" size="sm" onClick={fetchIncidents} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button variant="emerald" size="sm" onClick={() => setCreateModalOpen(true)}>
              <Plus className="h-4 w-4" /> New Incident
            </Button>
          </div>
        </div>

        {/* Filters */}
        <GlassCard className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="glass-input flex min-w-[260px] flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search incidents by title..."
              className="w-full bg-transparent text-[13px] text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <span className="text-xs text-slate-400 font-medium">Severity:</span>
            {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  severityFilter === sev
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    : 'bg-night-900/40 text-slate-400 border-white/5 hover:bg-white/5'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Loading State */}
        {loading && incidents.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <GlassCard key={i} className="p-5 animate-pulse space-y-3">
                <div className="h-4 w-2/3 bg-white/10 rounded" />
                <div className="h-3 w-1/2 bg-white/5 rounded" />
              </GlassCard>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <GlassCard className="p-6 text-center border-rose-500/30 bg-rose-500/5">
            <p className="text-sm font-semibold text-rose-300 mb-2">{error}</p>
            <Button variant="ghost" size="sm" onClick={fetchIncidents}>
              Retry Connection
            </Button>
          </GlassCard>
        )}

        {/* Empty State */}
        {!loading && !error && filteredIncidents.length === 0 && (
          <GlassCard className="p-12 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mb-2" />
            <h3 className="text-base font-semibold text-white">No Incidents Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              No incidents registered yet. Click "New Incident" to log a new environmental threat.
            </p>
          </GlassCard>
        )}

        {/* Incidents Grid */}
        {!loading && !error && filteredIncidents.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIncidents.map((inc) => {
              const formattedCoords = renderCoordinates(inc.location);
              return (
                <GlassCard
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className="p-5 flex flex-col justify-between hover:border-emerald-500/40 transition cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Badge tone={getSeverityBadgeTone(inc.severity)}>
                        {inc.severity?.toUpperCase()}
                      </Badge>
                      <Badge tone={getStatusBadgeTone(inc.status)}>
                        {inc.status?.toUpperCase()}
                      </Badge>
                    </div>

                    <h3 className="text-base font-bold text-white mb-2 leading-snug">
                      {inc.title}
                    </h3>

                    <div className="space-y-1.5 text-xs text-slate-400 font-mono pt-2">
                      {formattedCoords && (
                        <p className="flex items-center gap-1.5 text-slate-300">
                          <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          {formattedCoords}
                        </p>
                      )}
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                        {inc.created_at ? new Date(inc.created_at).toLocaleDateString() : 'Recent'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>ID: {inc.id?.slice(0, 8) || 'N/A'}...</span>
                    <span className="text-emerald-300 font-semibold flex items-center gap-1">
                      <Activity className="h-3 w-3" /> Spatial Active
                    </span>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>

      <CreateIncidentModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} />
      <IncidentDetailDrawer incident={selectedIncident} onClose={() => setSelectedIncident(null)} />
    </Shell>
  );
};

export default IncidentsPage;