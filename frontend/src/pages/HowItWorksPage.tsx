import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  ShieldCheck,
  CalendarClock,
  Truck,
  IndianRupee,
  ArrowRight,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

const STEPS = [
  {
    step: '01',
    title: 'Sort & List Your Recyclables',
    desc: 'Residents upload a photo, select one of 9 waste categories, enter weight in kg and expected price in ₹, and choose available pickup dates.',
    icon: <Camera className="h-6 w-6" />,
  },
  {
    step: '02',
    title: 'Admin Quality Verification',
    desc: 'Community Administrators review new listings to ensure safe handling guidelines and authentic neighborhood locations.',
    icon: <ShieldCheck className="h-6 w-6" />,
  },
  {
    step: '03',
    title: 'Collector Requests & Scheduling',
    desc: 'Verified collectors and recycling companies browse the marketplace, choose Pickup or Drop-off, and propose a date and time slot.',
    icon: <CalendarClock className="h-6 w-6" />,
  },
  {
    step: '04',
    title: 'Doorstep Pickup Tracking',
    desc: 'Track the status seamlessly: Pending → Accepted → Scheduled → Picked Up → Completed.',
    icon: <Truck className="h-6 w-6" />,
  },
  {
    step: '05',
    title: 'Instant Payout & EcoPoints',
    desc: 'Once completed, the transaction is logged in ₹, the resident receives EcoPoints, and both parties can rate each other.',
    icon: <IndianRupee className="h-6 w-6" />,
  },
];

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 flex-1 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-bold text-[#14532D]">
            Step-by-Step Guide
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F2937]">
            How EcoCycle Works
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            From household sorting to certified recycling in five simple,
            transparent steps.
          </p>
        </div>

        <div className="space-y-4">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="eco-card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5"
            >
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-display text-2xl font-extrabold text-emerald-300">
                  {s.step}
                </span>
                <div className="h-12 w-12 rounded-2xl bg-[#DCFCE7] text-[#198754] flex items-center justify-center">
                  {s.icon}
                </div>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#1F2937]">
                  {s.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link to="/marketplace" className="btn-primary px-8 py-3.5">
            Explore Live Marketplace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
};
