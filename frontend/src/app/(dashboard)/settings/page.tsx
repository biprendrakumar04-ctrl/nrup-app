'use client';

import React, { useState } from 'react';
import { useAuth } from '../../../hooks/use-auth';
import {
  Settings,
  User,
  Shield,
  Activity,
  HardDrive,
  Info,
} from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  
  // Mock states for theme toggle and notifications
  const [theme, setTheme] = useState<'DARK' | 'LIGHT'>('DARK');
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [connectionUptime, setConnectionUptime] = useState('02h 45m 12s');

  return (
    <>
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white uppercase">System Settings</h2>
        <p className="text-xs text-slate-400 mt-1">
          Review operator profile metadata, database link status, and workstation preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Details */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2 space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-3 flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-400" />
            <span>Operator Identity Card</span>
          </h3>

          {user && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="block text-[9px] text-slate-500 uppercase tracking-wider mb-1">Full Name</span>
                <div className="px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 font-semibold">
                  {user.fullName}
                </div>
              </div>

              <div>
                <span className="block text-[9px] text-slate-500 uppercase tracking-wider mb-1">Email Address</span>
                <div className="px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 font-mono">
                  {user.email}
                </div>
              </div>

              <div>
                <span className="block text-[9px] text-slate-500 uppercase tracking-wider mb-1">Assigned Operational Role</span>
                <div className="px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 uppercase font-semibold">
                  {user.role}
                </div>
              </div>

              <div>
                <span className="block text-[9px] text-slate-500 uppercase tracking-wider mb-1">Session Creation Date</span>
                <div className="px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 font-mono">
                  {new Date(user.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* System Specs */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Station Telemetry Status</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-slate-850">
              <span className="text-slate-400">Database Engine</span>
              <span className="font-semibold text-emerald-400">PostgreSQL (Connected)</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-850">
              <span className="text-slate-400">ORM Integration</span>
              <span className="font-semibold text-white">Prisma Client v5</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-850">
              <span className="text-slate-400">WebSocket Service</span>
              <span className="font-semibold text-emerald-400">Socket.IO (Active)</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-850">
              <span className="text-slate-400">Station Uptime</span>
              <span className="font-mono text-slate-300">{connectionUptime}</span>
            </div>

            <div className="flex justify-between items-center py-1.5">
              <span className="text-slate-400">Core Network Ping</span>
              <span className="font-mono text-emerald-400">14 ms</span>
            </div>
          </div>
        </div>

        {/* Workstation customization */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-3 space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-3 flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-400" />
            <span>Workstation Preferences</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Theme choice */}
            <div className="flex items-center justify-between p-4 bg-slate-950/40 border border-slate-855 rounded-xl">
              <div>
                <p className="font-bold text-white uppercase">Workstation Theme Mode</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Toggle between tactical dark or day modes.</p>
              </div>
              <button
                onClick={() => setTheme(theme === 'DARK' ? 'LIGHT' : 'DARK')}
                className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 font-bold uppercase text-[10px] rounded-lg text-indigo-400 cursor-pointer"
              >
                {theme} Mode
              </button>
            </div>

            {/* Sound alerts */}
            <div className="flex items-center justify-between p-4 bg-slate-950/40 border border-slate-855 rounded-xl">
              <div>
                <p className="font-bold text-white uppercase">Audio Dispatch Pings</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Sound notifications when test jumpers change state.</p>
              </div>
              <button
                onClick={() => setSoundAlerts(!soundAlerts)}
                className={`px-3.5 py-1.5 border font-bold uppercase text-[10px] rounded-lg cursor-pointer transition-all ${
                  soundAlerts
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                {soundAlerts ? 'Enabled' : 'Muted'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
