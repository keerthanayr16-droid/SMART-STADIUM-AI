import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Accessibility,
  ArrowRight,
  Bus,
  Calendar,
  CheckCircle2,
  Clock,
  CloudSun,
  MapPin,
  Send,
  ShieldAlert,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import { SCENARIOS, STADIUM_META } from '../data/stadiumData';
import { useStadium } from '../context/useStadium';
import StadiumDigitalTwin from '../components/StadiumDigitalTwin';
import { CrowdTimelineChart, OccupancyGauge } from '../components/CrowdChart';

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    stadiumState,
    activeRoute,
    selectedNodeId,
    setSelectedNodeId,
    sendAssistantMessage,
    userMode,
    scenarioId,
    setScenarioId,
  } = useStadium();
  const [quickPrompt, setQuickPrompt] = useState('');

  const handleQuickAsk = (e) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    sendAssistantMessage(quickPrompt);
    setQuickPrompt('');
    navigate('/assistant');
  };

  const isAlertActive = scenarioId !== 'normal';

  return (
    <div className="space-y-5">
      {/* Hero Banner matching mockup */}
      <section className="relative overflow-hidden rounded-2xl border border-sky-400/20 bg-gradient-to-r from-[#091538] via-[#102559] to-[#0a1638] p-5 sm:p-6 shadow-2xl">
        {/* Illuminated Stadium Twilight SVG Backdrop */}
        <StadiumHeroBackdrop />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-h-[116px]">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[11px] font-semibold text-sky-200 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              Local-First Predictive Stadium Twin
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {STADIUM_META.name}
            </h2>
            <p className="text-sm text-sky-200/90 mt-0.5">{STADIUM_META.tagline}</p>
          </div>

          {userMode === 'operator' && (
            <div className="glass-card rounded-xl p-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-sky-300 px-1.5">
                What-If Sim:
              </span>
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => setScenarioId(sc.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    scenarioId === sc.id
                      ? 'bg-sky-500 text-white shadow'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Next Match */}
        <div className="glass-card glass-card-hover rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Next Match</p>
              <p className="font-display font-bold text-base text-white leading-snug">
                {STADIUM_META.nextMatch.title}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {STADIUM_META.nextMatch.dateLabel}
              </p>
            </div>
          </div>
          <div
            className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-600 to-red-900 border border-rose-300/30 shadow-inner shrink-0 flex items-center justify-center text-[10px] font-bold text-rose-100"
            title="Match Ball"
          >
            🏏
          </div>
        </div>

        {/* Current Crowd */}
        <div className="glass-card glass-card-hover rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-400">Current Crowd (Gates Avg)</p>
              <div className="flex items-baseline gap-2">
                <span className="font-display font-extrabold text-xl text-white">
                  {stadiumState.overallOccupancy}%
                </span>
                <span className="text-xs font-semibold text-sky-300">
                  → {stadiumState.predictedOverall10m}% (+10m)
                </span>
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  stadiumState.overallOccupancy >= 75
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                    : 'bg-gradient-to-r from-emerald-500 to-green-400'
                }`}
                style={{ width: `${stadiumState.overallOccupancy}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-emerald-400">
              {stadiumState.overallOccupancy >= 75 ? 'Busy' : 'Normal'}
            </span>
          </div>
        </div>

        {/* Weather */}
        <div className="glass-card glass-card-hover rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
            <CloudSun className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Weather (Ahmedabad)</p>
            <p className="font-display font-extrabold text-xl text-white">
              {STADIUM_META.weather.tempC}°C
            </p>
            <p className="text-[11px] text-slate-400">
              {STADIUM_META.weather.condition} • {STADIUM_META.weather.humidityPct}% RH
            </p>
          </div>
        </div>

        {/* Entry Gates Open */}
        <div className="glass-card glass-card-hover rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Entry Gates Open</p>
            <p className="font-display font-bold text-lg text-white">
              {STADIUM_META.nextMatch.gatesOpen}
            </p>
            <p className="text-[11px] text-emerald-400">
              Best Entry: {stadiumState.recommendedGate?.shortName} (
              {stadiumState.recommendedGate?.predictedDensity10m}% +10m)
            </p>
          </div>
        </div>
      </section>

      {/* Middle Dashboard Grid: Stadium Map | Crowd Density | Quick Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Stadium Map Card */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-400" />
              <h3 className="font-display font-bold text-base text-white">Stadium Map</h3>
            </div>
            <Link
              to="/map"
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
            >
              View Full Map <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-[260px] flex-1">
            <StadiumDigitalTwin
              stadiumState={stadiumState}
              activeRoute={activeRoute}
              selectedNodeId={selectedNodeId}
              onSelectNode={(id) => setSelectedNodeId(id)}
              compact
            />
          </div>
        </div>

        {/* Crowd Density Card */}
        <div className="lg:col-span-4 glass-panel rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <h3 className="font-display font-bold text-base text-white">Crowd Density</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 my-auto py-2">
            <OccupancyGauge percentage={stadiumState.overallOccupancy} />
            <div className="flex-1 w-full">
              <CrowdTimelineChart
                boost={scenarioId === 'surge' ? 12 : scenarioId === 'heavy_rain' ? 6 : 0}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-400">
              AI Recommendation:{' '}
              <strong className="text-emerald-300">
                Use {stadiumState.recommendedGate?.shortName}
              </strong>
            </span>
            <Link to="/crowd" className="text-sky-400 hover:text-sky-300 font-semibold">
              Forecast →
            </Link>
          </div>
        </div>

        {/* Quick Access Panel */}
        <div className="lg:col-span-3 glass-panel rounded-2xl p-4 flex flex-col">
          <h3 className="font-display font-bold text-base text-white mb-3">Quick Access</h3>
          <div className="space-y-2.5 flex-1 flex flex-col justify-between">
            <QuickTile
              to="/food"
              icon={Utensils}
              iconBg="bg-amber-500/20 text-amber-400 border-amber-400/30"
              title="Food Options"
              subtitle="Avg Wait: 2–3 min"
            />
            <QuickTile
              to="/transport"
              icon={Bus}
              iconBg="bg-sky-500/20 text-sky-400 border-sky-400/30"
              title="Metro & Bus"
              subtitle="2 min walk (Motera)"
            />
            <QuickTile
              to="/accessibility"
              icon={Accessibility}
              iconBg="bg-indigo-500/20 text-indigo-300 border-indigo-400/30"
              title="Accessibility"
              subtitle="Step-Free & Elevators"
            />
            <QuickTile
              to="/emergency"
              icon={ShieldAlert}
              iconBg="bg-rose-500/20 text-rose-400 border-rose-400/30"
              title="Emergency"
              subtitle="Help Nearby (Demo)"
            />
          </div>
        </div>
      </section>

      {/* Bottom Row: Ask Our AI Assistant Banner + Operational Status */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-9 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 border-sky-400/25 bg-gradient-to-r from-[#0d2252]/90 via-[#122e6e]/80 to-[#0d204b]/90">
          <RobotMascot />
          <div className="flex-1 w-full">
            <h3 className="font-display font-bold text-lg text-white">
              Ask Our AI Assistant
            </h3>
            <p className="text-xs text-sky-200/80 mb-3">
              Local-first grounded answers about gates, crowd predictions, food, transit &
              accessibility.
            </p>
            <form onSubmit={handleQuickAsk} className="flex items-center gap-2">
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="e.g. Which gate is less crowded? or Where is the nearest metro station?"
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950/75 border border-sky-400/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
              />
              <button
                type="submit"
                aria-label="Ask AI Assistant"
                className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-semibold text-sm inline-flex items-center gap-1.5 shadow-lg shadow-sky-500/25 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Ask</span>
              </button>
            </form>
          </div>
        </div>

        {/* All Systems Operational Card */}
        <div className="lg:col-span-3 glass-panel rounded-2xl p-4 flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
              isAlertActive
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-400'
            }`}
          >
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-display font-bold text-sm text-white">
              {isAlertActive ? 'Dynamic Rerouting Active' : 'All Systems Operational'}
            </h4>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              {isAlertActive
                ? `Simulation active: redirecting visitors toward ${stadiumState.recommendedGate?.shortName}.`
                : 'Stadium facilities & predictive routing are running smoothly.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function QuickTile({ to, icon: Icon, iconBg, title, subtitle }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/55 hover:bg-slate-800/75 border border-white/8 hover:border-sky-400/30 transition group"
    >
      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white group-hover:text-sky-300 transition truncate">
          {title}
        </p>
        <p className="text-[11px] text-slate-400 truncate">{subtitle}</p>
      </div>
      <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 transition" />
    </Link>
  );
}

function RobotMascot() {
  return (
    <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl bg-gradient-to-b from-sky-400/20 to-blue-600/15 border border-sky-400/30 flex items-center justify-center shadow-lg shadow-sky-500/20">
      <svg viewBox="0 0 64 64" className="w-14 h-14">
        <line x1="32" y1="6" x2="32" y2="14" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="32" cy="5" r="3" fill="#22d3ee" />
        <rect x="14" y="14" width="36" height="26" rx="11" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" />
        <rect x="19" y="20" width="26" height="14" rx="6" fill="#0f172a" />
        <circle cx="27" cy="27" r="3" fill="#38bdf8" />
        <circle cx="37" cy="27" r="3" fill="#38bdf8" />
        <path d="M24 44 C24 41 40 41 40 44 L43 56 L21 56 Z" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1.5" />
        <circle cx="32" cy="49" r="3" fill="#38bdf8" />
      </svg>
    </div>
  );
}

function StadiumHeroBackdrop() {
  return (
    <svg
      viewBox="0 0 1000 220"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full opacity-40 pointer-events-none"
    >
      <defs>
        <radialGradient id="heroGlow" cx="62%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#091538" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1000" height="220" fill="url(#heroGlow)" />
      {/* Stadium Floodlight Silhouettes */}
      <g transform="translate(520, 28)" stroke="#93c5fd" strokeWidth="1.5" fill="none" opacity="0.65">
        <ellipse cx="180" cy="115" rx="220" ry="62" />
        <ellipse cx="180" cy="108" rx="185" ry="48" stroke="#fbbf24" strokeOpacity="0.7" />
        <ellipse cx="180" cy="118" rx="125" ry="30" stroke="#4ade80" strokeOpacity="0.7" />
        <path d="M20 95 L55 55 L305 55 L340 95" strokeOpacity="0.6" />
        <line x1="75" y1="55" x2="75" y2="108" strokeOpacity="0.35" />
        <line x1="130" y1="55" x2="130" y2="108" strokeOpacity="0.35" />
        <line x1="180" y1="55" x2="180" y2="108" strokeOpacity="0.35" />
        <line x1="230" y1="55" x2="230" y2="108" strokeOpacity="0.35" />
        <line x1="285" y1="55" x2="285" y2="108" strokeOpacity="0.35" />
      </g>
    </svg>
  );
}
