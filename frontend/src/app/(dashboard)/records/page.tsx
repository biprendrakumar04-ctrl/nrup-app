'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import {
  ClipboardList,
  Search,
  Download,
  Loader2,
  Calendar,
  Filter,
  FileText,
  FileSpreadsheet,
  FileCode,
} from 'lucide-react';

interface JumpRecord {
  id: string;
  jumpDate: string;
  status: 'SUCCESS' | 'INCIDENT' | 'ABORTED';
  notes: string | null;
  jumper: { fullName: string; email: string };
  system: { serialNumber: string; name: string };
  profile: { name: string; mode: string; exitAltitude: number; dayNight: string };
  ordo: { fullName: string };
}

export default function JumpRecordsPage() {
  const [records, setRecords] = useState<JumpRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);

  // Filter states
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [mode, setMode] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchRecords();
  }, [status, mode, startDate, endDate]); // Trigger fetch on select/date filters change

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (status) queryParams.append('status', status);
      if (mode) queryParams.append('mode', mode);
      if (startDate) queryParams.append('startDate', startDate);
      if (endDate) queryParams.append('endDate', endDate);

      const data = await api.get<JumpRecord[]>(`/api/records?${queryParams.toString()}`);
      setRecords(data);
    } catch (err) {
      console.error('Failed to retrieve records', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRecords();
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatus('');
    setMode('');
    setStartDate('');
    setEndDate('');
    // Wait for state to clear before calling fetch or rely on useEffect/manual call.
    // To trigger immediately:
    setTimeout(() => {
      fetchRecords();
    }, 0);
  };

  const handleDownload = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      setExporting(format);
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (status) queryParams.append('status', status);
      if (mode) queryParams.append('mode', mode);
      if (startDate) queryParams.append('startDate', startDate);
      if (endDate) queryParams.append('endDate', endDate);

      const blob = await api.get<Blob>(`/api/reports/${format}?${queryParams.toString()}`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LJRMS_Jump_Records.${format === 'excel' ? 'xlsx' : format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert(`Failed to export ${format.toUpperCase()} report.`);
    } finally {
      setExporting(null);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'SUCCESS': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'INCIDENT': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      default: return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    }
  };

  return (
    <>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white uppercase">Operations Jump Logs</h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse and query historical logs of active jump drops, system deployments, and safety checklists.
          </p>
        </div>

        {/* Export options */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          {/* PDF */}
          <button
            onClick={() => handleDownload('pdf')}
            disabled={exporting !== null}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {exporting === 'pdf' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-rose-400" />
            )}
            <span>Export PDF</span>
          </button>

          {/* Excel */}
          <button
            onClick={() => handleDownload('excel')}
            disabled={exporting !== null}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {exporting === 'excel' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>Export Excel</span>
          </button>

          {/* CSV */}
          <button
            onClick={() => handleDownload('csv')}
            disabled={exporting !== null}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {exporting === 'csv' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileCode className="w-3.5 h-3.5 text-indigo-400" />
            )}
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Jumper name, System serial number, Profile, or supervisor..."
                className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
            
            <button
              type="submit"
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg shadow transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
            >
              <span>Search Database</span>
            </button>
          </div>

          {/* Advanced filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2 border-t border-slate-800/80">
            {/* Status */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Filter Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
              >
                <option value="">All Statuses</option>
                <option value="SUCCESS">SUCCESS</option>
                <option value="INCIDENT">INCIDENT</option>
                <option value="ABORTED">ABORTED</option>
              </select>
            </div>

            {/* Mode */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Filter Deployment Mode
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
              >
                <option value="">All Modes</option>
                <option value="RIPCORD_MAIN">RIPCORD MAIN</option>
                <option value="BOC">BOC</option>
                <option value="DOBSL">DOBSL</option>
                <option value="DROGUE_BOC">DROGUE BOC</option>
                <option value="DROGUE_SL">DROGUE SL</option>
              </select>
            </div>

            {/* Date range start */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                From Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
              />
            </div>

            {/* Date range end */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                To Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-[10px] font-bold uppercase tracking-wider text-slate-550 hover:text-slate-350 transition-all cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        </form>
      </div>

      {/* Results grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-500 mr-2" />
            <span>Retrieving historical logs...</span>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xs text-slate-500">No records found matching search filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Jumper</th>
                  <th className="py-3 px-4">System Serial</th>
                  <th className="py-3 px-4">Jump Profile</th>
                  <th className="py-3 px-4">Exit Alt</th>
                  <th className="py-3 px-4">Supervisor</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {records.map(record => (
                  <tr key={record.id} className="hover:bg-slate-800/30 transition-all">
                    <td className="py-3.5 px-4 font-mono text-slate-400 leading-none">
                      <span className="block text-[10px]">{new Date(record.jumpDate).toLocaleDateString()}</span>
                      <span className="block text-[9px] mt-1 text-slate-500">
                        {new Date(record.jumpDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white leading-none">
                      <span className="block">{record.jumper?.fullName}</span>
                      <span className="block text-[9px] font-normal text-slate-500 font-mono mt-1">{record.jumper?.email}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono">{record.system?.serialNumber}</td>
                    <td className="py-3.5 px-4 font-medium leading-none">
                      <span className="block">{record.profile?.name}</span>
                      <span className="block text-[9px] text-indigo-400 uppercase tracking-wide font-bold mt-1 font-mono">
                        {record.profile?.mode.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {record.profile?.exitAltitude} ft
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">{record.ordo?.fullName}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-block text-[9px] px-2 py-0.5 rounded font-bold uppercase ${getStatusBadgeClass(record.status)}`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-450 text-[10px] max-w-xs truncate" title={record.notes || ''}>
                      {record.notes || <span className="text-slate-600 font-italic">No notes registered</span>}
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
