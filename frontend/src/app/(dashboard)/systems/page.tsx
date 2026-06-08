'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hooks/use-auth';
import { api } from '../../../lib/api';
import {
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  Loader2,
  Sliders,
  X,
  UserCheck,
} from 'lucide-react';

interface JumpSystem {
  id: string;
  serialNumber: string;
  name: string;
  manualStatus: 'OK' | 'SERVICE' | 'FAILED';
  ripcordStatus: 'OK' | 'SERVICE' | 'FAILED';
  controlStatus: 'OK' | 'SERVICE' | 'FAILED';
  aadStatus: 'OK' | 'SERVICE' | 'FAILED';
  overallStatus: 'SERVICEABLE' | 'UNSERVICEABLE';
  lastInspectedAt: string | null;
  inspectedBy: { fullName: string; email: string } | null;
}

export default function JumpSystemsPage() {
  const { isAhap, isAdmin } = useAuth();

  const [systems, setSystems] = useState<JumpSystem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Inspect modal
  const [inspectingSystem, setInspectingSystem] = useState<JumpSystem | null>(null);
  const [manualInput, setManualInput] = useState<'OK' | 'SERVICE' | 'FAILED'>('OK');
  const [ripcordInput, setRipcordInput] = useState<'OK' | 'SERVICE' | 'FAILED'>('OK');
  const [controlInput, setControlInput] = useState<'OK' | 'SERVICE' | 'FAILED'>('OK');
  const [aadInput, setAadInput] = useState<'OK' | 'SERVICE' | 'FAILED'>('OK');
  const [submittingInspection, setSubmittingInspection] = useState(false);

  useEffect(() => {
    fetchSystems();
  }, []);

  const fetchSystems = async () => {
    try {
      setLoading(true);
      const data = await api.get<JumpSystem[]>('/api/systems');
      setSystems(data);
    } catch (err: any) {
      setError(err.message || 'Failed to sync equipment registry.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenInspect = (system: JumpSystem) => {
    setInspectingSystem(system);
    setManualInput(system.manualStatus);
    setRipcordInput(system.ripcordStatus);
    setControlInput(system.controlStatus);
    setAadInput(system.aadStatus);
    setError(null);
  };

  const handleInspectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectingSystem) return;
    setSubmittingInspection(true);
    setError(null);

    try {
      const updated = await api.post<JumpSystem>(`/api/systems/${inspectingSystem.id}/inspect`, {
        manualStatus: manualInput,
        ripcordStatus: ripcordInput,
        controlStatus: controlInput,
        aadStatus: aadInput,
      });

      setSystems(systems.map(s => (s.id === inspectingSystem.id ? updated : s)));
      setInspectingSystem(null);
    } catch (err: any) {
      setError(err.message || 'Failed to register safety inspection.');
    } finally {
      setSubmittingInspection(false);
    }
  };

  // Helper component to display sub-system icons
  const renderStatusIcon = (status: 'OK' | 'SERVICE' | 'FAILED') => {
    switch (status) {
      case 'OK':
        return <CheckCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0" />;
      case 'SERVICE':
        return <AlertTriangle className="w-4.5 h-4.5 text-amber-500 shrink-0" />;
      default:
        return <XCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />;
    }
  };

  const getStatusTextClass = (status: string) => {
    switch (status) {
      case 'OK': return 'text-emerald-400 font-semibold';
      case 'SERVICE': return 'text-amber-500 font-semibold';
      default: return 'text-rose-500 font-semibold';
    }
  };

  return (
    <>
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white uppercase font-sans">Tactical Jump Systems</h2>
        <p className="text-xs text-slate-400 mt-1">
          Service logs and safety checklists for all 16 tactical harnesses and parachutes.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-400">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-500 mr-2" />
          <span>Syncing equipment status logs...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {systems.map((system) => {
            const isUnserviceable = system.overallStatus === 'UNSERVICEABLE';
            return (
              <div
                key={system.id}
                className={`bg-slate-900 border rounded-2xl p-5 hover:border-slate-700 transition-all ${
                  isUnserviceable
                    ? 'border-rose-950/60 shadow-lg glow-rose'
                    : 'border-slate-800 shadow-md hover:shadow-indigo-500/5'
                }`}
              >
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-white text-base tracking-wide font-mono">{system.serialNumber}</h3>
                    <p className="text-[10px] text-slate-500 font-medium uppercase mt-0.5">{system.name}</p>
                  </div>
                  <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                    isUnserviceable
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}>
                    {system.overallStatus}
                  </span>
                </div>

                {/* Subsystem checklist list */}
                <div className="mt-5 space-y-3 bg-slate-950/50 p-3.5 rounded-xl border border-slate-850/60 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">1. Manual (Main)</span>
                    <div className="flex items-center gap-1.5">
                      {renderStatusIcon(system.manualStatus)}
                      <span className={`text-[10px] uppercase font-mono ${getStatusTextClass(system.manualStatus)}`}>
                        {system.manualStatus}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">2. Ripcord</span>
                    <div className="flex items-center gap-1.5">
                      {renderStatusIcon(system.ripcordStatus)}
                      <span className={`text-[10px] uppercase font-mono ${getStatusTextClass(system.ripcordStatus)}`}>
                        {system.ripcordStatus}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">3. Control (Con)</span>
                    <div className="flex items-center gap-1.5">
                      {renderStatusIcon(system.controlStatus)}
                      <span className={`text-[10px] uppercase font-mono ${getStatusTextClass(system.controlStatus)}`}>
                        {system.controlStatus}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">4. AAD Trigger</span>
                    <div className="flex items-center gap-1.5">
                      {renderStatusIcon(system.aadStatus)}
                      <span className={`text-[10px] uppercase font-mono ${getStatusTextClass(system.aadStatus)}`}>
                        {system.aadStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer inspection logs */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span className="truncate">
                      Inspected: {system.lastInspectedAt ? new Date(system.lastInspectedAt).toLocaleDateString() : 'Never'}
                    </span>
                  </div>

                  {system.inspectedBy && (
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="truncate font-semibold">{system.inspectedBy.fullName}</span>
                    </div>
                  )}

                  {(isAhap || isAdmin) && (
                    <button
                      onClick={() => handleOpenInspect(system)}
                      className="w-full mt-1.5 py-1.5 bg-slate-800 hover:bg-indigo-600 border border-slate-700 hover:border-indigo-500 text-xs font-bold text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Inspect Harness</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* INSPECTION CHECKLIST MODAL */}
      {inspectingSystem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setInspectingSystem(null)}
              className="absolute right-4 top-4 text-slate-500 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold text-white uppercase border-b border-slate-800 pb-3 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
              <span>Inspection: {inspectingSystem.serialNumber}</span>
            </h3>

            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] font-semibold rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleInspectSubmit} className="space-y-4">
              {/* Manual component */}
              <div className="flex justify-between items-center py-1 border-b border-slate-850">
                <span className="text-xs text-slate-400">1. Manual (Main Chute)</span>
                <select
                  value={manualInput}
                  onChange={(e: any) => setManualInput(e.target.value)}
                  className="px-3 py-1 bg-slate-950 border border-slate-800 rounded text-xs text-slate-100 focus:outline-none"
                >
                  <option value="OK">OK</option>
                  <option value="SERVICE">SERVICE</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>

              {/* Ripcord component */}
              <div className="flex justify-between items-center py-1 border-b border-slate-850">
                <span className="text-xs text-slate-400">2. Ripcord Mechanism</span>
                <select
                  value={ripcordInput}
                  onChange={(e: any) => setRipcordInput(e.target.value)}
                  className="px-3 py-1 bg-slate-950 border border-slate-800 rounded text-xs text-slate-100 focus:outline-none"
                >
                  <option value="OK">OK</option>
                  <option value="SERVICE">SERVICE</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>

              {/* Control component */}
              <div className="flex justify-between items-center py-1 border-b border-slate-850">
                <span className="text-xs text-slate-400">3. Control Canopy toggles</span>
                <select
                  value={controlInput}
                  onChange={(e: any) => setControlInput(e.target.value)}
                  className="px-3 py-1 bg-slate-950 border border-slate-800 rounded text-xs text-slate-100 focus:outline-none"
                >
                  <option value="OK">OK</option>
                  <option value="SERVICE">SERVICE</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>

              {/* AAD component */}
              <div className="flex justify-between items-center py-1 border-b border-slate-850">
                <span className="text-xs text-slate-400">4. AAD Automatic Fire</span>
                <select
                  value={aadInput}
                  onChange={(e: any) => setAadInput(e.target.value)}
                  className="px-3 py-1 bg-slate-950 border border-slate-800 rounded text-xs text-slate-100 focus:outline-none"
                >
                  <option value="OK">OK</option>
                  <option value="SERVICE">SERVICE</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-800 mt-2">
                <button
                  type="button"
                  onClick={() => setInspectingSystem(null)}
                  className="px-3.5 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-400 hover:text-white rounded-lg cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingInspection}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  {submittingInspection ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5" />
                  )}
                  <span>Register Safety Check</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
