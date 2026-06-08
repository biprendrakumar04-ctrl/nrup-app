'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hooks/use-auth';
import { api } from '../../../lib/api';
import {
  ShieldAlert,
  Loader2,
  Calendar,
  Search,
  Activity,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AuditLog {
  id: string;
  action: string;
  details: string;
  ipAddress: string | null;
  createdAt: string;
  user: {
    fullName: string;
    email: string;
    role: string;
  } | null;
}

export default function AuditLogsPage() {
  const { isAdmin } = useAuth();
  const router = useRouter();

  const [audits, setAudits] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      router.push('/');
    } else {
      fetchAudits();
    }
  }, [isAdmin, router]);

  const fetchAudits = async () => {
    try {
      setLoading(true);
      const data = await api.get<AuditLog[]>('/api/audits');
      setAudits(data);
    } catch (err) {
      console.error('Failed to retrieve audits', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAudits = audits.filter(log => {
    const searchLower = search.toLowerCase();
    return (
      log.action.toLowerCase().includes(searchLower) ||
      log.details.toLowerCase().includes(searchLower) ||
      (log.user?.fullName.toLowerCase().includes(searchLower) ?? false) ||
      (log.user?.email.toLowerCase().includes(searchLower) ?? false) ||
      (log.ipAddress?.toLowerCase().includes(searchLower) ?? false)
    );
  });

  const getActionBadgeColor = (action: string) => {
    if (action.includes('LOGIN')) return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
    if (action.includes('CREATE')) return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    if (action.includes('INSPECT')) return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    if (action.includes('DELETE')) return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
    return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
  };

  if (!isAdmin) return null;

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white uppercase">Security Audit Ledger</h2>
          <p className="text-xs text-slate-400 mt-1">
            Immutable log ledger capturing administrative logins, safety check registers, and user mutations.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-lg text-slate-300">
          <Activity className="w-4.5 h-4.5 text-indigo-400" />
          <span>Ledger Synced</span>
        </div>
      </div>

      {/* Search Filter bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="relative">
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit actions, details, user emails, or IP addresses..."
            className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-500 mr-2" />
            <span>Retrieving audit ledger...</span>
          </div>
        ) : filteredAudits.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xs text-slate-500">No matching audit logs registered.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredAudits.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/30 transition-all">
                    <td className="py-3.5 px-4 font-mono text-slate-400 leading-none">
                      <span className="block text-[10px]">{new Date(log.createdAt).toLocaleDateString()}</span>
                      <span className="block text-[9px] mt-1 text-slate-500">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 leading-none">
                      {log.user ? (
                        <>
                          <span className="block font-semibold text-white">{log.user.fullName}</span>
                          <span className="block text-[9px] text-slate-500 font-mono mt-1">{log.user.email}</span>
                        </>
                      ) : (
                        <span className="text-slate-500 font-italic">System Agent</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {log.user ? (
                        <span className="text-[9px] font-bold text-slate-450 uppercase">{log.user.role}</span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-block text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase ${getActionBadgeColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-350 text-[10px] font-medium max-w-sm">
                      {log.details}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {log.ipAddress || '127.0.0.1'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
