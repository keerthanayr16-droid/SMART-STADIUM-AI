import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  SlidersHorizontal,
  TrendingUp,
  Users,
} from 'lucide-react';
import { SCENARIOS } from '../data/stadiumData';
import { getCrowdLevel } from '../engine/stadiumEngine';
import { useStadium } from '../context/useStadium';
import { CrowdTimelineChart, OccupancyGauge } from '../components/CrowdChart';

export default function CrowdPage() {
  const navigate = useNavigate();
  const { stadiumState, scenarioId, setScenarioId, focusNodeOnMap } = useStadium();

  const rec = stadiumState.recommendedGate;
  const worst = stadiumState.mostCongestedGate;

  const handleViewBestRoute = () => {
    if (rec) {
      focusNodeOnMap(rec.id, true);
      navigate('/map');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-sky-400" />
            Predictive Crowd Intelligence
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Deterministic inflow/outflow modeling forecasts +10 minute gate congestion without LLM
            guesswork.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-xs font-semibold text-emerald-300 self-start">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Deterministic Engine • Live Sim
        </span>
      </div>

      {/* What-If Scenario Simulator */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-sky-400" />
            What-If Scenario Simulator
          </h3>
          <span className="text-[11px] text-slate-400">
            Click a scenario to test dynamic prediction & rerouting
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {SCENARIOS.map((sc) => {
            const active = scenarioId === sc.id;
            return (
              <button
                key={sc.id}
                onClick={() => setScenarioId(sc.id)}
                className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                  active
                    ? 'bg-sky-600/25 border-sky-400 shadow-lg shadow-sky-500/15'
                    : 'bg-slate-900/60 border-white/10 hover:border-sky-400/30'
                }`}
              >
                <p className={`text-xs font-bold ${active ? 'text-sky-200' : 'text-white'}`}>
                  {sc.label}
                </p>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">{sc.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Grid: Gate Breakdown + Overview Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Gate-by-Gate Current vs +10 Min Prediction */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              Gate Occupancy: Current vs +10 Min Forecast
            </h3>
            <span className="text-[11px] text-slate-400">Formula: C + 0.45×(In - Out)</span>
          </div>

          <div className="space-y-4">
            {stadiumState.gates.map((gate) => {
              const liveLvl = getCrowdLevel(gate.liveDensity);
              const predLvl = getCrowdLevel(gate.predictedDensity10m);
              return (
                <div
                  key={gate.id}
                  className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm font-bold text-white">{gate.name}</p>
                      <p className="text-[11px] text-slate-400">
                        Inflow: {gate.liveInflow}/min • Outflow: {gate.liveOutflow}/min •{' '}
                        {gate.accessible ? '♿ Step-Free' : '⚠️ Stairs'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          gate.isClosed
                            ? 'bg-rose-600/30 text-rose-200 border-rose-500'
                            : predLvl.badge
                        }`}
                      >
                        {gate.isClosed
                          ? 'CLOSED'
                          : `${gate.liveDensity}% → ${gate.predictedDensity10m}% (+10m)`}
                      </span>
                    </div>
                  </div>

                  {/* Dual Progress Bars */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="w-16 text-slate-400">Current</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${gate.liveDensity}%`,
                            backgroundColor: liveLvl.color,
                          }}
                        />
                      </div>
                      <span className="w-9 text-right font-semibold text-slate-200">
                        {gate.liveDensity}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="w-16 text-sky-300">+10 min</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${gate.predictedDensity10m}%`,
                            backgroundColor: predLvl.color,
                          }}
                        />
                      </div>
                      <span className="w-9 text-right font-semibold text-sky-200">
                        {gate.predictedDensity10m}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Recommendation + Radial + Timeline */}
        <div className="lg:col-span-5 space-y-5">
          {/* Explainable AI Recommendation */}
          <div className="glass-panel rounded-2xl p-5 border-emerald-400/25 bg-gradient-to-br from-emerald-950/35 to-slate-950/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Explainable AI Recommendation
              </span>
            </div>
            <h4 className="font-display text-xl font-bold text-white">
              Redirect to {rec?.name}
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li>
                • Predicted +10 min density is <strong>{rec?.predictedDensity10m}%</strong> vs{' '}
                {worst?.shortName} (
                {worst?.isClosed ? 'CLOSED' : `${worst?.predictedDensity10m}%`}).
              </li>
              <li>• Net inflow rate is balanced ({rec?.liveInflow - rec?.liveOutflow} visitors/min).</li>
              <li>
                • {rec?.accessible ? 'Supports wheelchair ramps & elevator access.' : 'Standard entry.'}
              </li>
            </ul>
            <button
              onClick={handleViewBestRoute}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              View Crowd-Aware Route on Map <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Radial & Timeline */}
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" />
                Stadium Occupancy Curve
              </h3>
              {worst?.predictedDensity10m >= 80 && (
                <span className="inline-flex items-center gap-1 text-[11px] text-amber-300 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Peak Alert
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <OccupancyGauge percentage={stadiumState.overallOccupancy} />
              <div className="flex-1 w-full">
                <CrowdTimelineChart
                  boost={scenarioId === 'surge' ? 12 : scenarioId === 'heavy_rain' ? 6 : 0}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
