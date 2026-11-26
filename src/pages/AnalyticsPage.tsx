import React, { useState } from 'react';
import {
  BrainCircuit,
  TrendingUp,
  Activity,
  Waves,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Shell } from '../components/layout/Shell';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

// Longitudinal Pollution Trend Data (Monthly)
const pollutionTrendData = [
  { month: 'Jan', heavyMetals: 42, nitrates: 58, microplastics: 30, baselineThreshold: 50 },
  { month: 'Feb', heavyMetals: 48, nitrates: 62, microplastics: 34, baselineThreshold: 50 },
  { month: 'Mar', heavyMetals: 55, nitrates: 70, microplastics: 42, baselineThreshold: 50 },
  { month: 'Apr', heavyMetals: 72, nitrates: 85, microplastics: 60, baselineThreshold: 50 },
  { month: 'May', heavyMetals: 65, nitrates: 78, microplastics: 52, baselineThreshold: 50 },
  { month: 'Jun', heavyMetals: 88, nitrates: 94, microplastics: 75, baselineThreshold: 50 },
  { month: 'Jul', heavyMetals: 80, nitrates: 89, microplastics: 68, baselineThreshold: 50 },
  { month: 'Aug', heavyMetals: 92, nitrates: 98, microplastics: 82, baselineThreshold: 50 },
  { month: 'Sep', heavyMetals: 78, nitrates: 86, microplastics: 64, baselineThreshold: 50 },
  { month: 'Oct', heavyMetals: 85, nitrates: 91, microplastics: 70, baselineThreshold: 50 },
  { month: 'Nov', heavyMetals: 74, nitrates: 82, microplastics: 58, baselineThreshold: 50 },
];

// ML Anomaly Prediction Data (Next 14 Days Forecast)
const anomalyPredictionData = [
  { day: 'Day 1', actualValue: 45, mlForecast: 46, anomalyProbability: 12 },
  { day: 'Day 2', actualValue: 48, mlForecast: 49, anomalyProbability: 15 },
  { day: 'Day 3', actualValue: 52, mlForecast: 54, anomalyProbability: 24 },
  { day: 'Day 4', actualValue: 68, mlForecast: 65, anomalyProbability: 58 },
  { day: 'Day 5', actualValue: 89, mlForecast: 85, anomalyProbability: 92 },
  { day: 'Day 6', actualValue: 94, mlForecast: 91, anomalyProbability: 96 },
  { day: 'Day 7', actualValue: 78, mlForecast: 80, anomalyProbability: 74 },
  { day: 'Day 8', actualValue: null, mlForecast: 72, anomalyProbability: 60 },
  { day: 'Day 9', actualValue: null, mlForecast: 64, anomalyProbability: 45 },
  { day: 'Day 10', actualValue: null, mlForecast: 58, anomalyProbability: 32 },
  { day: 'Day 11', actualValue: null, mlForecast: 76, anomalyProbability: 78 },
  { day: 'Day 12', actualValue: null, mlForecast: 88, anomalyProbability: 90 },
  { day: 'Day 13', actualValue: null, mlForecast: 62, anomalyProbability: 42 },
  { day: 'Day 14', actualValue: null, mlForecast: 50, anomalyProbability: 20 },
];

// Water Basin Flow Vector & Hydrodynamic Dispersion
const waterBasinFlowData = [
  { basin: 'Vrishabhavathi Reach 1', flowVelocityMps: 2.4, pollutantDispersionRate: 78, toxicLoadIndex: 85 },
  { basin: 'Vrishabhavathi Reach 2', flowVelocityMps: 3.1, pollutantDispersionRate: 92, toxicLoadIndex: 94 },
  { basin: 'Arkavathi Confluence', flowVelocityMps: 1.8, pollutantDispersionRate: 54, toxicLoadIndex: 62 },
  { basin: 'Kaveri Basin East', flowVelocityMps: 1.2, pollutantDispersionRate: 38, toxicLoadIndex: 44 },
  { basin: 'Bellandur Drainage Zone', flowVelocityMps: 0.8, pollutantDispersionRate: 64, toxicLoadIndex: 89 },
  { basin: 'Varthur Lake Outflow', flowVelocityMps: 1.5, pollutantDispersionRate: 70, toxicLoadIndex: 81 },
];

