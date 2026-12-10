import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, Car, Leaf, MapPin, Navigation, TrainFront } from 'lucide-react';
import { TRANSIT_DATA } from '../data/stadiumData';
import { useStadium } from '../context/useStadium';

export default function TransportPage() {
  const navigate = useNavigate();
  const { focusNodeOnMap } = useStadium();
  const [tab, setTab] = useState('metro'); // 'metro' | 'bus' | 'parking'

  const handleViewRoute = (nodeId) => {
    focusNodeOnMap(nodeId, true);
    navigate('/map');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <TrainFront className="w-6 h-6 text-sky-400" />
            Transport & Sustainable Mobility
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Grounded in cleaned Ahmedabad AMTS / AJL GTFS transit stops & Motera Metro Skywalk
            links.
          </p>
        </div>

        {/* Tabs matching mockup */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-white/10 self-start">
          {[
            { id: 'metro', label: 'Metro', icon: TrainFront },
            { id: 'bus', label: 'Bus (GTFS)', icon: Bus },
            { id: 'parking', label: 'Parking', icon: Car },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                tab === id
                  ? 'bg-sky-600 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'metro' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TRANSIT_DATA.metro.map((m) => (
            <div key={m.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-[11px] font-semibold text-sky-300">
                    Metro Rail
                  </span>
                  <span className="text-xs font-semibold text-emerald-400">{m.status}</span>
                </div>
                <h3 className="font-display font-bold text-lg text-white">{m.name}</h3>
                <p className="text-xs text-slate-300">{m.notes}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <div className="text-xs text-slate-300">
                  <strong className="text-white">{m.distanceKm} km</strong> • {m.walkMin} min walk •
                  Every {m.frequencyMin} min
                </div>
                <button
                  onClick={() => handleViewRoute(m.linkedGateId)}
                  className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  View Route →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'bus' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Nearby GTFS Stops */}
          <div className="lg:col-span-6 glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">
              Nearest Verified Bus Stops (within 1 km)
            </h3>
            <div className="space-y-2.5">
              {TRANSIT_DATA.nearbyStops.map((stop) => (
                <div
                  key={stop.stopId}
                  className="p-3 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-sky-400" />
                      {stop.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      ID: {stop.stopId} • {stop.agency} • {stop.distanceKm} km ({stop.walkMin} min
                      walk)
                    </p>
                  </div>
                  <button
                    onClick={() => handleViewRoute(stop.linkedGateId)}
                    className="px-3 py-1.5 rounded-lg bg-sky-600/80 hover:bg-sky-500 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Gate Route
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* High-Frequency GTFS Routes */}
          <div className="lg:col-span-6 glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">
              High-Frequency AMTS / AJL Routes Serving Stadium
            </h3>
            <div className="space-y-2.5">
              {TRANSIT_DATA.nearbyRoutes.map((r) => (
                <div
                  key={r.routeId}
                  className="p-3 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-500/25 border border-indigo-400/35 text-xs font-bold text-indigo-200 shrink-0">
                      {r.shortName}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{r.longName}</p>
                      <p className="text-[11px] text-slate-400">{r.agency} Transit Feed</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-300 shrink-0">
                    {r.dailyTrips} trips/day
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'parking' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TRANSIT_DATA.parkingZones.map((p) => (
            <div key={p.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-300">Zone {p.id}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] text-emerald-300 font-semibold">
                    {p.status}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-white mt-1.5">{p.name}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  {p.distanceKm} km from entry • {p.accessibleSpots} accessible bays
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Available Spots</span>
                  <span className="font-semibold text-white">
                    {p.spotsAvailable} / {p.totalSpots}
                  </span>
                </div>
                <button
                  onClick={() => handleViewRoute(p.linkedGateId)}
                  className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition cursor-pointer"
                >
                  Navigate to {p.id} →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sustainability / Eco-Impact Extension Card */}
      <section className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
            <Leaf className="w-4 h-4 text-emerald-400" />
            Illustrative Eco-Mobility Comparison (SDG 11 & SDG 13)
          </h3>
          <span className="text-[11px] text-slate-400">
            Estimated relative emission factors — encourages public transit over solo cars
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {TRANSIT_DATA.ecoComparison.map((item) => (
            <div
              key={item.mode}
              className={`p-3.5 rounded-xl border ${
                item.recommended
                  ? 'bg-emerald-500/10 border-emerald-400/25'
                  : 'bg-rose-500/10 border-rose-400/25'
              }`}
            >
              <p className="text-xs font-bold text-white">{item.mode}</p>
              <p className="font-display text-lg font-extrabold text-slate-100 mt-1">
                ~{item.gCo2PerKm} g CO₂/km
              </p>
              <span
                className={`inline-block mt-1 text-[11px] font-semibold ${
                  item.recommended ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {item.badge}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
