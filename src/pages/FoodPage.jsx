import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Search, Star, Utensils } from 'lucide-react';
import { FOOD_STALLS } from '../data/stadiumData';
import { useStadium } from '../context/useStadium';

const CATEGORIES = ['All', 'Vegetarian', 'Snacks', 'Meals', 'Beverages'];

export default function FoodPage() {
  const navigate = useNavigate();
  const { focusNodeOnMap } = useStadium();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = FOOD_STALLS.filter((stall) => {
    const matchCat =
      category === 'All' ||
      stall.category === category ||
      stall.dietary.includes(category);
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      stall.name.toLowerCase().includes(q) ||
      stall.popularItem.toLowerCase().includes(q) ||
      stall.items.some((i) => i.toLowerCase().includes(q));
    return matchCat && matchText;
  });

  const handleNavigateStall = (zoneId) => {
    focusNodeOnMap(zoneId, true);
    navigate('/map');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Utensils className="w-6 h-6 text-amber-400" />
            Food & Stalls
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Local stadium food directory with live simulated wait times and step-free directions.
          </p>
        </div>
      </div>

      {/* Search + Category Pills */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food items (e.g. Dosa, Pizza, Vegetarian, Cold Drinks)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/75 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                category === cat
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-slate-900/75 text-slate-300 border border-white/10 hover:border-sky-400/30'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Food Cards Grid matching mockup */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((stall) => (
          <div
            key={stall.id}
            className="glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stall.accent} border border-white/15 flex items-center justify-center text-3xl shrink-0 shadow-inner`}
              >
                {stall.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                    {stall.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {stall.rating}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-white mt-1.5 truncate">
                  {stall.name}
                </h3>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span className="truncate">{stall.locationLabel}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {stall.items.map((item) => (
                <span
                  key={item}
                  className="text-[11px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-display font-bold text-base text-white">
                  ₹{stall.priceInr}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <Clock className="w-3.5 h-3.5" />
                  {stall.waitMin} min
                </span>
              </div>
              <button
                onClick={() => handleNavigateStall(stall.zoneId)}
                className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition cursor-pointer"
              >
                Navigate →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
