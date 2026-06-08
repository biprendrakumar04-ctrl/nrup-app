'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hooks/use-auth';
import { api } from '../../../lib/api';
import {
  Sliders,
  Plus,
  Moon,
  Sun,
  Loader2,
  CheckCircle,
  X,
  Gauge,
  ChevronsUp,
  ChevronsDown,
} from 'lucide-react';

interface JumpProfile {
  id: string;
  name: string;
  mode: 'RIPCORD_MAIN' | 'BOC' | 'DOBSL' | 'DROGUE_BOC' | 'DROGUE_SL';
  exitAltitude: number;
  openingAltitude: number;
  speedAc: number;
  dayNight: 'DAY' | 'NIGHT';
  o2Jump: boolean;
  loadJump: boolean;
  createdAt: string;
}

export default function JumpProfilesPage() {
  const { isOrdo, isAdmin } = useAuth();

  const [profiles, setProfiles] = useState<JumpProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal form states
  const [modalOpen, setModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [modeInput, setModeInput] = useState<JumpProfile['mode']>('BOC');
  const [exitAltInput, setExitAltInput] = useState(12500);
  const [openAltInput, setOpenAltInput] = useState(3500);
  const [speedInput, setSpeedInput] = useState(120);
  const [dayNightInput, setDayNightInput] = useState<'DAY' | 'NIGHT'>('DAY');
  const [o2Input, setO2Input] = useState(false);
  const [loadInput, setLoadInput] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const data = await api.get<JumpProfile[]>('/api/profiles');
      setProfiles(data);
    } catch (err: any) {
      setError(err.message || 'Failed to sync jump profiles.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setNameInput('');
    setModeInput('BOC');
    setExitAltInput(12500);
    setOpenAltInput(3500);
    setSpeedInput(120);
    setDayNightInput('DAY');
    setO2Input(false);
    setLoadInput(false);
    setModalOpen(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const newProfile = await api.post<JumpProfile>('/api/profiles', {
        name: nameInput,
        mode: modeInput,
        exitAltitude: exitAltInput,
        openingAltitude: openAltInput,
        speedAc: speedInput,
        dayNight: dayNightInput,
        o2Jump: o2Input,
        loadJump: loadInput,
      });

      setProfiles([newProfile, ...profiles]);
      setModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create jump profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white uppercase">Jump Profiles</h2>
          <p className="text-xs text-slate-400 mt-1">
            Pre-configured tactical parameters defining exit alt, aircraft speeds, and deployment modes.
          </p>
        </div>
        {(isOrdo || isAdmin) && (
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Profile</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-400">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-500 mr-2" />
          <span>Loading profiles library...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile) => {
            const isHighAlt = profile.exitAltitude >= 15000;
            return (
              <div
                key={profile.id}
                className={`bg-slate-900 border rounded-2xl p-5 hover:border-slate-700 transition-all ${
                  isHighAlt
                    ? 'border-indigo-950/60 shadow-lg glow-indigo'
                    : 'border-slate-800 shadow-md'
                }`}
              >
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-white text-base truncate max-w-[170px]" title={profile.name}>
                      {profile.name}
                    </h3>
                    <span className="inline-block text-[9px] px-2 py-0.5 rounded font-bold uppercase bg-slate-800 border border-slate-700 text-indigo-400 mt-1.5 font-mono">
                      {profile.mode.replace('_', ' ')}
                    </span>
                  </div>

                  <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1 ${
                    profile.dayNight === 'NIGHT'
                      ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {profile.dayNight === 'NIGHT' ? (
                      <><Moon className="w-3.5 h-3.5" /> Night</>
                    ) : (
                      <><Sun className="w-3.5 h-3.5" /> Day</>
                    )}
                  </span>
                </div>

                {/* Details list */}
                <div className="grid grid-cols-3 gap-2 mt-6 p-3 bg-slate-950/40 rounded-xl border border-slate-850/60 text-xs text-center">
                  <div className="space-y-1">
                    <ChevronsUp className="w-4.5 h-4.5 text-indigo-400 mx-auto" />
                    <span className="block text-[8px] text-slate-500 uppercase font-semibold">Exit Alt</span>
                    <span className="font-mono font-bold text-slate-200">{profile.exitAltitude} ft</span>
                  </div>

                  <div className="space-y-1 border-x border-slate-850">
                    <ChevronsDown className="w-4.5 h-4.5 text-emerald-400 mx-auto" />
                    <span className="block text-[8px] text-slate-500 uppercase font-semibold">Open Alt</span>
                    <span className="font-mono font-bold text-slate-200">{profile.openingAltitude} ft</span>
                  </div>

                  <div className="space-y-1">
                    <Gauge className="w-4.5 h-4.5 text-slate-400 mx-auto" />
                    <span className="block text-[8px] text-slate-500 uppercase font-semibold">A/C Speed</span>
                    <span className="font-mono font-bold text-slate-200">{profile.speedAc} kts</span>
                  </div>
                </div>

                {/* Flags tags */}
                <div className="flex flex-wrap gap-2.5 mt-4">
                  {profile.o2Jump && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 uppercase tracking-wider">
                      Oxygen Required
                    </span>
                  )}
                  {profile.loadJump && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20 uppercase tracking-wider">
                      Load Jump
                    </span>
                  )}
                  {!profile.o2Jump && !profile.loadJump && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-850/80 text-slate-500 uppercase tracking-wider">
                      Standard loadout
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE PROFILE FORM MODAL */}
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
              <Sliders className="w-4.5 h-4.5 text-indigo-400" />
              <span>Create Jump Profile</span>
            </h3>

            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] font-semibold rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Profile Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Profile Name
                </label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. HALO Oxygen Day Chute"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Deployment Mode */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Deployment Mode
                </label>
                <select
                  required
                  value={modeInput}
                  onChange={(e: any) => setModeInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="RIPCORD_MAIN">RIPCORD MAIN</option>
                  <option value="BOC">BOC (Bottom of Container)</option>
                  <option value="DOBSL">DOBSL (Double Bag Static Line)</option>
                  <option value="DROGUE_BOC">DROGUE FALL (BOC)</option>
                  <option value="DROGUE_SL">DROGUE FALL (SL)</option>
                </select>
              </div>

              {/* Altitudes grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Exit Altitude (ft)
                  </label>
                  <input
                    type="number"
                    required
                    value={exitAltInput}
                    onChange={(e) => setExitAltInput(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Opening Altitude (ft)
                  </label>
                  <input
                    type="number"
                    required
                    value={openAltInput}
                    onChange={(e) => setOpenAltInput(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Speed & Day/Night */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    A/C Speed (kts)
                  </label>
                  <input
                    type="number"
                    required
                    value={speedInput}
                    onChange={(e) => setSpeedInput(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Day / Night
                  </label>
                  <select
                    required
                    value={dayNightInput}
                    onChange={(e: any) => setDayNightInput(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="DAY">DAY JUMP</option>
                    <option value="NIGHT">NIGHT JUMP</option>
                  </select>
                </div>
              </div>

              {/* Boolean Checkboxes */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-350 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={o2Input}
                    onChange={(e) => setO2Input(e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-950 border-slate-800 border focus:ring-0 accent-indigo-500"
                  />
                  <span>O2 Jump (Oxygen)</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-slate-350 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={loadInput}
                    onChange={(e) => setLoadInput(e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-950 border-slate-800 border focus:ring-0 accent-indigo-500"
                  />
                  <span>Load Jump (Heavy)</span>
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-800 mt-2">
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
                  <span>Register Profile</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
