import React, { useState } from 'react';
import {
  Users,
  Shield,
  UserPlus,
  CheckCircle2,
  Mail,
  Building2,
  Filter,
  Search,
  Key,
} from 'lucide-react';
import { Shell } from '../components/layout/Shell';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../context/ToastContext';

export type UserRole =
  | 'Field Investigator'
  | 'Lead Analyst'
  | 'Regional Director'
  | 'System Administrator';

export interface AgencyUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  agency: string;
  status: 'active' | 'pending' | 'suspended';
  lastActive: string;
}

const INITIAL_USERS: AgencyUser[] = [
  {
    id: 'USR-001',
    fullName: 'Bhargav K.',
    email: 'bhargav@efif.gov',
    role: 'System Administrator',
    agency: 'EFIF Central Forensic Directorate',
    status: 'active',
    lastActive: 'Just now',
  },
  {
    id: 'USR-002',
    fullName: 'Priya Sharma',
    email: 'priya.sharma@kspcb.gov.in',
    role: 'Lead Analyst',
    agency: 'State Pollution Control Board',
    status: 'active',
    lastActive: '12 mins ago',
  },
  {
    id: 'USR-003',
    fullName: 'Dr. Anil Rao',
    email: 'a.rao@forensiclab.gov',
    role: 'Field Investigator',
    agency: 'National Environmental Crime Task Force',
    status: 'active',
    lastActive: '2 hours ago',
  },
  {
    id: 'USR-004',
    fullName: 'Rajesh Kumar',
    email: 'r.kumar@cpcb.gov.in',
    role: 'Regional Director',
    agency: 'Central Pollution Control Board',
    status: 'active',
    lastActive: '1 day ago',
  },
  {
    id: 'USR-005',
    fullName: 'Vikram Mehta',
    email: 'v.mehta@waterlab.org',
    role: 'Field Investigator',
    agency: 'Basin Forensic Laboratory',
    status: 'pending',
    lastActive: 'Invitation Sent',
  },
];

export const UsersPage: React.FC = () => {
  const [userList, setUserList] = useState<AgencyUser[]>(INITIAL_USERS);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  // New User Form State
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('Field Investigator');
  const [newAgency, setNewAgency] = useState('State Pollution Control Board');

  const { push } = useToast();

  const handleRoleChange = (userId: string, targetRole: UserRole) => {
    setUserList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: targetRole } : u))
    );
    push(`Updated role for ${userId} to ${targetRole}.`, 'info');
  };

  const handleInviteUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newEmail.trim()) {
      push('Please provide full name and email.', 'warning');
      return;
    }

    const newUser: AgencyUser = {
      id: `USR-00${userList.length + 1}`,
      fullName: newFullName.trim(),
      email: newEmail.trim(),
      role: newRole,
      agency: newAgency,
      status: 'pending',
      lastActive: 'Invitation Sent',
    };

    setUserList((prev) => [newUser, ...prev]);
    push(`Invitation sent to ${newEmail.trim()} as ${newRole}.`);
    setInviteModalOpen(false);
    setNewFullName('');
    setNewEmail('');
  };

  const filteredUsers = userList.filter((user) => {
    const matchesSearch =
      user.fullName.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.agency.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleTone = (role: UserRole) => {
    switch (role) {
      case 'System Administrator':
        return 'rose';
      case 'Regional Director':
        return 'amber';
      case 'Lead Analyst':
        return 'cyan';
      case 'Field Investigator':
      default:
        return 'emerald';
    }
  };

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-semibold text-white sm:text-[26px]">
                User Management & Agency Roles
              </h1>
              <p className="text-[12.5px] text-slate-400">
                Manage agency memberships and RBAC permissions across Field Investigators, Analysts & Directors
              </p>
            </div>
          </div>
          <Button variant="emerald" size="sm" onClick={() => setInviteModalOpen(true)}>
            <UserPlus className="h-4 w-4" /> Add Agency Member
          </Button>
        </div>

        {/* Control Toolbar */}
        <GlassCard className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="glass-input flex min-w-[260px] flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members by name, email, or agency..."
              className="w-full bg-transparent text-[13px] text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-400 font-medium shrink-0">Role:</span>
            {['ALL', 'Field Investigator', 'Lead Analyst', 'Regional Director', 'System Administrator'].map(
              (r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                    roleFilter === r
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : 'bg-night-900/40 text-slate-400 border-white/5 hover:bg-white/5'
                  }`}
                >
                  {r}
                </button>
              )
            )}
          </div>
        </GlassCard>

        {/* User Management Table */}
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-white/[0.08] bg-white/[0.02] font-mono text-[10.5px] font-bold tracking-wider text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3.5">User Name & ID</th>
                  <th className="px-4 py-3.5">Agency / Membership</th>
                  <th className="px-4 py-3.5">Assigned Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">RBAC Access Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-emerald-500/80 to-teal-700/80 text-[11px] font-bold text-white">
                          {user.fullName
                            .split(' ')
                            .map((p) => p[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                        <div>
                          <span className="font-semibold text-white block">{user.fullName}</span>
                          <span className="text-[10.5px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Mail className="h-3 w-3 text-slate-500" /> {user.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>{user.agency}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={getRoleTone(user.role)}>{user.role}</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={user.status === 'active' ? 'emerald' : 'amber'}>
                        {user.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Key className="h-3.5 w-3.5 text-slate-500" />
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                          className="rounded-lg border border-white/10 bg-night-900/90 px-2.5 py-1 text-xs text-slate-200 outline-none"
                        >
                          <option value="Field Investigator">Field Investigator</option>
                          <option value="Lead Analyst">Lead Analyst</option>
                          <option value="Regional Director">Regional Director</option>
                          <option value="System Administrator">System Administrator</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      {/* Add Member Modal */}
      <Modal
        open={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Provision Agency Member"
        subtitle="Role-Based Access Control Setup"
        icon="users"
      >
        <form onSubmit={handleInviteUser} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Sunita Rao"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3.5 py-2 text-xs text-slate-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Official Email Address *</label>
            <input
              type="email"
              required
              placeholder="s.rao@agency.gov.in"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3.5 py-2 text-xs text-slate-100 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Assigned User Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3 py-2 text-xs text-slate-200 outline-none"
              >
                <option value="Field Investigator">Field Investigator</option>
                <option value="Lead Analyst">Lead Analyst</option>
                <option value="Regional Director">Regional Director</option>
                <option value="System Administrator">System Administrator</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Agency Membership</label>
              <input
                type="text"
                value={newAgency}
                onChange={(e) => setNewAgency(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-night-900/90 px-3.5 py-2 text-xs text-slate-100 outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="emerald" size="sm">
              <CheckCircle2 className="h-4 w-4" /> Provision Credentials
            </Button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
};

export default UsersPage;