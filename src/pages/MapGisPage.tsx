
import React from 'react';
import { Shell } from '../components/layout/Shell';
import SpatialMap from '../components/dashboard/SpatialMap';
import { GlassCard } from '../components/ui/GlassCard';
import { useIncidents } from '../hooks/useIncidents';

export function MapGisPage() {
  const { data: incidents } = useIncidents();

  const totalIncidents = Array.isArray(incidents)
    ? incidents.length
    : 0;

  const activeIncidents = Array.isArray(incidents)
    ? incidents.filter(
        (inc: any) =>
          inc.status !== 'RESOLVED' &&
          inc.status !== 'CLOSED'
      ).length
    : 0;

  return (
    <Shell>
      <div className="flex h-[calc(100vh-10rem)] min-h-[400px] flex-col gap-4 overflow-hidden">

        {/* Header Banner */}
        <GlassCard className="flex shrink-0 items-center justify-between gap-3 px-5 py-3.5">
          <div>
            <h1 className="font-display text-lg font-bold text-white tracking-tight">
              Map & GIS Command Center
            </h1>

            <p className="mt-0.5 text-xs text-slate-400">
              Real-time geospatial intelligence · {totalIncidents} total incidents · {activeIncidents} active threats · PostGIS & OSINT streams
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="chip !border-emerald-500/30 !bg-emerald-500/10 text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Telemetry
            </span>
          </div>
        </GlassCard>

        {/* Embedded Map Box */}
        <div className="relative min-h-0 flex-1 w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
          <SpatialMap />
        </div>

      </div>
    </Shell>
  );
}

export default MapGisPage;
