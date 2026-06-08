'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hooks/use-auth';
import { getSocket } from '../../../lib/socket';
import { api } from '../../../lib/api';
import {
  Radio,
  Play,
  StopCircle,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  UserCheck,
  TrendingUp,
  Loader2,
  Wind,
  Moon,
  Sun,
  ShieldCheck,
  Clipboard,
} from 'lucide-react';

interface ActiveJumper {
  jumperId: string;
  fullName: string;
  serialNumber: string;
  profileMode: string;
  exitAltitude: number;
  dayNight: string;
  o2Jump: boolean;
  loadJump: boolean;
  state: 'PRE_JUMP' | 'AIR' | 'LANDED' | 'COMPLETE';
}

interface User {
  id: string;
  fullName: string;
  role: string;
}

interface JumpSystem {
  id: string;
  serialNumber: string;
  overallStatus: string;
}

interface JumpProfile {
  id: string;
  name: string;
  mode: string;
  exitAltitude: number;
  dayNight: string;
  o2Jump: boolean;
  loadJump: boolean;
}

interface LiveSession {
  id: string;
  title: string;
  status: string;
  ordo: { fullName: string };
  jumpRecords: any[];
}

export default function LiveCounterPage() {
  const { user, isOrdo, isAdmin } = useAuth();
  const socket = getSocket();

  const [activeSession, setActiveSession] = useState<LiveSession | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [activeJumpers, setActiveJumpers] = useState<ActiveJumper[]>([]);

  // Form states for starting session
  const [sessionTitleInput, setSessionTitleInput] = useState('');
  const [startingSession, setStartingSession] = useState(false);

  // Form states for adding jumper to airboard
  const [usersList, setUsersList] = useState<User[]>([]);
  const [systemsList, setSystemsList] = useState<JumpSystem[]>([]);
  const [profilesList, setProfilesList] = useState<JumpProfile[]>([]);

  const [selectedJumperId, setSelectedJumperId] = useState('');
  const [selectedSystemId, setSelectedSystemId] = useState('');
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [addingJumper, setAddingJumper] = useState(false);

  // Logging jump modal
  const [committingJumper, setCommittingJumper] = useState<ActiveJumper | null>(null);
  const [commitStatus, setCommitStatus] = useState<'SUCCESS' | 'INCIDENT' | 'ABORTED'>('SUCCESS');
  const [commitNotes, setCommitNotes] = useState('');
  const [loggingRecord, setLoggingRecord] = useState(false);

  // Error message handling
  const [actionError, setActionError] = useState<string | null>(null);

  // Connect socket and fetch resources
  useEffect(() => {
    fetchActiveSession();

    if (isOrdo || isAdmin) {
      fetchOperationResources();
    }

    socket.connect();
    socket.emit('join-live-session');

    socket.on('active-jumpers-list', (jumpers: ActiveJumper[]) => {
      setActiveJumpers(jumpers);
    });

    socket.on('session-started', () => {
      fetchActiveSession();
    });

    socket.on('session-ended', () => {
      setActiveSession(null);
      setActiveJumpers([]);
    });

    return () => {
      socket.off('active-jumpers-list');
      socket.off('session-started');
      socket.off('session-ended');
      socket.disconnect();
    };
  }, []);

  const fetchActiveSession = async () => {
    try {
      setLoadingSession(true);
      const session = await api.get<LiveSession | null>('/api/live/session');
      setActiveSession(session);
    } catch (err) {
      console.error('Failed to get active session', err);
    } finally {
      setLoadingSession(false);
    }
  };

  const fetchOperationResources = async () => {
    try {
      const users = await api.get<User[]>('/api/users'); // fallback or list jumpers
      const activeJumpers = users.filter(u => u.role === 'TEST_JUMPER');
      setUsersList(activeJumpers);

      const systems = await api.get<JumpSystem[]>('/api/systems');
      // Only show serviceable systems for jumping
      const serviceableSystems = systems.filter(s => s.overallStatus === 'SERVICEABLE');
      setSystemsList(serviceableSystems);

      const profiles = await api.get<JumpProfile[]>('/api/profiles');
      setProfilesList(profiles);
    } catch (err) {
      console.error('Failed to load resources', err);
    }
  };

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitleInput) return;
    setActionError(null);
    setStartingSession(true);

    try {
      const session = await api.post<LiveSession>('/api/live/session', { title: sessionTitleInput });
      setActiveSession(session);
      socket.emit('ordo-session-started', session.title);
      setSessionTitleInput('');
    } catch (err: any) {
      setActionError(err.message || 'Failed to start session.');
    } finally {
      setStartingSession(false);
    }
  };

  const handleEndSession = async () => {
    if (!activeSession) return;
    setActionError(null);
    if (!confirm('Are you sure you want to end this operations session? All active jumper cards will be cleared.')) return;

    try {
      await api.post(`/api/live/session/${activeSession.id}/end`, {});
      socket.emit('ordo-session-ended');
      setActiveSession(null);
      setActiveJumpers([]);
    } catch (err: any) {
      setActionError(err.message || 'Failed to end session.');
    }
  };

  const handleAddJumperToBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJumperId || !selectedSystemId || !selectedProfileId) return;

    const jumper = usersList.find(u => u.id === selectedJumperId);
    const system = systemsList.find(s => s.id === selectedSystemId);
    const profile = profilesList.find(p => p.id === selectedProfileId);

    if (!jumper || !system || !profile) return;

    const activeJumperPayload: ActiveJumper = {
      jumperId: jumper.id,
      fullName: jumper.fullName,
      serialNumber: system.serialNumber,
      profileMode: profile.mode,
      exitAltitude: profile.exitAltitude,
      dayNight: profile.dayNight,
      o2Jump: profile.o2Jump,
      loadJump: profile.loadJump,
      state: 'PRE_JUMP',
    };

    socket.emit('ordo-add-jumper', activeJumperPayload);

    // Reset selects
    setSelectedJumperId('');
    setSelectedSystemId('');
    setSelectedProfileId('');
  };

  const handleUpdateJumperState = (jumperId: string, state: ActiveJumper['state']) => {
    socket.emit('ordo-update-jumper-state', { jumperId, state });
  };

  const handleRemoveJumperFromBoard = (jumperId: string) => {
    socket.emit('ordo-remove-jumper', jumperId);
  };

  // Triggers the modal to log the jump in Postgres
  const handleOpenCommitModal = (jumper: ActiveJumper) => {
    setCommittingJumper(jumper);
    setCommitStatus('SUCCESS');
    setCommitNotes('');
    setActionError(null);
  };

  const handleCommitRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!committingJumper || !activeSession) return;
    setLoggingRecord(true);
    setActionError(null);

    // Find the system ID and profile ID from lists in memory
    const system = systemsList.find(s => s.serialNumber === committingJumper.serialNumber) || 
                   await api.get<any[]>('/api/systems').then(res => res.find(s => s.serialNumber === committingJumper.serialNumber));
    const profile = profilesList.find(p => p.mode === committingJumper.profileMode) ||
                    await api.get<any[]>('/api/profiles').then(res => res.find(p => p.mode === committingJumper.profileMode));

    if (!system || !profile) {
      setActionError('Could not verify system/profile database reference. Log manually.');
      setLoggingRecord(false);
      return;
    }

    try {
      await api.post('/api/records', {
        jumperId: committingJumper.jumperId,
        systemId: system.id,
        profileId: profile.id,
        status: commitStatus,
        notes: commitNotes,
        liveSessionId: activeSession.id,
      });

      // Remove from websocket board
      socket.emit('ordo-remove-jumper', committingJumper.jumperId);
      
      // Update session statistics locally
      fetchActiveSession();
      
      setCommittingJumper(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to save jump record.');
    } finally {
      setLoggingRecord(false);
    }
  };

  const getJumperStateBadge = (state: string) => {
    switch (state) {
      case 'PRE_JUMP': return 'bg-slate-800 text-slate-300 border border-slate-700';
      case 'AIR': return 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 animate-pulse';
      case 'LANDED': return 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
      default: return 'bg-slate-800 text-slate-400';
    }
  };

  const getDigitalSessionCount = () => {
    if (!activeSession) return '00';
    const dbJumps = activeSession.jumpRecords?.length || 0;
    return String(dbJumps).padStart(2, '0');
  };

  if (loadingSession) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mr-2" />
        <span>Syncing telemetry session...</span>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white uppercase">Live Jump Control Room</h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time tracking grid for active parachuting operations. Connected via WebSockets.
          </p>
        </div>
        
        {/* Dynamic LED style session counter */}
        {activeSession && (
          <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2">Session Jumps</span>
            <div className="led-counter text-xl font-bold px-3 py-1 rounded border border-emerald-500/20">
              {getDigitalSessionCount()}
            </div>
          </div>
        )}
      </div>

      {actionError && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold rounded-lg">
          {actionError}
        </div>
      )}

      {/* NO ACTIVE SESSION VIEW */}
      {!activeSession ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 max-w-xl mx-auto text-center mt-6">
          <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-4 border border-slate-700">
            <Radio className="w-6 h-6 text-slate-500" />
          </div>
          <h3 className="font-bold text-white text-base">Operational Link Offline</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            No live jump session is currently active. Live counters, WebSocket event grids, and logging commands are unavailable.
          </p>

          {(isOrdo || isAdmin) ? (
            <form onSubmit={handleStartSession} className="mt-6 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={sessionTitleInput}
                onChange={(e) => setSessionTitleInput(e.target.value)}
                placeholder="Enter Session Title (e.g. Dropzone Bravo Night Ops)"
                className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs rounded-lg text-slate-100 placeholder-slate-600"
              />
              <button
                type="submit"
                disabled={startingSession}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {startingSession ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-white" />
                )}
                <span>Initialize Session</span>
              </button>
            </form>
          ) : (
            <div className="mt-5 p-3 bg-slate-950/60 rounded-lg border border-slate-800/40 text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
              Awaiting ORDO launch command...
            </div>
          )}
        </div>
      ) : (
        /* ACTIVE SESSION VIEW */
        <div className="space-y-6">
          {/* Active Session Info Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-center text-emerald-400 shrink-0">
                <Radio className="w-4.5 h-4.5 animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white truncate max-w-md">{activeSession.title}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Supervised by: <span className="text-slate-300 font-semibold">{activeSession.ordo?.fullName || 'N/A'}</span>
                </p>
              </div>
            </div>

            {(isOrdo || isAdmin) && (
              <button
                onClick={handleEndSession}
                className="px-3.5 py-1.5 bg-rose-600/10 hover:bg-rose-600 border border-rose-500/20 hover:border-rose-500 text-xs font-bold text-rose-400 hover:text-white rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <StopCircle className="w-4 h-4" />
                <span>End Operations</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* LEFT SIDE: ORDO Dashboard Launcher Panel */}
            {(isOrdo || isAdmin) && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-1 h-fit">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-3 mb-4 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-indigo-400" />
                  <span>Jumper dispatcher</span>
                </h3>
                <form onSubmit={handleAddJumperToBoard} className="space-y-4">
                  {/* Select Jumper */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Test Jumper
                    </label>
                    <select
                      required
                      value={selectedJumperId}
                      onChange={(e) => setSelectedJumperId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Choose Jumper --</option>
                      {usersList
                        .filter(u => !activeJumpers.some(aj => aj.jumperId === u.id))
                        .map(u => (
                          <option key={u.id} value={u.id}>{u.fullName}</option>
                        ))}
                    </select>
                  </div>

                  {/* Select Parachute System */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Serviceable System
                    </label>
                    <select
                      required
                      value={selectedSystemId}
                      onChange={(e) => setSelectedSystemId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Choose System --</option>
                      {systemsList
                        .filter(sys => !activeJumpers.some(aj => aj.serialNumber === sys.serialNumber))
                        .map(sys => (
                          <option key={sys.id} value={sys.id}>{sys.serialNumber}</option>
                        ))}
                    </select>
                  </div>

                  {/* Select Jump Profile */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Jump Profile
                    </label>
                    <select
                      required
                      value={selectedProfileId}
                      onChange={(e) => setSelectedProfileId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Choose Profile --</option>
                      {profilesList.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Launch Jumper</span>
                  </button>
                </form>
              </div>
            )}

            {/* RIGHT SIDE: Active telemetry card grid */}
            <div className={`lg:col-span-${(isOrdo || isAdmin) ? '3' : '4'} space-y-4`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Wind className="w-4 h-4 text-emerald-400" />
                <span>Active Jumpers Telemetry Grid</span>
                <span className="text-[10px] text-slate-500 font-normal normal-case">
                  ({activeJumpers.length} active in air)
                </span>
              </h3>

              {activeJumpers.length === 0 ? (
                <div className="bg-slate-900/60 border border-slate-800 border-dashed rounded-xl py-14 text-center">
                  <p className="text-xs text-slate-500">
                    No active test jumpers currently in the air. Use dispatcher to launch.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeJumpers.map((jumper) => (
                    <div
                      key={jumper.jumperId}
                      className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between"
                    >
                      {/* Sub-Border Glow based on status */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                        jumper.state === 'PRE_JUMP' ? 'bg-slate-700' :
                        jumper.state === 'AIR' ? 'bg-indigo-500 animate-pulse' :
                        'bg-emerald-500'
                      }`} />

                      <div>
                        {/* Jumper Header */}
                        <div className="flex justify-between items-start pl-2">
                          <div>
                            <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-mono">
                              TEST JUMPER ID
                            </span>
                            <h4 className="font-bold text-white text-sm mt-0.5">{jumper.fullName}</h4>
                          </div>
                          <span className={`text-[9px] px-2 py-0.5 font-bold rounded uppercase ${getJumperStateBadge(jumper.state)}`}>
                            {jumper.state.replace('_', ' ')}
                          </span>
                        </div>

                        {/* Profiles Parameters */}
                        <div className="grid grid-cols-2 gap-x-2 gap-y-3.5 mt-5 pl-2 text-xs">
                          <div>
                            <span className="block text-[9px] text-slate-500 uppercase tracking-wider">System Serial</span>
                            <span className="font-mono font-bold text-slate-300">{jumper.serialNumber}</span>
                          </div>
                          <div>
                            <span className="block text-[9px] text-slate-500 uppercase tracking-wider">Deployment Mode</span>
                            <span className="font-semibold text-slate-300 truncate block">{jumper.profileMode.replace('_', ' ')}</span>
                          </div>
                          <div>
                            <span className="block text-[9px] text-slate-500 uppercase tracking-wider">Exit Altitude</span>
                            <span className="font-mono font-bold text-indigo-400">{jumper.exitAltitude} ft</span>
                          </div>
                          <div>
                            <span className="block text-[9px] text-slate-500 uppercase tracking-wider">Day/Night Mode</span>
                            <span className="font-semibold text-slate-300 flex items-center gap-1">
                              {jumper.dayNight === 'NIGHT' ? (
                                <><Moon className="w-3.5 h-3.5 text-indigo-400" /> Night</>
                              ) : (
                                <><Sun className="w-3.5 h-3.5 text-amber-500" /> Day</>
                              )}
                            </span>
                          </div>
                        </div>

                        {/* O2 and Load Flags */}
                        <div className="flex items-center gap-3 mt-4 pl-2">
                          {jumper.o2Jump && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 uppercase tracking-wider">
                              O2 Required
                            </span>
                          )}
                          {jumper.loadJump && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-wider">
                              Load Jump
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Controls (ORDO only) */}
                      {(isOrdo || isAdmin) && (
                        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap gap-2 justify-end">
                          <button
                            onClick={() => handleRemoveJumperFromBoard(jumper.jumperId)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded border border-transparent hover:border-rose-500/20 cursor-pointer transition-all"
                            title="Remove from board"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {jumper.state === 'PRE_JUMP' && (
                            <button
                              onClick={() => handleUpdateJumperState(jumper.jumperId, 'AIR')}
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-[10px] font-bold text-white rounded cursor-pointer transition-all"
                            >
                              Dispatch (Air)
                            </button>
                          )}

                          {jumper.state === 'AIR' && (
                            <button
                              onClick={() => handleUpdateJumperState(jumper.jumperId, 'LANDED')}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-[10px] font-bold text-white rounded cursor-pointer transition-all"
                            >
                              Land Jumper
                            </button>
                          )}

                          {jumper.state === 'LANDED' && (
                            <button
                              onClick={() => handleOpenCommitModal(jumper)}
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-[10px] font-bold text-white rounded flex items-center gap-1 cursor-pointer transition-all"
                            >
                              <CheckCircle className="w-3 h-3" />
                              Commit Jump Log
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COMMIT LOG MODAL (ORDO ONLY) */}
      {committingJumper && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <h4 className="text-sm font-bold text-white uppercase border-b border-slate-800 pb-3 mb-4 flex items-center gap-2">
              <Clipboard className="w-4.5 h-4.5 text-indigo-400" />
              <span>Commit Jump Record</span>
            </h4>
            <p className="text-xs text-slate-400 mb-4">
              Enter the drop completion metrics for Test Jumper <span className="text-white font-semibold">{committingJumper.fullName}</span>.
            </p>

            <form onSubmit={handleCommitRecord} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                  Record Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setCommitStatus('SUCCESS')}
                    className={`py-2 text-[10px] font-bold uppercase rounded border transition-all cursor-pointer ${
                      commitStatus === 'SUCCESS'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40'
                        : 'bg-slate-950 text-slate-500 border-slate-850 hover:text-slate-350'
                    }`}
                  >
                    Success
                  </button>
                  <button
                    type="button"
                    onClick={() => setCommitStatus('INCIDENT')}
                    className={`py-2 text-[10px] font-bold uppercase rounded border transition-all cursor-pointer ${
                      commitStatus === 'INCIDENT'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/40'
                        : 'bg-slate-950 text-slate-500 border-slate-850 hover:text-slate-350'
                    }`}
                  >
                    Incident
                  </button>
                  <button
                    type="button"
                    onClick={() => setCommitStatus('ABORTED')}
                    className={`py-2 text-[10px] font-bold uppercase rounded border transition-all cursor-pointer ${
                      commitStatus === 'ABORTED'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/40'
                        : 'bg-slate-950 text-slate-500 border-slate-850 hover:text-slate-350'
                    }`}
                  >
                    Aborted
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Operational Notes (Optional)
                </label>
                <textarea
                  value={commitNotes}
                  onChange={(e) => setCommitNotes(e.target.value)}
                  placeholder="e.g. Smooth exit, canopy control targets hit..."
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCommittingJumper(null)}
                  className="px-3.5 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-400 hover:text-white rounded-lg cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loggingRecord}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  {loggingRecord ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5" />
                  )}
                  <span>Commit Log</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
