import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Accessibility, CheckCircle2, Eye, Navigation, Type } from 'lucide-react';
import { ACCESSIBILITY_PROFILES } from '../data/stadiumData';
import { useStadium } from '../context/useStadium';

const FACILITIES_CHECKLIST = [
  'Wheelchair Accessible Routes (Elevators E1–E3 & Zero-Step Ramps)',
  'Accessible Washrooms (Block A North & Block C/D South-West)',
  'Reserved Wheelchair & Companion Seating Bays (Block D & Block A)',
  'Trained Support Staff & Escort Volunteers at Gate 4',
  'Tactile Paving & Braille Signage along Gate 3 Metro Skywalk',
];

export default function AccessibilityPage() {
  const navigate = useNavigate();
  const {
    accessibilityProfile,
    setAccessibilityProfile,
    largeText,
    setLargeText,
    highContrast,
    setHighContrast,
    focusNodeOnMap,
    setRouteStartId,
    setRouteMode,
  } = useStadium();

  const handleLaunchAccessibleRoute = () => {
    setRouteStartId('GATE_D');
    focusNodeOnMap('SEC_112', true);
    setRouteMode('predictive_accessible');
    navigate('/map');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <Accessibility className="w-6 h-6 text-indigo-400" />
          Accessibility-First Routing & Inclusive Support (SDG 10)
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Accessibility constraints actively shape route generation—eliminating stairs and
          prioritizing elevators and calm concourses.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Profile Selection */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="font-display font-bold text-base text-white">
            Select Visitor Accessibility Requirement
          </h3>
          <div className="space-y-2.5">
            {ACCESSIBILITY_PROFILES.map((prof) => {
              const active = accessibilityProfile === prof.id;
              return (
                <button
                  key={prof.id}
                  onClick={() => setAccessibilityProfile(prof.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer flex items-start justify-between gap-3 ${
                    active
                      ? 'bg-indigo-600/25 border-indigo-400 shadow-lg shadow-indigo-500/15'
                      : 'bg-slate-950/60 border-white/10 hover:border-indigo-400/35'
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-white">{prof.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{prof.description}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                      active
                        ? 'bg-indigo-500 text-white'
                        : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {active ? 'Active' : 'Select'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Verified Checklist + Display Toggles */}
        <div className="lg:col-span-5 space-y-5">
          {/* Verified Facilities Checklist matching mockup */}
          <div className="glass-panel rounded-2xl p-5 space-y-3.5">
            <h3 className="font-display font-bold text-base text-white">
              Stadium Inclusive Facilities (Demo)
            </h3>
            <div className="space-y-2.5">
              {FACILITIES_CHECKLIST.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950/55 border border-white/8"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-200 leading-relaxed">{item}</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleLaunchAccessibleRoute}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              Preview Step-Free Route (Gate 4 → Block D)
            </button>
          </div>

          {/* UI Display Controls */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">
              Interface Accessibility Controls
            </h3>

            <button
              onClick={() => setLargeText(!largeText)}
              className="w-full p-3 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-between cursor-pointer hover:border-sky-400/30"
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-white">
                <Type className="w-4 h-4 text-sky-400" />
                Large Text Mode
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  largeText ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {largeText ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              onClick={() => setHighContrast(!highContrast)}
              className="w-full p-3 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-between cursor-pointer hover:border-sky-400/30"
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-white">
                <Eye className="w-4 h-4 text-amber-400" />
                High Contrast Mode
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  highContrast ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {highContrast ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
