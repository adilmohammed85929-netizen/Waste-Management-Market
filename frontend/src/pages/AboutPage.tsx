import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Globe2, Users, ShieldCheck, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 flex-1 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-block rounded-full bg-[#DCFCE7] px-4 py-1 text-xs font-bold text-[#14532D]">
            Our Mission
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#1F2937]">
            Turn Your Waste Into Someone&apos;s Resource.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            EcoCycle is an environmental technology marketplace founded in
            Bengaluru to solve urban dry-waste leakage. By giving households
            transparent pricing in ₹ and verified doorstep pickup slots, we turn
            recyclables into steady income and clean industrial feedstock.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="eco-card p-6 space-y-3">
            <Globe2 className="h-8 w-8 text-[#198754]" />
            <h3 className="font-display text-lg font-bold">Zero-Landfill Cities</h3>
            <p className="text-sm text-slate-600">
              Every kilogram diverted from mixed municipal landfills cuts methane
              and recovers clean PET, paper, aluminium, and e-waste.
            </p>
          </div>
          <div className="eco-card p-6 space-y-3">
            <Users className="h-8 w-8 text-[#198754]" />
            <h3 className="font-display text-lg font-bold">Empowering Collectors</h3>
            <p className="text-sm text-slate-600">
              Local scrap aggregators and authorized recycling firms get predictable
              route planning across Whitefield, Indiranagar, and Electronic City.
            </p>
          </div>
          <div className="eco-card p-6 space-y-3">
            <ShieldCheck className="h-8 w-8 text-[#198754]" />
            <h3 className="font-display text-lg font-bold">Verified Transparency</h3>
            <p className="text-sm text-slate-600">
              Community administrators audit listings, track collection statuses,
              and publish verified environmental impact metrics.
            </p>
          </div>
        </div>

        <div className="eco-card p-8 bg-gradient-to-r from-[#14532D] to-[#198754] text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Leaf className="h-6 w-6" />
              Ready to Recycle Smarter?
            </h2>
            <p className="text-sm text-emerald-100">
              Join hundreds of Bengaluru residents and verified collectors today.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#14532D] hover:bg-[#DCFCE7] transition shrink-0"
          >
            Create Account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
};
