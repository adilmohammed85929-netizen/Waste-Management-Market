import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Recycle,
  Truck,
  ShieldCheck,
  Leaf,
  IndianRupee,
  MapPin,
  Sparkles,
  Megaphone,
  Award,
} from 'lucide-react';
import api from '../services/api';
import {
  Announcement,
  Campaign,
  WASTE_CATEGORIES,
  WasteListing,
  resolveListingImage,
} from '../types';
import { ImpactCalculator } from '../components/ImpactCalculator';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const LandingPage: React.FC = () => {
  const [stats, setStats] = useState({
    totalKgRecycled: 0,
    totalValueInr: 0,
    activeListings: 0,
    residents: 0,
    collectors: 0,
    co2PreventedKg: 0,
  });
  const [featuredListings, setFeaturedListings] = useState<WasteListing[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/community/public-stats'),
      api.get('/listings?limit=6'),
    ])
      .then(([pubRes, listRes]) => {
        if (pubRes.data?.stats) setStats(pubRes.data.stats);
        if (pubRes.data?.announcements)
          setAnnouncements(pubRes.data.announcements);
        if (pubRes.data?.campaigns) setCampaigns(pubRes.data.campaigns);
        if (listRes.data?.listings) setFeaturedListings(listRes.data.listings);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#14532D] via-[#198754] to-emerald-700 text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-4 py-1.5 text-xs font-semibold text-[#DCFCE7] border border-white/20">
                <Sparkles className="h-3.5 w-3.5" />
                Bengaluru&apos;s Circular Economy Marketplace
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Turn Your Waste Into Someone&apos;s Resource.
              </h1>
              <p className="text-base sm:text-lg text-emerald-50/90 max-w-2xl leading-relaxed">
                EcoCycle connects households, verified waste collectors, and
                recycling companies across India. Sell sorted recyclables in
                kilograms, schedule doorstep pickups, earn ₹ &amp; EcoPoints, and
                measure your real climate impact.
              </p>

              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#14532D] shadow-lg hover:bg-[#DCFCE7] transition"
                >
                  Explore Marketplace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#14532D]/60 border border-white/30 px-6 py-3.5 text-sm font-bold text-white hover:bg-[#14532D] transition"
                >
                  Start Selling or Collecting
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/15">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold">
                    {stats.totalKgRecycled.toLocaleString('en-IN')} kg
                  </p>
                  <p className="text-xs text-emerald-100">Waste Recycled</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold">
                    {stats.co2PreventedKg.toLocaleString('en-IN')} kg
                  </p>
                  <p className="text-xs text-emerald-100">CO₂ Prevented</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold">
                    {stats.activeListings}
                  </p>
                  <p className="text-xs text-emerald-100">Active Listings</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold">
                    ₹{stats.totalValueInr.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-emerald-100">Value Exchanged</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6 shadow-2xl animate-float-slow">
                <svg
                  viewBox="0 0 460 360"
                  className="w-full h-auto rounded-2xl bg-[#DCFCE7]"
                  fill="none"
                >
                  <circle cx="380" cy="70" r="55" fill="#86EFAC" opacity="0.55" />
                  <circle cx="80" cy="300" r="65" fill="#198754" opacity="0.18" />
                  <rect
                    x="55"
                    y="60"
                    width="350"
                    height="240"
                    rx="24"
                    fill="#FFFFFF"
                    stroke="#198754"
                    strokeWidth="3"
                  />
                  <circle cx="230" cy="165" r="64" fill="#DCFCE7" />
                  <path
                    d="M202 152 L230 122 L258 152 M254 182 L230 208 L206 182"
                    stroke="#198754"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="85" y="250" width="90" height="26" rx="13" fill="#DCFCE7" />
                  <text
                    x="130"
                    y="267"
                    textAnchor="middle"
                    fill="#14532D"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                  >
                    1. LIST WASTE
                  </text>
                  <rect x="185" y="250" width="90" height="26" rx="13" fill="#198754" />
                  <text
                    x="230"
                    y="267"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                  >
                    2. PICKUP
                  </text>
                  <rect x="285" y="250" width="90" height="26" rx="13" fill="#14532D" />
                  <text
                    x="330"
                    y="267"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                  >
                    3. EARN ₹
                  </text>
                </svg>

                <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-white/15 px-2.5 py-2">
                    <p className="text-xs font-bold">{stats.residents}+</p>
                    <p className="text-[11px] text-emerald-100">Residents</p>
                  </div>
                  <div className="rounded-xl bg-white/15 px-2.5 py-2">
                    <p className="text-xs font-bold">{stats.collectors}+</p>
                    <p className="text-[11px] text-emerald-100">Collectors</p>
                  </div>
                  <div className="rounded-xl bg-white/15 px-2.5 py-2">
                    <p className="text-xs font-bold">6 Hubs</p>
                    <p className="text-[11px] text-emerald-100">Bengaluru</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-bold text-[#14532D] mb-3">
            Built for Every Stakeholder
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">
            One Circular Marketplace, Three Connected Roles
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="eco-card-hover p-7 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-[#DCFCE7] text-[#198754] flex items-center justify-center">
              <Recycle className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#1F2937]">
              Residents &amp; Waste Sellers
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              List sorted plastic, cardboard, metal, or e-waste with photos and
              expected price in ₹. Accept collector pickup slots and earn
              EcoPoints for every kilogram recycled.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#198754] hover:text-[#14532D]"
            >
              Join as Resident <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="eco-card-hover p-7 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-[#DCFCE7] text-[#198754] flex items-center justify-center">
              <Truck className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#1F2937]">
              Collectors &amp; Recycling Companies
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Discover verified recyclable lots across Whitefield, Indiranagar,
              Jayanagar, and Electronic City. Schedule pickups or drop-offs and
              track collection pipelines seamlessly.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#198754] hover:text-[#14532D]"
            >
              Join as Collector <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="eco-card-hover p-7 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-[#DCFCE7] text-[#198754] flex items-center justify-center">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#1F2937]">
              Community Administrators
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Verify listings, moderate community accounts, monitor city-wide
              recycling analytics, launch local drives, and measure CO₂ saved.
            </p>
            <Link
              to="/admin-login"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#198754] hover:text-[#14532D]"
            >
              Admin Portal <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="bg-white border-y border-emerald-100/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#14532D] mb-2">
                Live Marketplace
              </span>
              <h2 className="font-display text-3xl font-bold text-[#1F2937]">
                Fresh Recyclables in Bengaluru
              </h2>
            </div>
            <Link to="/marketplace" className="btn-primary">
              View All Listings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredListings.map((item) => (
              <Link
                key={item._id}
                to={`/marketplace/${item._id}`}
                className="eco-card-hover overflow-hidden flex flex-col"
              >
                <div className="relative h-48 bg-[#DCFCE7]/40 overflow-hidden">
                  <img
                    src={resolveListingImage(item.image, item.category)}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#14532D] shadow-sm">
                    {item.category}
                  </span>
                  {item.isDemo && (
                    <span className="absolute top-3 right-3 rounded-full bg-[#14532D]/85 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      Demo Data
                    </span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#1F2937] line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#198754]" />
                      {item.location}, Bengaluru
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div>
                      <span className="text-xs text-slate-500 block">
                        Quantity
                      </span>
                      <span className="text-sm font-bold text-[#1F2937]">
                        {item.quantity} kg
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-500 block">
                        Expected
                      </span>
                      <span className="inline-flex items-center font-display text-lg font-extrabold text-[#198754]">
                        <IndianRupee className="h-4 w-4" />
                        {item.price}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937] mb-6 text-center">
          Accepted Recyclable Categories
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          {WASTE_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/marketplace?category=${encodeURIComponent(cat)}`}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-[#14532D] shadow-xs hover:bg-[#198754] hover:text-white transition"
            >
              <Leaf className="h-3.5 w-3.5" />
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Impact Calculator */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 w-full">
        <ImpactCalculator />
      </section>

      {/* Community Drives & Announcements */}
      {(campaigns.length > 0 || announcements.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="eco-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#1F2937] flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-[#198754]" />
                  Community Announcements
                </h3>
                <Link
                  to="/community"
                  className="text-xs font-bold text-[#198754] hover:underline"
                >
                  View Impact Hub
                </Link>
              </div>
              <div className="space-y-3">
                {announcements.slice(0, 3).map((a) => (
                  <div
                    key={a._id}
                    className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-4"
                  >
                    <span className="inline-block rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#14532D] mb-1">
                      {a.category}
                    </span>
                    <h4 className="font-semibold text-sm text-[#1F2937]">
                      {a.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">{a.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="eco-card p-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-[#1F2937] flex items-center gap-2">
                <Award className="h-5 w-5 text-[#198754]" />
                Active Bengaluru Recycling Drives
              </h3>
              <div className="space-y-4">
                {campaigns.slice(0, 3).map((c) => {
                  const pct = Math.min(
                    100,
                    Math.round((c.collectedKg / Math.max(1, c.targetKg)) * 100)
                  );
                  return (
                    <div
                      key={c._id}
                      className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-sm text-[#1F2937]">
                          {c.title}
                        </h4>
                        <span className="text-xs font-bold text-[#198754]">
                          {c.location}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{c.description}</p>
                      <div className="w-full h-2 rounded-full bg-emerald-100 overflow-hidden">
                        <div
                          className="h-full bg-[#198754] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                        <span>{c.collectedKg} kg collected</span>
                        <span>Target: {c.targetKg} kg ({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};
