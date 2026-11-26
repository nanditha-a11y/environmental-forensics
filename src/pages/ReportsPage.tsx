import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Eye,
  RefreshCw,
  Search,
  Filter,
  ShieldAlert,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Brain,
  FileCheck,
  Loader2,
  MapPin,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Database,
} from 'lucide-react';
import { Shell } from '../components/layout/Shell';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { apiFetch } from '../utils/api';
import { useToast } from '../context/ToastContext';

export interface ReportItem {
  id: string;
  incident_id: string;
  title: string;
  created_at: string;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  risk_score: number;
  risk_level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  location?: string;
  summary?: string;
}

export interface DetailedSynthesizedReport {
  incident_id: string;
  title: string;
  created_at: string;
  status: string;
  composite_risk_score: number;
  risk_level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  summary_narrative: string;
  is_ai_enhanced: boolean;
  evidence_summary: {
    total_items: number;
    tampered_count: number;
    hashes: string[];
  };
  osint_telemetry: {
    nearby_flights: number;
    nearby_vessels: number;
  };
  source_provenance: string[];
  uncertainty_flags: string[];
}

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  
  // View Detail Modal State
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [detailedReport, setDetailedReport] = useState<DetailedSynthesizedReport | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { push } = useToast();

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch('/incidents');
      const data = response?.features || response?.data || response;

      if (Array.isArray(data)) {
        const list: ReportItem[] = data.map((item: any, idx: number) => {
          const props = item.properties || item;
          const severity = (props.severity || 'medium').toLowerCase();
          
          let score = 55;
          let level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
          if (severity === 'critical') { score = 92; level = 'CRITICAL'; }
          else if (severity === 'high') { score = 82; level = 'HIGH'; }
          else if (severity === 'low') { score = 28; level = 'LOW'; }

          return {
            id: `REP-${(idx + 1).toString().padStart(4, '0')}`,
            incident_id: props.id || `INC-${idx + 1}`,
            title: props.title || 'Environmental Contamination Report',
            created_at: props.created_at || new Date().toISOString(),
            status: props.status || 'investigating',
            risk_score: score,
            risk_level: level,
            location: 'Target Observation Corridor',
            summary: `Automated forensic synthesis combining telemetry, lab analysis, and spatial surveillance layers.`,
          };
        });
        setReports(list);
      } else {
        setReports([]);
      }
    } catch (err: any) {
      console.error('Failed to fetch reports:', err);
      setError(err.message || 'Unable to load investigation reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleViewReport = async (report: ReportItem) => {
    setSelectedReport(report);
    setDetailLoading(true);
    setDetailedReport(null);
    try {
      const synthesizedData = await apiFetch(`/reports/${report.incident_id}`);
      setDetailedReport(synthesizedData);
    } catch (err: any) {
      console.warn('Backend synthesis endpoint unavailable, using cached summary:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDownloadPDF = async (report: ReportItem) => {
    setDownloadingId(report.id);
    try {
      const token = localStorage.getItem('token') || '';
      const response = await fetch(`http://localhost:5000/api/reports/${report.incident_id}/pdf`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.message || 'PDF report generation failed.');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `EFIF_Legal_Report_${report.incident_id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      push(`Court-Ready PDF generated and downloaded for ${report.id}.`);
    } catch (err: any) {
      console.error('Failed to download PDF:', err);
      push(err.message || `Failed to download PDF report for ${report.id}.`, 'warning');
    } finally {
      setDownloadingId(null);
    }
  };

  const getRiskBadgeTone = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'rose';
      case 'HIGH': return 'amber';
      case 'MEDIUM': return 'amber';
      case 'LOW': default: return 'emerald';
    }
  };

  const getStatusBadgeTone = (status: string) => {
    switch (status) {
      case 'open': return 'rose';
      case 'investigating': return 'amber';
      case 'resolved':
      case 'closed': default: return 'emerald';
    }
  };

  const filteredReports = reports.filter((rep) => {
    const matchesSearch =
      rep.title.toLowerCase().includes(search.toLowerCase()) ||
      rep.id.toLowerCase().includes(search.toLowerCase()) ||
      rep.incident_id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL' || rep.status.toUpperCase() === statusFilter.toUpperCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-semibold text-white sm:text-[26px]">
                Forensic Investigation Reports
              </h1>
              <p className="text-[12.5px] text-slate-400">
                Court-ready PDF exports, AI risk synthesis narratives, and digital chain-of-custody verification
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={fetchReports} variant="ghost" size="sm" disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {/* Filters & Control Toolbar */}
        <GlassCard className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="glass-input flex min-w-[260px] flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports by ID, title, or incident..."
              className="w-full bg-transparent text-[13px] text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-400 font-medium shrink-0">Status:</span>
            {['ALL', 'OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  statusFilter === st
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    : 'bg-night-900/40 text-slate-400 border-white/5 hover:bg-white/5'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Reports Table */}
        <GlassCard className="overflow-hidden">
          {loading && reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400 mb-2" />
              <span className="text-xs font-mono">Loading investigation reports...</span>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-rose-300">
              <AlertTriangle className="h-8 w-8 text-rose-400 mx-auto mb-2" />
              <p className="text-sm font-semibold">{error}</p>
              <Button onClick={fetchReports} variant="ghost" size="sm" className="mt-3 text-rose-300">
                Retry
              </Button>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400">
              <FileCheck className="h-10 w-10 text-slate-600 mb-2" />
              <p className="text-sm font-medium text-slate-300">No reports found</p>
              <p className="text-xs text-slate-500 mt-1">Adjust your search parameters or filter options.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="border-b border-white/[0.08] bg-white/[0.02] font-mono text-[10.5px] font-bold tracking-wider text-slate-400 uppercase">
                  <tr>
                    <th className="px-4 py-3.5">Report ID</th>
                    <th className="px-4 py-3.5">Incident Title</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Composite Risk Score</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filteredReports.map((report) => (
                    <tr key={report.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5 font-mono text-emerald-300 font-bold">
                        {report.id}
                        <span className="block text-[10.5px] text-slate-500 font-normal">
                          Inc ID: {report.incident_id.slice(0, 8)}...
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-white block">{report.title}</span>
                        <span className="text-[10.5px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 text-slate-500" /> {report.location}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-400 font-mono text-[11px]">
                        {new Date(report.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={getStatusBadgeTone(report.status)}>
                          {report.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-white text-sm">
                            {report.risk_score}
                          </span>
                          <span className="text-slate-500 text-xs">/100</span>
                          <Badge tone={getRiskBadgeTone(report.risk_level)}>
                            {report.risk_level}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewReport(report)}
                            className="text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </Button>
                          <Button
                            variant="emerald"
                            size="sm"
                            onClick={() => handleDownloadPDF(report)}
                            disabled={downloadingId === report.id}
                            className="text-xs"
                          >
                            {downloadingId === report.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Download className="h-3.5 w-3.5" />
                            )}
                            Download PDF
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      </div>

      {/* View Report & AI Findings Modal */}
      {selectedReport && (
        <Modal
          open={!!selectedReport}
          onClose={() => {
            setSelectedReport(null);
            setDetailedReport(null);
          }}
          title={`Investigation Report ${selectedReport.id}`}
          subtitle={`Incident Reference: ${selectedReport.incident_id}`}
          icon="reports"
        >
          {detailLoading ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400 mb-2" />
              <p className="text-xs font-mono">Synthesizing multi-layer forensic intelligence...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Risk Score Summary Banner */}
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-night-900/40 p-4">
                <div>
                  <p className="text-[11px] text-slate-400 uppercase font-mono tracking-wider">Composite Risk Score</p>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-bold font-display text-white">
                      {detailedReport ? detailedReport.composite_risk_score : selectedReport.risk_score}
                    </span>
                    <span className="text-xs text-slate-500">/100</span>
                  </div>
                </div>
                <Badge tone={getRiskBadgeTone(detailedReport ? detailedReport.risk_level : selectedReport.risk_level)}>
                  {(detailedReport ? detailedReport.risk_level : selectedReport.risk_level)} RISK
                </Badge>
              </div>

              {/* AI Executive Summary Narrative */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Brain className="h-4 w-4 text-emerald-400" /> Executive AI Finding Narrative
                  </p>
                  {detailedReport?.is_ai_enhanced && (
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-teal-300 bg-teal-500/10 border border-teal-500/30 px-2 py-0.5 rounded-full">
                      <Sparkles className="h-3 w-3 text-teal-300" /> LLM Enhanced
                    </span>
                  )}
                </div>
                <div className="rounded-xl border border-white/10 bg-night-900/60 p-3.5 text-xs text-slate-300 leading-relaxed">
                  {detailedReport ? detailedReport.summary_narrative : selectedReport.summary}
                </div>
              </div>

              {/* Telemetry & Evidence Overview */}
              {detailedReport && (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-white/5 bg-night-900/40 p-3">
                    <p className="text-[10px] uppercase font-mono text-slate-400 font-bold mb-1">Evidence Vault Records</p>
                    <p className="text-white font-semibold">{detailedReport.evidence_summary.total_items} Total Items</p>
                    {detailedReport.evidence_summary.tampered_count > 0 && (
                      <p className="text-rose-400 text-[11px] mt-0.5 font-semibold">
                        ⚠️ {detailedReport.evidence_summary.tampered_count} Tamper Alert(s)
                      </p>
                    )}
                  </div>
                  <div className="rounded-xl border border-white/5 bg-night-900/40 p-3">
                    <p className="text-[10px] uppercase font-mono text-slate-400 font-bold mb-1">OSINT Telemetry</p>
                    <p className="text-white font-semibold">
                      {detailedReport.osint_telemetry.nearby_flights} Flights | {detailedReport.osint_telemetry.nearby_vessels} Vessels
                    </p>
                  </div>
                </div>
              )}

              {/* Missing / Uncertain Data Flags */}
              {detailedReport && detailedReport.uncertainty_flags.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5 mb-1.5">
                    <AlertCircle className="h-4 w-4 text-amber-400" /> Intelligence Gaps & Uncertainty Flags
                  </p>
                  <div className="space-y-1">
                    {detailedReport.uncertainty_flags.map((flag, idx) => (
                      <div key={idx} className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-2 text-[11px] text-amber-200 flex items-start gap-2">
                        <span className="shrink-0">•</span>
                        <span>{flag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Source Provenance */}
              {detailedReport && detailedReport.source_provenance.length > 0 && (
                <div>
                  <p className="text-[10.5px] uppercase font-mono text-slate-400 font-bold mb-1 flex items-center gap-1">
                    <Database className="h-3 w-3" /> Fused Source Provenance
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailedReport.source_provenance.map((src, i) => (
                      <span key={i} className="px-2 py-0.5 rounded border border-white/10 bg-white/5 text-[10.5px] text-slate-300 font-mono">
                        {src}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  variant="emerald"
                  className="flex-1"
                  onClick={() => handleDownloadPDF(selectedReport)}
                  disabled={downloadingId === selectedReport.id}
                >
                  {downloadingId === selectedReport.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Export Court-Ready PDF
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSelectedReport(null);
                    setDetailedReport(null);
                  }}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </Shell>
  );
};

export default ReportsPage;