import React from 'react';
import {
  Home,
  Map,
  Compass,
  Award,
  TrendingUp,
  Settings,
  ArrowLeftRight,
} from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';
import { MODE_INFO } from '../data/curriculum.js';

const ICON_MAP = {
  home: Home,
  map: Map,
  compass: Compass,
  award: Award,
  trending: TrendingUp,
  settings: Settings,
};

export function AppShell({
  mode = 'adults',
  activeView = 'dashboard',
  onNavigate,
  onSwitchMode,
  hideNav = false,
  children,
}) {
  const isKids = mode === 'kids';
  const info = MODE_INFO[mode];

  if (hideNav) {
    return (
      <div
        className={`min-h-screen ${
          isKids ? 'bg-kids-canvas mode-kids' : 'bg-adult-canvas'
        }`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col md:flex-row ${
        isKids ? 'bg-kids-canvas mode-kids' : 'bg-adult-canvas'
      }`}
    >
      {/* Desktop compact left sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`hidden md:flex md:flex-col md:w-64 shrink-0 md:sticky md:top-0 md:h-screen border-r p-4 ${
          isKids
            ? 'bg-white/95 border-amber-200'
            : 'bg-slate-900 text-white border-slate-800'
        }`}
      >
        <div className="px-2 pt-2 pb-5">
          <BrandMark size={34} dark={!isKids} />
          <div className="mt-3">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                isKids
                  ? 'bg-amber-100 text-amber-900 border border-amber-200'
                  : 'bg-slate-800 text-sky-300 border border-slate-700'
              }`}
            >
              {info.ageTag}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5" aria-label="Main menu">
          {info.nav.map((item) => {
            const Icon = ICON_MAP[item.icon] || Home;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`touch-target w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-bold transition-all ${
                  isKids
                    ? active
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-amber-50'
                    : active
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={19} strokeWidth={active ? 2.4 : 2} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-slate-200/20">
          <button
            type="button"
            onClick={onSwitchMode}
            className={`touch-target w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${
              isKids
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <ArrowLeftRight size={15} />
            <span>Switch to {isKids ? '15+ Mode' : 'Kids Mode'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile compact top bar */}
      <header
        className={`md:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 border-b backdrop-blur-md ${
          isKids
            ? 'bg-white/95 border-amber-200'
            : 'bg-white/95 border-slate-200'
        }`}
      >
        <BrandMark size={28} />
        <button
          type="button"
          onClick={onSwitchMode}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
            isKids
              ? 'bg-amber-50 text-amber-900 border-amber-200'
              : 'bg-slate-100 text-slate-800 border-slate-200'
          }`}
        >
          <span>{isKids ? 'Ages 8–14' : 'Ages 15+'}</span>
          <ArrowLeftRight size={12} />
        </button>
      </header>

      {/* Main content area */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile bottom navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className={`md:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-md px-2 py-1.5 flex items-center justify-around ${
          isKids
            ? 'bg-white/95 border-amber-200'
            : 'bg-white/95 border-slate-200'
        }`}
      >
        {info.nav.map((item) => {
          const Icon = ICON_MAP[item.icon] || Home;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`touch-target flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[11px] font-bold transition-colors ${
                active
                  ? isKids
                    ? 'text-violet-700 bg-violet-50'
                    : 'text-sky-700 bg-sky-50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 2} />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
