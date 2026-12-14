import React, { useEffect, useState } from 'react';
import { Award, Trophy, Megaphone, Recycle, Star, MapPin } from 'lucide-react';
import api from '../services/api';
import { Announcement, Campaign, User } from '../types';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ImpactCalculator } from '../components/ImpactCalculator';

export const CommunityPage: React.FC = () => {
  const [stats, setStats] = useState({
    totalKgRecycled: 0,
    co2PreventedKg: 0,
    totalValueInr: 0,
    residents: 0,
    collectors: 0,
  });
  const [topResidents, setTopResidents] = useState<User[]>([]);
  const [topCollectors, setTopCollectors] = useState<User[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/community/public-stats'),
      api.get('/users/leaderboard'),
    ])
      .then(([pub, lb]) => {
        if (pub.data.stats) setStats(pub.data.stats);
        setAnnouncements(pub.data.announcements || []);
        setCampaigns(pub.data.campaigns || []);
        setTopResidents(lb.data.topResidents || []);
        setTopCollectors(lb.data.topCollectors || []);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <div className="bg-gradient-to-r from-[#14532D] to-[#198754] text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
              Community Impact &amp; Leaderboard
            </h1>
            <p className="text-emerald-100 mt-1.5 text-sm sm:text-base">
              Celebrating Bengaluru&apos;s top recycling champions, drives, and
              real environmental impact.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 backdrop-blur px-6 py-4 border border-white/20">
            <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold flex items-center gap-1.5">
              <Recycle className="h-4 w-4" />
              Total Community Recycled
            </p>
            <p className="font-display text-3xl sm:text-4xl font-extrabold mt-1">
              {stats.totalKgRecycled.toLocaleString('en-IN')} kg
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8 flex-1 space-y-10">
        <ImpactCalculator />

        {/* Leaderboards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="eco-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1F2937] flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#198754]" />
              Top Resident Champions (EcoPoints)
            </h2>
            <div className="divide-y divide-slate-100">
              {topResidents.map((r, idx) => (
                <div
                  key={r._id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-extrabold ${
                        idx < 3
                          ? 'bg-[#198754] text-white'
                          : 'bg-[#DCFCE7] text-[#14532D]'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1F2937] truncate">
                        {r.name}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#198754]" />
                        {r.address?.area || 'Bengaluru'} • {r.totalKgRecycled} kg
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#14532D] shrink-0">
                    {r.rewardPoints} pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="eco-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1F2937] flex items-center gap-2">
              <Award className="h-5 w-5 text-[#198754]" />
              Top Verified Collectors &amp; Recyclers
            </h2>
            <div className="divide-y divide-slate-100">
              {topCollectors.map((c, idx) => (
                <div
                  key={c._id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-extrabold ${
                        idx < 3
                          ? 'bg-[#14532D] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1F2937] truncate">
                        {c.companyName || c.name}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Star className="h-3 w-3 text-amber-500 fill-amber-400" />
                        {c.averageRating || 4.8} • {c.address?.area || 'Bengaluru'}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-[#198754] shrink-0">
                    {c.totalKgRecycled} kg
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Announcements & Campaigns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="eco-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1F2937] flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-[#198754]" />
              Latest Community Announcements
            </h2>
            <div className="space-y-3">
              {announcements.map((a) => (
                <div
                  key={a._id}
                  className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#14532D]">
                      {a.category}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(a.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[#1F2937] mt-1.5">
                    {a.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">{a.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="eco-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1F2937]">
              City Recycling Campaigns
            </h2>
            <div className="space-y-4">
              {campaigns.map((c) => {
                const pct = Math.min(
                  100,
                  Math.round((c.collectedKg / Math.max(1, c.targetKg)) * 100)
                );
                return (
                  <div
                    key={c._id}
                    className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-4 space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-sm text-[#1F2937]">
                        {c.title}
                      </h4>
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{c.description}</p>
                    <div className="w-full h-2.5 bg-emerald-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#198754]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 font-medium">
                      <span>
                        {c.collectedKg} / {c.targetKg} kg
                      </span>
                      <span>{c.location}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
