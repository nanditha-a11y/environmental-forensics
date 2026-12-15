import React, { useState } from 'react';
import {
  User,
  Lock,
  Bell,
  ShieldCheck,
  Save,
  Check,
  Building2,
  Mail,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { Shell } from '../components/layout/Shell';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../utils/api';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { push } = useToast();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // 1. Account Profile State
  const [fullName, setFullName] = useState(user?.name || 'nanditha');
  const [email, setEmail] = useState(user?.email || 'nanditha@efif.gov');
  const [organization, setOrganization] = useState(
    user?.organization || 'EFIF Command Center'
  );
  const [badgeId, setBadgeId] = useState('EFIF-INV-204');

  // 2. Password & Security State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // 3. Notification & Workspace Preferences
  const [criticalEmailAlerts, setCriticalEmailAlerts] = useState(true);
  const [evidenceDigest, setEvidenceDigest] = useState(true);
  const [soundNotifications, setSoundNotifications] = useState(false);

  const handleSaveAccountSettings = async (e: React.FormEvent) => {
    e.preventDefault();

    const wantsPasswordChange = Boolean(currentPassword || newPassword || confirmPassword);
    if (wantsPasswordChange) {
      if (!currentPassword) {
        push('Enter your current password to set a new password.', 'warning');
        return;
      }
      if (newPassword.length < 6) {
        push('New password must be at least 6 characters.', 'warning');
        return;
      }
      if (newPassword !== confirmPassword) {
        push('New passwords do not match.', 'warning');
        return;
      }
    }

    setSaving(true);
    try {
      const profileRes = await apiFetch<any>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
        }),
      });

      const payload = profileRes.data || profileRes;
      const updatedBackendUser = payload.user || payload;

      const rawSession = localStorage.getItem('efif_session');
      const prevSession = rawSession ? JSON.parse(rawSession) : {};
      localStorage.setItem(
        'efif_session',
        JSON.stringify({
          ...prevSession,
          name: updatedBackendUser.full_name || fullName.trim(),
          email: updatedBackendUser.email || email.trim(),
          role: updatedBackendUser.role || prevSession.role || 'Investigator',
          organization: organization.trim() || 'EFIF Command Center',
        })
      );
      if (payload.token) {
        localStorage.setItem('token', payload.token);
      }

      if (wantsPasswordChange) {
        await apiFetch('/auth/password', {
          method: 'PUT',
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        });
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSaved(true);
      push(
        wantsPasswordChange
          ? 'Profile and password updated in PostgreSQL.'
          : 'Account profile saved to PostgreSQL.'
      );
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      push(err.message || 'Failed to save account settings.', 'warning');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Shell>
      <form onSubmit={handleSaveAccountSettings} className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-semibold text-white sm:text-[26px]">
                Account Settings
              </h1>
              <p className="text-[12.5px] text-slate-400">
                Manage your investigator profile, login password, and alert preferences
              </p>
            </div>
          </div>
          <Button type="submit" variant="emerald" size="sm" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : saved ? (
              <Check className="h-4 w-4" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? 'Saving...' : saved ? 'Changes Saved' : 'Save Changes'}</span>
          </Button>
        </div>

        {/* SECTION 1: PROFILE & AGENCY INFORMATION */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                1. Profile & Agency Details
              </h2>
            </div>
            <Badge tone="emerald">{user?.role || 'Investigator'}</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Full Name
              </label>
              <div className="glass-input flex items-center gap-2 rounded-xl px-3.5 py-2">
                <User className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full bg-transparent text-xs text-slate-100 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Official Email Address
              </label>
              <div className="glass-input flex items-center gap-2 rounded-xl px-3.5 py-2">
                <Mail className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-transparent text-xs text-slate-100 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Agency / Organization
              </label>
              <div className="glass-input flex items-center gap-2 rounded-xl px-3.5 py-2">
                <Building2 className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-100 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Investigator Badge / Clearance ID
              </label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2 opacity-80">
                <input
                  type="text"
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-300 font-mono outline-none"
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* SECTION 2: PASSWORD & SECURITY */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-cyan-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                2. Password & Account Security
              </h2>
            </div>
            <Badge tone="cyan">Session Encrypted</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Current Password
              </label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-xs text-slate-100 outline-none placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                New Password
              </label>
              <div className="glass-input flex items-center rounded-xl px-3.5 py-2">
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full bg-transparent text-xs text-slate-100 outline-none placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Confirm New Password
              </label>
              <div className="glass-input flex items-center gap-2 rounded-xl px-3.5 py-2">
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full bg-transparent text-xs text-slate-100 outline-none placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((s) => !s)}
                  className="text-slate-400 hover:text-slate-200"
                  aria-label="Toggle password visibility"
                >
                  {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-night-900/40 px-4 py-3">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-white">Two-Factor Authentication (2FA)</p>
                <p className="text-[11px] text-slate-400">
                  Require secondary verification when signing in from a new browser
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={twoFactorEnabled}
              onChange={(e) => setTwoFactorEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-night-900 accent-emerald-500 cursor-pointer"
            />
          </div>
        </GlassCard>

        {/* SECTION 3: NOTIFICATION PREFERENCES */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-sky-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                3. Alert & Notification Preferences
              </h2>
            </div>
            <Badge tone="sky">Active</Badge>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between rounded-xl border border-white/10 bg-night-900/40 px-4 py-3 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-white">Critical Incident Alerts</p>
                <p className="text-[11px] text-slate-400">
                  Notify immediately when high-severity environmental anomalies are flagged
                </p>
              </div>
              <input
                type="checkbox"
                checked={criticalEmailAlerts}
                onChange={(e) => setCriticalEmailAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-night-900 accent-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-white/10 bg-night-900/40 px-4 py-3 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-white">Chain-of-Custody Evidence Updates</p>
                <p className="text-[11px] text-slate-400">
                  Receive summaries when lab reports or evidence hashes are verified
                </p>
              </div>
              <input
                type="checkbox"
                checked={evidenceDigest}
                onChange={(e) => setEvidenceDigest(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-night-900 accent-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-white/10 bg-night-900/40 px-4 py-3 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-white">In-App Alert Chimes</p>
                <p className="text-[11px] text-slate-400">
                  Play an audio cue when live monitoring triggers a new alert
                </p>
              </div>
              <input
                type="checkbox"
                checked={soundNotifications}
                onChange={(e) => setSoundNotifications(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-night-900 accent-emerald-500"
              />
            </label>
          </div>
        </GlassCard>
      </form>
    </Shell>
  );
};

export default SettingsPage;