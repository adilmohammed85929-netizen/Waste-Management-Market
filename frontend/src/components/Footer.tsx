import React from 'react';
import { Link } from 'react-router-dom';
import { Recycle, MapPin, Mail, Phone } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#14532D] text-emerald-50 mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#198754] text-white">
                <Recycle className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                EcoCycle
              </span>
            </div>
            <p className="text-sm text-emerald-100/90 font-medium">
              &ldquo;Turn Your Waste Into Someone&apos;s Resource.&rdquo;
            </p>
            <p className="text-xs text-emerald-200/80 leading-relaxed">
              Connecting Bengaluru households, verified scrap collectors, and
              recycling enterprises for a circular, zero-landfill future.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
              Marketplace
            </h4>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li>
                <Link to="/marketplace" className="hover:text-white transition">
                  Browse Recyclables
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-white transition">
                  Impact Calculator &amp; Leaderboard
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Become a Partner Collector
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About EcoCycle
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact &amp; RWA Partnerships
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Resident &amp; Collector Login
                </Link>
              </li>
              <li>
                <Link to="/admin-login" className="hover:text-white transition">
                  Admin Control Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
              Bengaluru Hub
            </h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-emerald-300 shrink-0" />
                <span>
                  100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-300 shrink-0" />
                <span>+91 80 4123 9800</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-300 shrink-0" />
                <span>support@ecocycle.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-emerald-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200/75">
          <p>&copy; {new Date().getFullYear()} EcoCycle Community Waste Marketplace. Built for Circular India.</p>
          <p>Demonstration locations: Whitefield • Electronic City • Indiranagar • Jayanagar • Marathahalli</p>
        </div>
      </div>
    </footer>
  );
};
