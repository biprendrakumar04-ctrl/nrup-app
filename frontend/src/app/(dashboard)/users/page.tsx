'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hooks/use-auth';
import { api } from '../../../lib/api';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  X,
  CheckCircle,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'ORDO' | 'AHAP' | 'TEST_JUMPER';
  createdAt: string;
}

export default function UserManagementPage() {
  const { user, isAdmin } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal forms
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'CREATE' | 'EDIT'>('CREATE');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // Input states
  const [fullNameInput, setFullNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [roleInput, setRoleInput] = useState<'ADMIN' | 'ORDO' | 'AHAP' | 'TEST_JUMPER'>('TEST_JUMPER');
  const [passwordInput, setPasswordInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      router.push('/');
    } else {
      fetchUsers();
    }
  }, [isAdmin, router]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await api.get<User[]>('/api/users');
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load user directories.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setModalMode('CREATE');
    setEditingUserId(null);
    setFullNameInput('');
    setEmailInput('');
    setRoleInput('TEST_JUMPER');
    setPasswordInput('');
    setModalOpen(true);
    setError(null);
  };

  const handleOpenEdit = (targetUser: User) => {
    setModalMode('EDIT');
    setEditingUserId(targetUser.id);
    setFullNameInput(targetUser.fullName);
    setEmailInput(targetUser.email);
    setRoleInput(targetUser.role);
    setPasswordInput('');
    setModalOpen(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (modalMode === 'CREATE') {
        const newUser = await api.post<User>('/api/users', {
          fullName: fullNameInput,
          email: emailInput,
          role: roleInput,
          password: passwordInput,
        });
        setUsers([newUser, ...users]);
      } else if (modalMode === 'EDIT' && editingUserId) {
        const updated = await api.put<User>(`/api/users/${editingUserId}`, {
          fullName: fullNameInput,
          email: emailInput,
          role: roleInput,
          password: passwordInput || undefined, // omit if blank
        });
        setUsers(users.map(u => (u.id === editingUserId ? updated : u)));
      }
      setModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Failed to submit user details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (id === user?.id) {
      alert('Self-deletion is not permitted.');
      return;
    }
    if (!confirm('Are you sure you want to delete this user? This cannot be undone.')) return;

    try {
      await api.delete(`/api/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete user.');
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'ORDO': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      case 'AHAP': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  if (!isAdmin) return null;

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white uppercase">User Directory</h2>
          <p className="text-xs text-slate-400 mt-1">
            Register, modify, and delete user profiles and security roles within the LJRMS station.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Personnel</span>
        </button>
      </div>

      {/* Main content */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        {loading ? (
          <div className="flex items-center justify-center py-10 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-500 mr-2" />
            <span>Loading user profiles...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-xs text-slate-500">No personnel registered in the directory.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Assigned Role</th>
                  <th className="py-3 px-4">Date Added</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-350">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-800/30 transition-all">
                    <td className="py-3.5 px-4 font-semibold text-white">{u.fullName}</td>
                    <td className="py-3.5 px-4 font-mono">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-block text-[9px] px-2 py-0.5 rounded font-bold uppercase ${getRoleBadgeColor(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right flex justify-end gap-2.5">
                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/20 rounded cursor-pointer transition-all"
                        title="Edit profile"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        disabled={u.id === user?.id}
                        onClick={() => handleDelete(u.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded cursor-pointer disabled:opacity-30 transition-all"
                        title="Delete user"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL OVERLAY */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-slate-500 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold text-white uppercase border-b border-slate-800 pb-3 mb-4 flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-indigo-400" />
              <span>{modalMode === 'CREATE' ? 'Register New Personnel' : 'Update User Profile'}</span>
            </h3>

            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] font-semibold rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  placeholder="e.g. Captain Miller"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="e.g. miller@ljrms.gov"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  System Role
                </label>
                <select
                  required
                  value={roleInput}
                  onChange={(e: any) => setRoleInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="TEST_JUMPER">TEST JUMPER (Field jumper)</option>
                  <option value="AHAP">AHAP (Safety Rigger)</option>
                  <option value="ORDO">ORDO (Drop Zone Supervisor)</option>
                  <option value="ADMIN">ADMIN (System Administrator)</option>
                </select>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  {modalMode === 'CREATE' ? 'Security Password' : 'New Password (Leave blank to keep current)'}
                </label>
                <input
                  type="password"
                  required={modalMode === 'CREATE'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-400 hover:text-white rounded-lg cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  {submitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5" />
                  )}
                  <span>{modalMode === 'CREATE' ? 'Save User' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
