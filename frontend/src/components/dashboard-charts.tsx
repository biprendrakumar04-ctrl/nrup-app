'use client';

import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from 'recharts';

interface DashboardChartsProps {
  systemUsage: { serialNumber: string; jumps: number }[];
  modeDistribution: { name: string; value: number }[];
  trends: { month: string; jumps: number }[];
}

const COLORS = ['#6366f1', '#10b981', '#dc2626', '#f59e0b', '#8b5cf6'];

export default function DashboardCharts({ systemUsage, modeDistribution, trends }: DashboardChartsProps) {
  // Custom tooltip styles
  const tooltipStyle = {
    contentStyle: {
      backgroundColor: '#0f172a',
      borderColor: '#1e293b',
      borderRadius: '8px',
      color: '#f8fafc',
    },
    itemStyle: { color: '#f8fafc' },
    labelStyle: { color: '#94a3b8', fontWeight: 'bold' },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Monthly Jumps Trend */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
          Monthly Operations Trend
        </h3>
        <div className="h-72">
          {trends.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              No historical data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" style={{ fontSize: 11 }} />
                <Tooltip {...tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="jumps"
                  name="Total Jumps"
                  stroke="#6366f1"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. Mode Distribution */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
          Deployment Modes Distribution
        </h3>
        <div className="h-72 flex flex-col justify-between">
          <div className="h-56">
            {modeDistribution.every(v => v.value === 0) ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No deployment modes recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={modeDistribution.filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {modeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
            {modeDistribution.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-slate-400 font-medium">
                  {entry.name}: {entry.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. System Usage Breakdown */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
          Tactical Parachute System Utilization (All 16 Systems)
        </h3>
        <div className="h-64">
          {systemUsage.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              No systems usage tracked.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={systemUsage} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="serialNumber" stroke="#64748b" style={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" style={{ fontSize: 10 }} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="jumps" name="Total Jumps Logged" fill="#10b981" radius={[4, 4, 0, 0]}>
                  {systemUsage.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.jumps > 0 ? '#10b981' : '#1e293b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