const customTooltipStyle = {
  background: 'rgba(8, 18, 33, 0.95)',
  backdropFilter: 'blur(16px)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  borderRadius: '12px',
  fontSize: '11.5px',
  color: '#e2e8f0',
};

export const AnalyticsPage: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <BrainCircuit className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-semibold text-white sm:text-[26px]">
                Advanced Analytics & AI Forecasting
              </h1>
              <p className="text-[12.5px] text-slate-400">
                Longitudinal pollution trends, machine learning anomaly predictions, and water basin flow vectors
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Analytics</span>
          </Button>
        </div>

        {/* Quick KPI Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <GlassCard className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                Longitudinal Contamination Trend
              </p>
              <p className="text-2xl font-bold text-rose-400 mt-1">+18.4% YoY</p>
            </div>
            <div className="h-10 w-10 rounded-xl border border-rose-500/30 bg-rose-500/10 flex items-center justify-center text-rose-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                ML Anomaly Probability (7-Day)
              </p>
              <p className="text-2xl font-bold text-amber-400 mt-1">92% Critical</p>
            </div>
            <div className="h-10 w-10 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-center justify-center text-amber-400">
              <Zap className="h-5 w-5" />
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                Max Hydrodynamic Velocity
              </p>
              <p className="text-2xl font-bold text-cyan-400 mt-1">3.1 m/s</p>
            </div>
            <div className="h-10 w-10 rounded-xl border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <Waves className="h-5 w-5" />
            </div>
          </GlassCard>
        </div>

        {/* Chart 1: Longitudinal Pollution Trends */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-400" /> Longitudinal Pollution Trends & Threshold Breaches
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-year chemical laboratory and sensor concentration timelines against legal limits
              </p>
            </div>
            <Badge tone="emerald">Historical 11-Month Window</Badge>
          </div>

          <div className="h-[320px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pollutionTrendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="heavyMetalsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="nitratesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="microplasticsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11.5px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="heavyMetals" name="Heavy Metals (mg/L)" stroke="#ef4444" strokeWidth={2} fill="url(#heavyMetalsGrad)" />
                <Area type="monotone" dataKey="nitrates" name="Nitrates & Phosphates (mg/L)" stroke="#f59e0b" strokeWidth={2} fill="url(#nitratesGrad)" />
                <Area type="monotone" dataKey="microplastics" name="Microplastics Index" stroke="#06b6d4" strokeWidth={2} fill="url(#microplasticsGrad)" />
                <Line type="monotone" dataKey="baselineThreshold" name="Regulatory Max Threshold" stroke="#34d399" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Chart 2 & 3: ML Predictions & Water Basin Vectors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ML Anomaly Predictions */}
          <GlassCard className="p-5 space-y-4 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-400" /> ML Anomaly Forecast & Confidence Bounds
                </h3>
                <p className="text-[11.5px] text-slate-400 mt-0.5">
                  14-Day predictive machine learning model for pollutant spikes
                </p>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-purple-300 bg-purple-500/10 border border-purple-500/30 px-2 py-0.5 rounded-full">
                AI Model v2.4
              </span>
            </div>

            <div className="h-[260px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={anomalyPredictionData} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 10.5 }} axisLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10.5 }} axisLine={false} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="actualValue" name="Observed Reading" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="mlForecast" name="ML Predicted Trajectory" stroke="#a855f7" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="anomalyProbability" name="Anomaly Risk Score (%)" stroke="#f43f5e" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Water Basin Flow Vectors */}
          <GlassCard className="p-5 space-y-4 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display flex items-center gap-2">
                  <Waves className="h-4 w-4 text-cyan-400" /> Water Basin Flow Vectors & Hydrodynamics
                </h3>
                <p className="text-[11.5px] text-slate-400 mt-0.5">
                  Flow velocity (m/s) correlated with downstream toxic dispersion index
                </p>
              </div>
              <Badge tone="cyan">Hydrological Index</Badge>
            </div>

            <div className="h-[260px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterBasinFlowData} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="basin" tick={{ fill: '#94a3b8', fontSize: 9.5 }} axisLine={false} interval={0} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10.5 }} axisLine={false} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="pollutantDispersionRate" name="Dispersion Rate (%)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="toxicLoadIndex" name="Toxic Load Index" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>
    </Shell>
  );
};

export default AnalyticsPage;