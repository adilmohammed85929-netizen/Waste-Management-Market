import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  IndianRupee,
  Weight,
  Star,
  Truck,
  Phone,
  CheckCircle2,
  Leaf,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  TIME_SLOTS,
  User,
  WasteListing,
  resolveListingImage,
} from '../types';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { StatusBadge } from '../components/StatusBadge';

export const ListingDetailsPage: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [listing, setListing] = useState<WasteListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [requestCount, setRequestCount] = useState(0);

  // Request Form State
  const [collectionType, setCollectionType] = useState<'Pickup' | 'Drop-off'>(
    'Pickup'
  );
  const [scheduledDate, setScheduledDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [offeredPrice, setOfferedPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/listings/${id}`)
      .then((res) => {
        setListing(res.data.listing);
        setRequestCount(res.data.requestCount || 0);
        setOfferedPrice(String(res.data.listing.price));
        if (res.data.listing.availableDates?.length > 0) {
          setScheduledDate(res.data.listing.availableDates[0]);
        }
      })
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id]);

  const isCollector =
    user?.role === 'collector' || user?.role === 'recycling_company';

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;
    setSubmitting(true);
    try {
      await api.post('/collections', {
        listingId: listing._id,
        collectionType,
        scheduledDate,
        timeSlot,
        offeredPrice: Number(offeredPrice),
        notes,
      });
      showToast('Collection request sent to the resident!', 'success');
      navigate('/dashboard/collector');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="mx-auto max-w-5xl p-8 text-center text-slate-500">
          Loading listing details...
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="mx-auto max-w-3xl p-12 text-center space-y-4">
          <h2 className="font-display text-2xl font-bold">Listing not found</h2>
          <Link to="/marketplace" className="btn-primary">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const seller = listing.sellerId as User;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <div className="mx-auto max-w-6xl w-full px-4 py-8 sm:px-6 lg:px-8 flex-1 space-y-6">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#198754] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="eco-card overflow-hidden">
              <div className="relative h-72 sm:h-96 bg-[#DCFCE7]/30">
                <img
                  src={resolveListingImage(listing.image, listing.category)}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#14532D] shadow">
                  {listing.category}
                </span>
                <div className="absolute top-4 right-4 flex gap-2">
                  <StatusBadge label={listing.listingStatus} />
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
                    {listing.title}
                  </h1>
                  <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#198754]" />
                    {listing.fullAddress || `${listing.location}, Bengaluru`}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-[#F8FAFC] p-4 border border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Weight className="h-4 w-4 text-[#198754]" />
                      Quantity
                    </div>
                    <p className="font-display text-xl font-extrabold text-[#1F2937] mt-1">
                      {listing.quantity} kg
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#DCFCE7]/50 p-4 border border-emerald-200">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
                      <IndianRupee className="h-4 w-4" />
                      Expected Price
                    </div>
                    <p className="font-display text-xl font-extrabold text-[#14532D] mt-1">
                      ₹{listing.price}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F8FAFC] p-4 border border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Leaf className="h-4 w-4 text-[#198754]" />
                      Est. CO₂ Saved
                    </div>
                    <p className="font-display text-xl font-extrabold text-[#198754] mt-1">
                      {(listing.quantity * 2.2).toFixed(1)} kg
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#1F2937] mb-1.5">
                    Material Description
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {listing.description}
                  </p>
                </div>

                {listing.availableDates?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-[#1F2937] mb-2 flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-[#198754]" />
                      Resident&apos;s Preferred Pickup Dates
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {listing.availableDates.map((d) => (
                        <span
                          key={d}
                          className="rounded-xl bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Seller + Collection Request Form */}
          <div className="lg:col-span-5 space-y-6">
            <div className="eco-card p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#1F2937]">
                Seller Information
              </h3>
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 rounded-2xl bg-[#DCFCE7] text-[#14532D] flex items-center justify-center font-display text-xl font-bold">
                  {seller?.name?.charAt(0).toUpperCase() || 'R'}
                </div>
                <div>
                  <p className="font-bold text-[#1F2937]">{seller?.name}</p>
                  <p className="text-xs text-slate-500">
                    {seller?.address?.area || listing.location}, Bengaluru
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-xs font-semibold">
                    <span className="text-amber-600 flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                      {seller?.averageRating || 4.8} ({seller?.reviewCount || 1} reviews)
                    </span>
                    <span className="text-[#198754]">
                      {seller?.rewardPoints || 0} EcoPoints
                    </span>
                  </div>
                </div>
              </div>
              {user && (
                <p className="text-xs text-slate-600 flex items-center gap-1.5 bg-[#F8FAFC] rounded-xl px-3 py-2">
                  <Phone className="h-3.5 w-3.5 text-[#198754]" />
                  Contact: {seller?.phone}
                </p>
              )}
              <p className="text-xs text-slate-500">
                Active requests on this listing: <strong>{requestCount}</strong>
              </p>
            </div>

            {isCollector &&
            ['Available', 'Requested'].includes(listing.listingStatus) ? (
              <form
                onSubmit={handleRequestSubmit}
                className="eco-card p-6 space-y-4 border-2 border-[#198754]/20"
              >
                <h3 className="font-display text-lg font-bold text-[#14532D] flex items-center gap-2">
                  <Truck className="h-5 w-5 text-[#198754]" />
                  Schedule Collection Request
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Collection Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Pickup', 'Drop-off'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setCollectionType(type)}
                        className={`rounded-xl py-2.5 text-sm font-semibold border transition ${
                          collectionType === type
                            ? 'bg-[#198754] text-white border-[#198754]'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Collection Date
                    </label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="eco-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Time Slot
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="eco-input"
                    >
                      {TIME_SLOTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Offer Amount (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={offeredPrice}
                    onChange={(e) => setOfferedPrice(e.target.value)}
                    className="eco-input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pickup Notes for Resident
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Will arrive with digital weighing scale & pay via UPI."
                    className="eco-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full py-3"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {submitting
                    ? 'Sending Request...'
                    : 'Send Collection Request'}
                </button>
              </form>
            ) : !user ? (
              <div className="eco-card p-6 space-y-3 bg-[#DCFCE7]/30">
                <h3 className="font-display text-lg font-bold text-[#14532D]">
                  Are you a Waste Collector or Recycler?
                </h3>
                <p className="text-sm text-slate-600">
                  Log in or register as a Collector / Recycling Company to
                  request doorstep pickup for this lot.
                </p>
                <div className="flex gap-2">
                  <Link to="/login" className="btn-primary flex-1">
                    Log In
                  </Link>
                  <Link to="/register" className="btn-outline flex-1">
                    Register
                  </Link>
                </div>
              </div>
            ) : (
              <div className="eco-card p-6 bg-slate-50 text-sm text-slate-600">
                {listing.listingStatus === 'Completed'
                  ? 'This recyclable lot has already been collected and completed.'
                  : 'Log in with a Collector or Recycling Company account to send pickup requests.'}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
