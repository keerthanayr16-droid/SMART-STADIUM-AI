import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  Baby,
  DoorOpen,
  Flame,
  HeartPulse,
  Navigation,
  Shield,
} from 'lucide-react';
import { EMERGENCY_ITEMS } from '../data/stadiumData';
import { useStadium } from '../context/useStadium';

const ICON_MAP = {
  EM_MED: HeartPulse,
  EM_EXIT: DoorOpen,
  EM_SEC: Shield,
  EM_CHILD: Baby,
  EM_FIRE: Flame,
};

export default function EmergencyPage() {
  const navigate = useNavigate();
  const { focusNodeOnMap, setRouteMode } = useStadium();
  const [selectedId, setSelectedId] = useState('EM_MED');

  const activeItem = EMERGENCY_ITEMS.find((e) => e.id === selectedId) || EMERGENCY_ITEMS[0];

  const handleEmergencyRoute = (nodeId) => {
    setRouteMode('predictive_accessible');
    focusNodeOnMap(nodeId, true);
    navigate('/map');
  };

  return (
    <div className="space-y-5">
      {/* Safety Disclaimer Banner */}
      <div className="rounded-2xl p-4 bg-rose-950/50 border border-rose-500/40 flex items-start gap-3">
        <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <h2 className="font-display font-bold text-lg text-white">
            Emergency Support & Dynamic Evacuation Routing
          </h2>
          <p className="text-xs text-rose-200/90 mt-0.5">
            SIMULATED DEMO PROTOTYPE — DO NOT USE FOR REAL EMERGENCIES. Procedures below use
            verified local templates rather than AI-generated guesses.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Emergency Quick Buttons */}
        <div className="lg:col-span-5 space-y-3">
          {EMERGENCY_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.id] || AlertOctagon;
            const active = selectedId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer flex items-center gap-3.5 ${
                  active
                    ? 'bg-rose-600/25 border-rose-400 shadow-lg shadow-rose-500/15'
                    : 'glass-card hover:border-rose-400/40'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-rose-500/20 border border-rose-400/35 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-rose-300" />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-base text-white">{item.title}</p>
                  <p className="text-xs text-slate-400 truncate">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Procedure & Route Action */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/35 text-xs font-semibold text-rose-200">
                Verified Local Protocol
              </span>
              <span className="text-xs text-slate-300 font-medium">
                {activeItem.simulatedHelpline}
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-white">{activeItem.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{activeItem.subtitle}</p>
            </div>

            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Action Steps
              </p>
              {activeItem.steps.map((step, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-950/65 border border-white/10 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-rose-500/25 text-rose-200 text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-sm text-slate-200 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-3 border-t border-white/10">
            <button
              onClick={() => handleEmergencyRoute(activeItem.targetNodeId)}
              className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              Route to Primary Safe Zone (Crowd-Aware)
            </button>
            <button
              onClick={() => handleEmergencyRoute(activeItem.altNodeId)}
              className="py-3 px-4 rounded-xl bg-white/8 hover:bg-white/14 text-slate-200 text-xs font-semibold transition cursor-pointer"
            >
              Alternate Route
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
