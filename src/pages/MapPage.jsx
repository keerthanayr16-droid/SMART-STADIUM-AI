import React, { useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  Compass,
  Info,
  Navigation,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ACCESSIBILITY_PROFILES } from '../data/stadiumData';
import { getCrowdLevel } from '../engine/stadiumEngine';
import { useStadium } from '../context/useStadium';
import StadiumDigitalTwin from '../components/StadiumDigitalTwin';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'gate', label: 'Gates' },
  { id: 'food', label: 'Food' },
  { id: 'medical', label: 'Medical' },
  { id: 'parking', label: 'Parking & Metro' },
  { id: 'accessible', label: 'Accessible Only' },
];

export default function MapPage() {
  const {
    stadiumState,
    routeStartId,
    setRouteStartId,
    routeEndId,
    setRouteEndId,
    routeMode,
    setRouteMode,
    accessibilityProfile,
    setAccessibilityProfile,
    selectedNodeId,
    setSelectedNodeId,
    activeRoute,
    baselineComparison,
  } = useStadium();

  const [filter, setFilter] = useState('all');

  const selectedNode =
    stadiumState.nodes.find((n) => n.id === selectedNodeId) || stadiumState.nodes[0];
  const crowd = getCrowdLevel(selectedNode.predictedDensity10m);

  return (
    <div className="space-y-5">
      {/* Header & Filter Pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Compass className="w-6 h-6 text-sky-400" />
            Stadium Digital Twin & Multi-Objective Routing
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Calculates optimal routes balancing walking distance, +10 min predicted crowd risk,
            closures, and accessibility constraints.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                filter === f.id
                  ? 'bg-sky-600 text-white shadow shadow-sky-600/30'
                  : 'bg-slate-900/75 text-slate-300 border border-white/10 hover:border-sky-400/30'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: 2D Map (Left 8 cols) + Routing & Node Inspector (Right 4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Interactive Map */}
        <div className="xl:col-span-8 glass-panel rounded-2xl p-4 flex flex-col">
          <div className="h-[460px] sm:h-[520px]">
            <StadiumDigitalTwin
              stadiumState={stadiumState}
              activeRoute={activeRoute}
              selectedNodeId={selectedNodeId}
              onSelectNode={(id) => setSelectedNodeId(id)}
              filter={filter}
            />
          </div>

          {/* Explainable Route Output Strip */}
          {activeRoute && (
            <div className="mt-4 p-3.5 rounded-xl bg-slate-950/70 border border-sky-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300 text-[11px] font-semibold">
                    <Sparkles className="w-3 h-3" />
                    Explainable Route
                  </span>
                  <span className="text-xs font-semibold text-white">
                    {activeRoute.unreachable
                      ? 'Route Blocked'
                      : `${activeRoute.totalDistanceM} m • ~${activeRoute.estimatedWalkMin} min walk`}
                  </span>
                  {!activeRoute.unreachable && (
                    <span className="text-[11px] text-slate-400">
                      • Avg Crowd Exposure: {activeRoute.avgCrowdExposure}% • Stairs:{' '}
                      {activeRoute.stairsCount} • Elevators: {activeRoute.elevatorsUsed}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeRoute.explanations.map((exp, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300"
                    >
                      • {exp}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    activeRoute.accessibleCompliant
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                      : 'bg-amber-500/15 border-amber-400/30 text-amber-300'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {activeRoute.accessibleCompliant ? 'Step-Free Verified' : 'Contains Stairs'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Route Planner + Selected Pin Inspector */}
        <div className="xl:col-span-4 space-y-4">
          {/* Multi-Objective Route Planner */}
          <div className="glass-panel rounded-2xl p-4 space-y-3.5">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Navigation className="w-4 h-4 text-sky-400" />
              Multi-Objective Route Planner
            </h3>

            <div className="grid grid-cols-1 gap-2.5 text-xs">
              <label className="block">
                <span className="text-slate-400 mb-1 block">Start Location</span>
                <select
                  value={routeStartId}
                  onChange={(e) => setRouteStartId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-slate-100 focus:outline-none focus:border-sky-400"
                >
                  {stadiumState.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-slate-400 mb-1 block">Destination</span>
                <select
                  value={routeEndId}
                  onChange={(e) => setRouteEndId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-slate-100 focus:outline-none focus:border-sky-400"
                >
                  {stadiumState.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-slate-400 mb-1 block flex items-center gap-1">
                  <Accessibility className="w-3.5 h-3.5 text-purple-300" />
                  Accessibility Constraint
                </span>
                <select
                  value={accessibilityProfile}
                  onChange={(e) => setAccessibilityProfile(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-slate-100 focus:outline-none focus:border-sky-400"
                >
                  {ACCESSIBILITY_PROFILES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <span className="text-slate-400 mb-1.5 block">Routing Objective</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'shortest', label: 'Shortest' },
                    { id: 'crowd_aware', label: 'Current Crowd' },
                    { id: 'predictive_accessible', label: 'Predictive AI' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setRouteMode(m.id)}
                      className={`px-2 py-2 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                        routeMode === m.id
                          ? 'bg-sky-600 text-white border-sky-400'
                          : 'bg-slate-900/70 text-slate-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Path Step Chips */}
            {activeRoute && !activeRoute.unreachable && (
              <div className="pt-2 border-t border-white/10">
                <p className="text-[11px] text-slate-400 mb-1.5">Route Waypoints</p>
                <div className="flex flex-wrap items-center gap-1 text-[11px]">
                  {activeRoute.pathNodes.map((n, idx) => (
                    <React.Fragment key={n.id}>
                      <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/25 text-sky-200 font-medium">
                        {n.shortName}
                      </span>
                      {idx < activeRoute.pathNodes.length - 1 && (
                        <ArrowRight className="w-3 h-3 text-slate-500" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Selected Pin Inspector */}
          <div className="glass-panel rounded-2xl p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-sky-300 font-semibold">
                  Selected Zone ({selectedNode.type})
                </span>
                <h4 className="font-display font-bold text-base text-white">
                  {selectedNode.name}
                </h4>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${crowd.badge}`}
              >
                {selectedNode.isClosed
                  ? 'CLOSED'
                  : `${selectedNode.liveDensity}% → ${selectedNode.predictedDensity10m}%`}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{selectedNode.description}</p>

            <div className="flex flex-wrap gap-1.5">
              {selectedNode.amenities.map((a) => (
                <span
                  key={a}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300"
                >
                  {a}
                </span>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setRouteEndId(selectedNode.id)}
                className="flex-1 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition cursor-pointer"
              >
                Set as Destination
              </button>
              <button
                onClick={() => setRouteStartId(selectedNode.id)}
                className="px-3 py-2 rounded-xl bg-white/8 hover:bg-white/12 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                Set Start
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Baseline Comparison Table (Research & Decision Support Evidence) */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div>
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-400" />
              Live Routing Baseline Comparison (Shortest vs Current Crowd vs Predictive AI)
            </h3>
            <p className="text-xs text-slate-400">
              Evaluates the active origin-destination pair across all three algorithms in real time.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2 pr-4">Strategy</th>
                <th className="py-2 pr-4">Distance</th>
                <th className="py-2 pr-4">Est. Walk Time</th>
                <th className="py-2 pr-4">Crowd Exposure (+10m)</th>
                <th className="py-2 pr-4">Stairs</th>
                <th className="py-2">Accessibility Compliant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {[
                { label: 'Baseline 1: Shortest Distance', data: baselineComparison.shortest },
                { label: 'Baseline 2: Current Density Only', data: baselineComparison.currentCrowd },
                { label: 'Proposed: Predictive + Accessible AI', data: baselineComparison.predictive, highlight: true },
              ].map((row) => (
                <tr
                  key={row.label}
                  className={row.highlight ? 'bg-sky-500/10 text-white font-semibold' : 'text-slate-300'}
                >
                  <td className="py-2.5 pr-4">{row.label}</td>
                  <td className="py-2.5 pr-4">
                    {row.data?.unreachable ? 'Blocked' : `${row.data?.totalDistanceM} m`}
                  </td>
                  <td className="py-2.5 pr-4">
                    {row.data?.unreachable ? '—' : `${row.data?.estimatedWalkMin} min`}
                  </td>
                  <td className="py-2.5 pr-4">
                    {row.data?.unreachable ? '—' : `${row.data?.avgCrowdExposure}%`}
                  </td>
                  <td className="py-2.5 pr-4">{row.data?.stairsCount ?? 0}</td>
                  <td className="py-2.5">
                    {row.data?.accessibleCompliant ? (
                      <span className="text-emerald-400">Yes (Step-Free)</span>
                    ) : (
                      <span className="text-amber-400">No (Stairs)</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
