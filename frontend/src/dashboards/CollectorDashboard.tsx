import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Search,
  Truck,
  IndianRupee,
  MapPin,
  Calendar,
  Star,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  CollectionRequest,
  CollectionStatus,
  DEMO_LOCATIONS,
  TIME_SLOTS,
  Transaction,
  User,
  WASTE_CATEGORIES,
  WasteListing,
  resolveListingImage,
} from '../types';
import { DashboardLayout, SidebarItem } from '../layouts/DashboardLayout';
import { StatusBadge } from '../components/StatusBadge';
import { ReviewModal } from '../components/ReviewModal';

export const CollectorDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const [stats, setStats] = useState({
    availableListings: 0,
    activeRequests: 0,
    scheduledPickups: 0,
    completedCollections: 0,
    totalWasteCollected: 0,
    totalEarnings: 0,
    totalPurchaseValue: 0,
  });

  // Marketplace Browse State
  const [listings, setListings] = useState<WasteListing[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('All');
  const [maxPrice, setMaxPrice] = useState('');
  const [minQty, setMinQty] = useState('');

  // Requests & Transactions
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [statusFilter, setStatusFilter] = useState('All');

  // Request Modal State
  const [selectedListing, setSelectedListing] = useState<WasteListing | null>(
    null
  );
  const [collectionType, setCollectionType] = useState<'Pickup' | 'Drop-off'>(
    'Pickup'
  );
  const [scheduledDate, setScheduledDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [offeredPrice, setOfferedPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [sendingReq, setSendingReq] = useState(false);

  // Review Modal
  const [reviewTarget, setReviewTarget] = useState<{
    userId: string;
    name: string;
    requestId: string;
  } | null>(null);

  const loadAll = async () => {
    try {
      const [statsRes, reqRes, txRes] = await Promise.all([
        api.get('/transactions/collector-stats'),
        api.get('/collections'),
        api.get('/transactions'),
      ]);
      setStats(statsRes.data.stats);
      setRequests(reqRes.data.requests || []);
      setTransactions(txRes.data.transactions || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const loadMarketplace = async () => {
    try {
      const params = new URLSearchParams({ limit: '24' });
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (location !== 'All') params.set('location', location);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minQty) params.set('minQuantity', minQty);

      const { data } = await api.get(`/listings?${params.toString()}`);
      setListings(data.listings || []);
    } catch {
      setListings([]);
    }
  };

  useEffect(() => {
    loadAll();
    loadMarketplace();
  }, []);

  useEffect(() => {
    loadMarketplace();
  }, [category, location]);

  const openRequestModal = (item: WasteListing) => {
    setSelectedListing(item);
    setOfferedPrice(String(item.price));
    setScheduledDate(
      item.availableDates?.[0] ||
        new Date(Date.now() + 86400000).toISOString().split('T')[0]
    );
    setNotes('');
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;
    setSendingReq(true);
    try {
      await api.post('/collections', {
        listingId: selectedListing._id,
        collectionType,
        scheduledDate,
        timeSlot,
        offeredPrice: Number(offeredPrice),
        notes,
      });
      showToast('Collection request sent to resident!', 'success');
      setSelectedListing(null);
      loadAll();
      loadMarketplace();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSendingReq(false);
    }
  };

  const handleStatusUpdate = async (id: string, nextStatus: CollectionStatus) => {
    try {
      await api.patch(`/collections/${id}/status`, {
        status: nextStatus,
        paymentMethod: 'UPI',
      });
      showToast(`Collection updated to ${nextStatus}.`, 'success');
      loadAll();
      loadMarketplace();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleReportIssue = async (id: string) => {
    const reason = window.prompt('Describe the collection issue:');
    if (!reason) return;
    try {
      await api.patch(`/collections/${id}/issue`, { reason });
      showToast('Issue reported to administrator.', 'info');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const sidebarItems: SidebarItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'browse',
      label: 'Browse Marketplace',
      icon: <Search className="h-4 w-4" />,
      badge: stats.availableListings,
    },
    {
      id: 'collections',
      label: 'Collection Pipeline',
      icon: <Truck className="h-4 w-4" />,
      badge: stats.activeRequests + stats.scheduledPickups,
    },
    {
      id: 'earnings',
      label: 'Earnings & Stats',
      icon: <IndianRupee className="h-4 w-4" />,
    },
  ];

  const filteredRequests =
    statusFilter === 'All'
      ? requests
      : requests.filter((r) => r.status === statusFilter);

  // Chart data from completed transactions
  const chartData = transactions.slice(0, 8).map((tx, idx) => ({
    name: tx.listingId?.category?.split(' ')[0] || `Lot ${idx + 1}`,
    kg: tx.quantity,
    amount: tx.amount,
  }));

  return (
    <DashboardLayout
      title="Collector & Recycling Hub"
      subtitle="Source verified recyclables, schedule pickups, and track recovery volume"
      items={sidebarItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Available Waste Listings
              </p>
              <p className="font-display text-2xl font-extrabold text-[#198754] mt-1">
                {stats.availableListings}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Active Collection Requests
              </p>
              <p className="font-display text-2xl font-extrabold text-amber-600 mt-1">
                {stats.activeRequests}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Scheduled Pickups
              </p>
              <p className="font-display text-2xl font-extrabold text-indigo-600 mt-1">
                {stats.scheduledPickups}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Completed Collections
              </p>
              <p className="font-display text-2xl font-extrabold text-[#14532D] mt-1">
                {stats.completedCollections}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Total Waste Collected
              </p>
              <p className="font-display text-2xl font-extrabold text-[#1F2937] mt-1">
                {stats.totalWasteCollected} kg
              </p>
            </div>
            <div className="eco-card p-5 bg-gradient-to-br from-[#198754] to-[#14532D] text-white">
              <p className="text-xs font-semibold text-emerald-100">
                Est. Recycled Value / Earnings
              </p>
              <p className="font-display text-2xl font-extrabold mt-1">
                ₹{stats.totalEarnings.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="eco-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#1F2937]">
                  Upcoming Scheduled Pickups
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('collections')}
                  className="text-xs font-bold text-[#198754] hover:underline"
                >
                  Manage All
                </button>
              </div>
              {requests.filter((r) =>
                ['Accepted', 'Scheduled', 'Picked Up'].includes(r.status)
              ).length === 0 ? (
                <p className="text-sm text-slate-500">
                  No active scheduled pickups right now. Browse the marketplace
                  to send requests.
                </p>
              ) : (
                <div className="space-y-3">
                  {requests
                    .filter((r) =>
                      ['Accepted', 'Scheduled', 'Picked Up'].includes(r.status)
                    )
                    .slice(0, 4)
                    .map((r) => (
                      <div
                        key={r._id}
                        className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1F2937] truncate">
                            {r.listingId?.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {r.sellerId?.name} • {r.listingId?.location} •{' '}
                            {r.scheduledDate}
                          </p>
                        </div>
                        <StatusBadge label={r.status} />
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="eco-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#1F2937]">
                  Fresh Waste Lots Near You
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('browse')}
                  className="text-xs font-bold text-[#198754] hover:underline"
                >
                  Browse All
                </button>
              </div>
              <div className="space-y-3">
                {listings.slice(0, 4).map((l) => (
                  <div
                    key={l._id}
                    className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1F2937] truncate">
                        {l.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {l.location} • {l.quantity} kg • ₹{l.price}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openRequestModal(l)}
                      className="btn-primary !px-3 !py-1.5 text-xs shrink-0"
                    >
                      Request
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BROWSE MARKETPLACE TAB */}
      {activeTab === 'browse' && (
        <div className="space-y-5 animate-fade-up">
          <div className="eco-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search material..."
              className="eco-input lg:col-span-2"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="eco-input"
            >
              <option value="All">All Categories</option>
              {WASTE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="eco-input"
            >
              <option value="All">All Locations</option>
              {DEMO_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹"
              className="eco-input"
            />
            <button
              type="button"
              onClick={loadMarketplace}
              className="btn-primary"
            >
              Filter
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {listings.map((item) => {
              const seller = item.sellerId as User;
              return (
                <div
                  key={item._id}
                  className="eco-card-hover overflow-hidden flex flex-col"
                >
                  <div className="relative h-44 bg-[#DCFCE7]/30">
                    <img
                      src={resolveListingImage(item.image, item.category)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#14532D]">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="font-display font-bold text-[#1F2937] line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#198754]" />
                        {item.location} • Seller: {seller?.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-500 block">
                          {item.quantity} kg
                        </span>
                        <span className="font-display text-lg font-extrabold text-[#198754]">
                          ₹{item.price}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openRequestModal(item)}
                        className="btn-primary !px-3.5 !py-2 text-xs"
                      >
                        Request Pickup
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* COLLECTION PIPELINE TAB */}
      {activeTab === 'collections' && (
        <div className="space-y-4 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#1F2937]">
              Collection Management
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {[
                'All',
                'Pending',
                'Accepted',
                'Scheduled',
                'Picked Up',
                'Completed',
                'Cancelled',
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    statusFilter === s
                      ? 'bg-[#198754] text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="eco-card p-10 text-center text-sm text-slate-500">
              No collection requests found.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((r) => (
                <div
                  key={r._id}
                  className="eco-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge label={r.status} />
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#14532D]">
                        {r.collectionType}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#198754]" />
                        {r.scheduledDate} • {r.timeSlot}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#1F2937]">
                      {r.listingId?.title} ({r.listingId?.quantity} kg — ₹
                      {r.offeredPrice ?? r.listingId?.price})
                    </h3>
                    <p className="text-xs text-slate-600">
                      Seller: <strong>{r.sellerId?.name}</strong> (
                      {r.sellerId?.phone}) • {r.listingId?.location}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {r.status === 'Accepted' && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(r._id, 'Scheduled')}
                        className="btn-primary !px-3.5 !py-2 text-xs"
                      >
                        Mark Scheduled
                      </button>
                    )}
                    {r.status === 'Scheduled' && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(r._id, 'Picked Up')}
                        className="btn-primary !px-3.5 !py-2 text-xs"
                      >
                        Mark Picked Up
                      </button>
                    )}
                    {r.status === 'Picked Up' && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(r._id, 'Completed')}
                        className="btn-primary !px-3.5 !py-2 text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    )}
                    {['Pending', 'Accepted', 'Scheduled'].includes(r.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(r._id, 'Cancelled')}
                          className="btn-outline !px-3 !py-1.5 text-xs !text-red-600 !border-red-200"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReportIssue(r._id)}
                          className="btn-outline !px-3 !py-1.5 text-xs"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                          Issue
                        </button>
                      </>
                    )}
                    {r.status === 'Completed' && (
                      <button
                        type="button"
                        onClick={() =>
                          setReviewTarget({
                            userId: r.sellerId._id,
                            name: r.sellerId.name,
                            requestId: r._id,
                          })
                        }
                        className="btn-secondary !px-3.5 !py-2 text-xs"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Rate Resident
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EARNINGS & STATS TAB */}
      {activeTab === 'earnings' && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Total Purchase Payout
              </p>
              <p className="font-display text-2xl font-extrabold text-[#1F2937] mt-1">
                ₹{stats.totalPurchaseValue.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Est. Recycled Revenue
              </p>
              <p className="font-display text-2xl font-extrabold text-[#198754] mt-1">
                ₹{stats.totalEarnings.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Volume Recovered
              </p>
              <p className="font-display text-2xl font-extrabold text-[#14532D] mt-1">
                {stats.totalWasteCollected} kg
              </p>
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="eco-card p-6">
              <h3 className="font-display text-lg font-bold text-[#1F2937] mb-4">
                Completed Collections Volume (kg) &amp; Value (₹)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="kg" name="Weight (kg)" fill="#198754" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="amount" name="Amount (₹)" fill="#14532D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="eco-card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 font-display font-bold text-[#1F2937]">
              Completed Collection Transactions
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Listing</th>
                    <th className="px-6 py-3">Resident</th>
                    <th className="px-6 py-3">Weight</th>
                    <th className="px-6 py-3">Paid (₹)</th>
                    <th className="px-6 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((tx) => (
                    <tr key={tx._id}>
                      <td className="px-6 py-3.5 font-semibold">
                        {tx.listingId?.title}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {tx.sellerId?.name}
                      </td>
                      <td className="px-6 py-3.5">{tx.quantity} kg</td>
                      <td className="px-6 py-3.5 font-bold text-[#198754]">
                        ₹{tx.amount}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-500">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Request Collection Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleCreateRequest}
            className="eco-card w-full max-w-md p-6 space-y-4 animate-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#1F2937]">
                Send Collection Request
              </h3>
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Lot: <strong>{selectedListing.title}</strong> (
              {selectedListing.quantity} kg in {selectedListing.location})
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(['Pickup', 'Drop-off'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCollectionType(t)}
                  className={`rounded-xl py-2 text-sm font-semibold border ${
                    collectionType === t
                      ? 'bg-[#198754] text-white border-[#198754]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Offered Price (₹)
              </label>
              <input
                type="number"
                value={offeredPrice}
                onChange={(e) => setOfferedPrice(e.target.value)}
                className="eco-input"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Pickup instructions or vehicle details..."
                className="eco-input"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingReq}
                className="btn-primary"
              >
                {sendingReq ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {reviewTarget && (
        <ReviewModal
          reviewedUserId={reviewTarget.userId}
          reviewedUserName={reviewTarget.name}
          collectionRequestId={reviewTarget.requestId}
          onClose={() => setReviewTarget(null)}
          onSuccess={loadAll}
        />
      )}
    </DashboardLayout>
  );
};
