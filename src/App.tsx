import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Page } from './components/ui/Page';
import { useAuth } from './context/AuthContext';
import { Icon } from './components/ui/Icon';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import EvidenceVaultPage from './pages/EvidenceVaultPage';
import DataSourcesPage from './pages/DataSourcesPage';
import AlertsCenterPage from './pages/AlertsCenterPage';
import IncidentsPage from './pages/IncidentsPage';
import MapGisPage from './pages/MapGisPage';
import ReportsPage from './pages/ReportsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import UsersPage from './pages/UsersPage';
import SettingsPage from './pages/SettingsPage';
import { socket } from './lib/socket';

function AuthSplash() {
  return (
    <div className="flex h-screen items-center justify-center bg-night-800">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-3"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-xl shadow-emerald-950/60">
          <Icon name="leaf" className="h-7 w-7 text-white" />
        </span>
        <p className="font-display text-sm font-bold tracking-[0.14em] text-slate-300">EFIF</p>
      </motion.div>
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, initializing } = useAuth();
  if (initializing) return <AuthSplash />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AnimatedRoutes() {
  const location = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    socket.on('EVIDENCE_HASHED', () => {
      queryClient.invalidateQueries({ queryKey: ['evidence'] });
    });

    socket.on('INCIDENT_CREATED', () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
    });

    socket.on('ALERT_TRIGGERED', () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    });

    return () => {
      socket.off('EVIDENCE_HASHED');
      socket.off('INCIDENT_CREATED');
      socket.off('ALERT_TRIGGERED');
    };
  }, [queryClient]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<Page><Login /></Page>} />
        <Route path="/register" element={<Page><Register /></Page>} />

        <Route
          path="/"
          element={
            <RequireAuth>
              <Page><Dashboard /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/incidents"
          element={
            <RequireAuth>
              <Page><IncidentsPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/map"
          element={
            <RequireAuth>
              <Page><MapGisPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/spatial"
          element={
            <RequireAuth>
              <Page><MapGisPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/evidence"
          element={
            <RequireAuth>
              <Page><EvidenceVaultPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/sources"
          element={
            <RequireAuth>
              <Page><DataSourcesPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/data-sources"
          element={
            <RequireAuth>
              <Page><DataSourcesPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/alerts"
          element={
            <RequireAuth>
              <Page><AlertsCenterPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/reports"
          element={
            <RequireAuth>
              <Page><ReportsPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/analytics"
          element={
            <RequireAuth>
              <Page><AnalyticsPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/users"
          element={
            <RequireAuth>
              <Page><UsersPage /></Page>
            </RequireAuth>
          }
        />

        <Route
          path="/settings"
          element={
            <RequireAuth>
              <Page><SettingsPage /></Page>
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return <AnimatedRoutes />;
}