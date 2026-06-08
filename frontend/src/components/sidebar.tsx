'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../hooks/use-auth';
import {
  LayoutDashboard,
  Radio,
  ShieldCheck,
  Sliders,
  ClipboardList,
  Users,
  ShieldAlert,
  Settings,
  LogOut,
  User as UserIcon,
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout, isAdmin, isOrdo, isAhap } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['ADMIN', 'ORDO', 'AHAP', 'TEST_JUMPER'] },
    { name: 'Live Jump Counter', path: '/live', icon: Radio, roles: ['ADMIN', 'ORDO', 'AHAP', 'TEST_JUMPER'], badge: 'LIVE' },
    { name: 'Jump Records', path: '/records', icon: ClipboardList, roles: ['ADMIN', 'ORDO', 'AHAP', 'TEST_JUMPER'] },
    { name: 'Jump Systems', path: '/systems', icon: ShieldCheck, roles: ['ADMIN', 'ORDO', 'AHAP', 'TEST_JUMPER'] },
    { name: 'Jump Profiles', path: '/profiles', icon: Sliders, roles: ['ADMIN', 'ORDO', 'AHAP', 'TEST_JUMPER'] },
    { name: 'User Management', path: '/users', icon: Users, roles: ['ADMIN'] },
    { name: 'Audit Logs', path: '/audit', icon: ShieldAlert, roles: ['ADMIN'] },
    { name: 'System Settings', path: '/settings', icon: Settings, roles: ['ADMIN', 'ORDO', 'AHAP', 'TEST_JUMPER'] },
  ];

  const filteredItems = menuItems.filter(item => user && item.roles.includes(user.role));

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-rose-500/20 text-rose-400 border border-rose-500/30';
      case 'ORDO': return 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30';
      case 'AHAP': return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
    }
  };

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 text-slate-100">
      {/* Sidebar Header / Logo */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950/40">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center glow-indigo">
            <Radio className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-sm leading-none tracking-wide text-white">LJRMS</h1>
            <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-widest">Tactical Core</span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {filteredItems.map(item => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="text-[9px] px-2 py-0.5 font-bold uppercase tracking-wider rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Session Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/30">
        {user && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                <UserIcon className="w-4 h-4 text-slate-300" />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold truncate text-white">{user.fullName}</p>
                <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded font-bold uppercase mt-0.5 ${getRoleBadgeColor(user.role)}`}>
                  {user.role}
                </span>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-rose-950/30 hover:text-rose-400 border border-slate-700 hover:border-rose-900/50 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out Operations</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
