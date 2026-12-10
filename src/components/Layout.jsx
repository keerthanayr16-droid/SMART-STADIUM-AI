import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Accessibility,
  Bot,
  Bus,
  Globe,
  LayoutDashboard,
  Map,
  Menu,
  ShieldAlert,
  SlidersHorizontal,
  Sun,
  Trophy,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { STADIUM_META, SCENARIOS } from '../data/stadiumData';
import { useStadium } from '../context/useStadium';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/map', label: 'Stadium Map', icon: Map },
  { to: '/crowd', label: 'Crowd Monitoring', icon: Users },
  { to: '/food', label: 'Food & Stalls', icon: Utensils },
  { to: '/transport', label: 'Transport', icon: Bus },
  { to: '/accessibility', label: 'Accessibility', icon: Accessibility },
  { to: '/emergency', label: 'Emergency', icon: ShieldAlert, danger: true },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
];

const MOBILE_NAV = [
  { to: '/', label: 'Home', icon: LayoutDashboard },
  { to: '/map', label: 'Map', icon: Map },
  { to: '/crowd', label: 'Crowd', icon: Users },
  { to: '/assistant', label: 'AI', icon: Bot },
  { to: '/emergency', label: 'Help', icon: ShieldAlert },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const {
    userMode,
    setUserMode,
    language,
    setLanguage,
    scenarioId,
    setScenarioId,
    largeText,
    highContrast,
    accessibilityProfile,
  } = useStadium();

  const activeScenario = SCENARIOS.find((s) => s.id === scenarioId);

  return (
    <div
      className={`min-h-screen flex flex-col lg:flex-row bg-[#050b1a] text-slate-100 ${
        largeText ? 'a11y-large-text' : ''
      } ${highContrast ? 'a11y-high-contrast' : ''}`}
    >
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-[#08122b]/95 border-b border-sky-400/15 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center shadow-lg shadow-sky-500/25">
            <StadiumLogoSvg className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-sm leading-tight text-white">Smart Stadium AI</p>
            <p className="text-[11px] text-sky-300/80">Narendra Modi Stadium</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setUserMode(userMode === 'visitor' ? 'operator' : 'visitor')}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-500/15 border border-sky-400/30 text-sky-200"
          >
            {userMode === 'visitor' ? 'Visitor' : 'Operator'}
          </button>
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-200"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 flex flex-col justify-between bg-gradient-to-b from-[#091534] via-[#07112b] to-[#050c1f] border-r border-sky-400/15 px-3.5 py-5 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="flex flex-col items-center text-center pb-5 mb-4 border-b border-white/10">
            <div className="w-16 h-11 mb-2 flex items-center justify-center">
              <StadiumLogoSvg className="w-16 h-11 text-sky-200 drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]" />
            </div>
            <h1 className="font-display font-bold text-lg tracking-tight text-white">
              Smart Stadium AI
            </h1>
            <p className="text-[11px] text-sky-300/80 tracking-wide mt-0.5">
              Explore • Navigate • Enjoy
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, danger }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-lg shadow-blue-600/30 border border-sky-400/40'
                      : danger
                        ? 'text-rose-200/90 hover:bg-rose-500/15 hover:text-rose-100'
                        : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`
                }
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    danger && location.pathname !== '/emergency' ? 'text-rose-400' : ''
                  }`}
                />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Venue Badge */}
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="glass-card rounded-xl p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-amber-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{STADIUM_META.name}</p>
              <p className="text-[11px] text-slate-400 truncate">{STADIUM_META.city}</p>
              <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/20">
                132k Capacity Twin
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-6">
        {/* Global Top Utility Bar */}
        <div className="hidden lg:flex items-center justify-between px-6 py-3 border-b border-white/8 bg-[#071028]/70 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Digital Twin (Simulated)
            </span>
            {scenarioId !== 'normal' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Scenario: {activeScenario?.label}
              </span>
            )}
            {accessibilityProfile !== 'none' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-400/35 text-purple-200 font-medium">
                <Accessibility className="w-3.5 h-3.5" />
                A11y Routing: {accessibilityProfile.replace('_', ' ')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Mode Switch */}
            <div className="flex items-center p-0.5 rounded-lg bg-slate-900/80 border border-white/10 text-xs">
              <button
                onClick={() => setUserMode('visitor')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  userMode === 'visitor'
                    ? 'bg-sky-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Visitor Mode
              </button>
              <button
                onClick={() => setUserMode('operator')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  userMode === 'operator'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Operator Mode
              </button>
            </div>

            {/* Quick Scenario Dropdown in Operator Mode */}
            {userMode === 'operator' && (
              <select
                value={scenarioId}
                onChange={(e) => setScenarioId(e.target.value)}
                aria-label="What-If Scenario"
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-sky-400/30 text-xs text-sky-200 focus:outline-none"
              >
                {SCENARIOS.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    Sim: {sc.label}
                  </option>
                ))}
              </select>
            )}

            {/* Weather & City */}
            <div className="flex items-center gap-2 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>{STADIUM_META.weather.tempC}°C</span>
              <span className="text-slate-500">|</span>
              <span>Ahmedabad</span>
            </div>

            {/* Language Selector */}
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              {['EN', 'HI', 'GU'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-1.5 py-0.5 rounded font-semibold transition ${
                    language === lang ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 py-5 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#08122b]/95 border-t border-sky-400/20 backdrop-blur-md flex justify-around py-1.5 px-1">
        {MOBILE_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
                isActive ? 'text-sky-400' : 'text-slate-400'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

function StadiumLogoSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 80 50" fill="none" className={className}>
      <ellipse cx="40" cy="28" rx="34" ry="15" stroke="currentColor" strokeWidth="2.2" />
      <ellipse cx="40" cy="24" rx="26" ry="10" stroke="currentColor" strokeWidth="1.6" opacity="0.85" />
      <ellipse cx="40" cy="24" rx="14" ry="5" stroke="#38bdf8" strokeWidth="1.5" />
      <path d="M10 24 L16 14 L64 14 L70 24" stroke="currentColor" strokeWidth="1.8" opacity="0.9" />
      <path d="M22 14 L22 24 M34 14 L34 23 M46 14 L46 23 M58 14 L58 24" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
    </svg>
  );
}
