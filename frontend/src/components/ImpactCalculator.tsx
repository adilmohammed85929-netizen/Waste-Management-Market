import React, { useState } from 'react';
import { Leaf, Droplets, Trees, IndianRupee } from 'lucide-react';
import { WASTE_CATEGORIES, WasteCategory } from '../types';

const IMPACT_FACTORS: Record<
  WasteCategory,
  { co2: number; water: number; pricePerKg: number }
> = {
  Plastic: { co2: 2.5, water: 24, pricePerKg: 20 },
  'Paper and Cardboard': { co2: 1.4, water: 30, pricePerKg: 14 },
  Glass: { co2: 0.6, water: 8, pricePerKg: 10 },
  'Metal and Aluminium': { co2: 8.5, water: 40, pricePerKg: 110 },
  'Electronic Waste': { co2: 12.0, water: 55, pricePerKg: 140 },
  'Textile and Clothing': { co2: 3.6, water: 65, pricePerKg: 22 },
  'Organic Waste': { co2: 0.9, water: 12, pricePerKg: 5 },
  'Used Batteries': { co2: 6.0, water: 35, pricePerKg: 80 },
  'Other Recyclable Materials': { co2: 1.5, water: 18, pricePerKg: 16 },
};

export const ImpactCalculator: React.FC = () => {
  const [category, setCategory] = useState<WasteCategory>('Plastic');
  const [weightKg, setWeightKg] = useState<number>(25);

  const factor = IMPACT_FACTORS[category];
  const co2Saved = (weightKg * factor.co2).toFixed(1);
  const waterSaved = Math.round(weightKg * factor.water);
  const treesEquivalent = (weightKg / 18).toFixed(1);
  const estValue = Math.round(weightKg * factor.pricePerKg);

  return (
    <div className="eco-card p-6 sm:p-8 bg-gradient-to-br from-white to-[#DCFCE7]/35">
      <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center">
        <div className="flex-1 space-y-4 w-full">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#14532D]">
            <Leaf className="h-3.5 w-3.5" />
            Waste Recycling Impact Calculator
          </div>
          <h3 className="font-display text-2xl font-bold text-[#1F2937]">
            Estimate Your Environmental &amp; Cash Impact
          </h3>
          <p className="text-sm text-slate-600">
            Select a recyclable material and enter its weight in kilograms to
            estimate carbon savings, water conservation, and market payout in ₹.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Waste Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WasteCategory)}
                className="eco-input"
              >
                {WASTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quantity: <span className="text-[#198754] font-bold">{weightKg} kg</span>
              </label>
              <input
                type="range"
                min={1}
                max={200}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full accent-[#198754] mt-2"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>1 kg</span>
                <span>100 kg</span>
                <span>200 kg</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 w-full lg:w-[400px] shrink-0">
          <div className="rounded-2xl bg-white p-4 border border-emerald-100 shadow-sm">
            <div className="flex items-center gap-2 text-[#198754] text-xs font-semibold">
              <Leaf className="h-4 w-4" />
              CO₂ Prevented
            </div>
            <p className="font-display text-2xl font-extrabold text-[#14532D] mt-1.5">
              {co2Saved} kg
            </p>
          </div>
          <div className="rounded-2xl bg-white p-4 border border-emerald-100 shadow-sm">
            <div className="flex items-center gap-2 text-sky-600 text-xs font-semibold">
              <Droplets className="h-4 w-4" />
              Water Saved
            </div>
            <p className="font-display text-2xl font-extrabold text-[#1F2937] mt-1.5">
              {waterSaved.toLocaleString('en-IN')} L
            </p>
          </div>
          <div className="rounded-2xl bg-white p-4 border border-emerald-100 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
              <Trees className="h-4 w-4" />
              Trees Equivalent
            </div>
            <p className="font-display text-2xl font-extrabold text-[#1F2937] mt-1.5">
              {treesEquivalent}
            </p>
          </div>
          <div className="rounded-2xl bg-[#198754] p-4 text-white shadow-sm">
            <div className="flex items-center gap-1.5 text-emerald-100 text-xs font-semibold">
              <IndianRupee className="h-4 w-4" />
              Est. Value
            </div>
            <p className="font-display text-2xl font-extrabold mt-1.5">
              ₹{estValue.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
