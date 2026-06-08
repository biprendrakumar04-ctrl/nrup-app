'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { api } from '../../lib/api';
import {
  Clipboard,
  ShieldCheck,
  Users,
  AlertTriangle,
  Loader2,
  Calendar,
  Activity,
} from 'lucide-react';
import Link from 'next/link';

// Dynamically import charts with SSR disabled to prevent hydration errors
const DashboardCharts = dynamic(() => import('../../components/dashboard-charts'), {
  ssr: false,
  loading: () => (
    <div className="h-96 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-xs text-slate-500">
      <Loader2 className="w-6 h-6 animate-spin text-indigo-500 mr-2" />
      Loading Telemetry Visualizer...
    </div>
  ),
});

interface StatsData {
  summary: {
    totalJumps: number;
    systemServiceabilityRate: number;
    activeJumpers: number;
    incidents: number;
  };
  recentJumps: {
    id: string;
    jumpDate: string;
    status: 'SUCCESS' | 'INCIDENT' | 'ABORTED';
    jumper: { fullName: string };
    system: { serialNumber: string };
    profile: { name: string; mode: string };
  }[];
  systemUsage: { serialNumber: string; jumps: number }[];
  modeDistribution: { name: string; value: number }[];
  trends: { month: string; jumps: number }[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await api.get<StatsData>('/api/records/stats');
      setStats(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'SUCCESS': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'INCIDENT': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      default: return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mr-3" />
        <span>Syncing dashboard stats...</span>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg max-w-xl mx-auto mt-10">
        <p className="font-bold">Operational Error</p>
        <p className="text-sm mt-1">{error || 'Unable to retrieve statistics.'}</p>
        <button
          onClick={fetchStats}
          className="mt-3 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white rounded cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white uppercase">Operations Control Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time visual reports of tactical systems, jumper logs, and mission telemetry.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-lg text-slate-300">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Station Telemetry Active</span>
        </div>
      </div>

      {/* KPI stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Jumps */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all glow-indigo">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Jump Logs</span>
              <h4 className="text-2xl font-bold text-white mt-2 font-mono">{stats.summary.totalJumps}</h4>
            </div>
            <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Clipboard className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-3.5 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>Cumulative since launch</span>
          </p>
        </div>

        {/* System Serviceability */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all glow-emerald">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Equipment Serviceability</span>
              <h4 className="text-2xl font-bold text-white mt-2 font-mono">{stats.summary.systemServiceabilityRate}%</h4>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-3.5">
            <span className="font-semibold text-emerald-400">16 standard</span> tactical systems monitored
          </p>
        </div>

        {/* Active Jumpers */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Test Jumpers</span>
              <h4 className="text-2xl font-bold text-white mt-2 font-mono">{stats.summary.activeJumpers}</h4>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-3.5">
            Personnel authorized for field drops
          </p>
        </div>

        {/* Incidents logged */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all glow-rose">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Equipment Incidents</span>
              <h4 className="text-2xl font-bold text-white mt-2 font-mono">{stats.summary.incidents}</h4>
            </div>
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-3.5">
            Rigging failures or deployment anomalies
          </p>
        </div>
      </div>

      {/* Recharts Visualizations */}
      <DashboardCharts
        systemUsage={stats.systemUsage}
        modeDistribution={stats.modeDistribution}
        trends={stats.trends}
      />

      {/* Recent Jumps Log */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Recent Activity Log
          </h3>
          <Link
            href="/records"
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:underline transition-all"
          >
            Open Logs Center
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Jumper</th>
                <th className="py-3 px-4">System Serial</th>
                <th className="py-3 px-4">Jump Profile</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {stats.recentJumps.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No jumps logged in this station yet.
                  </td>
                </tr>
              ) : (
                stats.recentJumps.map(record => (
                  <tr key={record.id} className="hover:bg-slate-800/30 transition-all">
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {new Date(record.jumpDate).toLocaleDateString()} {new Date(record.jumpDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      {record.jumper?.fullName}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {record.system?.serialNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      {record.profile?.name} <span className="text-[10px] text-indigo-400 font-semibold uppercase">({record.profile?.mode.replace('_', ' ')})</span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-block text-[9px] px-2 py-0.5 rounded font-bold uppercase ${getStatusBadgeClass(record.status)}`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
