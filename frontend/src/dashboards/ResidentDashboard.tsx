import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  CalendarCheck,
  ReceiptIndianRupee,
  Award,
  Leaf,
  Edit3,
  Trash2,
  Check,
  X,
  Star,
  AlertTriangle,
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  CollectionRequest,
  DEMO_LOCATIONS,
  Transaction,
  WASTE_CATEGORIES,
  WasteCategory,
  WasteListing,
  resolveListingImage,
} from '../types';
import { DashboardLayout, SidebarItem } from '../layouts/DashboardLayout';
import { StatusBadge } from '../components/StatusBadge';
import { ImpactCalculator } from '../components/ImpactCalculator';
import { ReviewModal } from '../components/ReviewModal';

export const ResidentDashboard: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalListings: 0,
    activeListings: 0,
    pendingRequests: 0,
    completedCollections: 0,
    totalEarnings: 0,
    totalKgRecycled: 0,
    rewardPoints: 0,
    co2SavedKg: 0,
  });
  const [listings, setListings] = useState<WasteListing[]>([]);
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [collectionFilter, setCollectionFilter] = useState('All');

  // Create / Edit Form State
  const [editingListing, setEditingListing] = useState<WasteListing | null>(
    null
  );
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WasteCategory>('Plastic');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState(
    user?.address?.area || 'Whitefield'
  );
  const [fullAddress, setFullAddress] = useState(user?.address?.street || '');
  const [dateInput, setDateInput] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [availableDates, setAvailableDates] = useState<string[]>([
    new Date(Date.now() + 86400000).toISOString().split('T')[0],
  ]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Review Modal State
  const [reviewTarget, setReviewTarget] = useState<{
    userId: string;
    name: string;
    requestId: string;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, listRes, reqRes, txRes] = await Promise.all([
        api.get('/transactions/resident-stats'),
        api.get('/listings/my'),
        api.get('/collections'),
        api.get('/transactions'),
      ]);
      setStats(statsRes.data.stats);
      setListings(listRes.data.listings || []);
      setRequests(reqRes.data.requests || []);
      setTransactions(txRes.data.transactions || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingListing(null);
    setTitle('');
    setCategory('Plastic');
    setDescription('');
    setQuantity('');
    setPrice('');
    setLocation(user?.address?.area || 'Whitefield');
    setFullAddress(user?.address?.street || '');
    const tomorrow = new Date(Date.now() + 86400000)
      .toISOString()
      .split('T')[0];
    setAvailableDates([tomorrow]);
    setImageFile(null);
  };

  const handleAddDate = () => {
    if (dateInput && !availableDates.includes(dateInput)) {
      setAvailableDates((prev) => [...prev, dateInput]);
    }
  };

  const handleRemoveDate = (d: string) => {
    setAvailableDates((prev) => prev.filter((x) => x !== d));
  };

  const startEditListing = (l: WasteListing) => {
    setEditingListing(l);
    setTitle(l.title);
    setCategory(l.category);
    setDescription(l.description);
    setQuantity(String(l.quantity));
    setPrice(String(l.price));
    setLocation(l.location);
    setFullAddress(l.fullAddress || '');
    setAvailableDates(l.availableDates || []);
    setImageFile(null);
    setActiveTab('create');
  };

  const handleListingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('quantity', quantity);
      formData.append('price', price);
      formData.append('location', location);
      formData.append('fullAddress', fullAddress);
      formData.append('availableDates', JSON.stringify(availableDates));
      if (imageFile) formData.append('image', imageFile);

      if (editingListing) {
        await api.put(`/listings/${editingListing._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Listing updated successfully!', 'success');
      } else {
        await api.post('/listings', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast(
          'Waste listing submitted! Pending admin approval.',
          'success'
        );
      }

      resetForm();
      setActiveTab('listings');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteListing = async (id: string) => {
    if (!window.confirm('Delete this waste listing permanently?')) return;
    try {
      await api.delete(`/listings/${id}`);
      showToast('Listing deleted.', 'success');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCollectionAction = async (
    id: string,
    status: 'Accepted' | 'Cancelled'
  ) => {
    try {
      await api.patch(`/collections/${id}/status`, { status });
      showToast(
        status === 'Accepted'
          ? 'Collection request accepted!'
          : 'Collection request cancelled.',
        'success'
      );
      loadData();
      refreshProfile();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleReportIssue = async (id: string) => {
    const reason = window.prompt('Describe the issue with this collection:');
    if (!reason) return;
    try {
      await api.patch(`/collections/${id}/issue`, { reason });
      showToast('Issue reported to administrator.', 'info');
      loadData();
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
      id: 'create',
      label: editingListing ? 'Edit Listing' : 'Create Waste Listing',
      icon: <PlusCircle className="h-4 w-4" />,
    },
    {
      id: 'listings',
      label: 'My Listings',
      icon: <Package className="h-4 w-4" />,
      badge: listings.length,
    },
    {
      id: 'collections',
      label: 'Collection Requests',
      icon: <CalendarCheck className="h-4 w-4" />,
      badge: stats.pendingRequests,
    },
    {
      id: 'transactions',
      label: 'Transaction History',
      icon: <ReceiptIndianRupee className="h-4 w-4" />,
    },
  ];

  const filteredRequests =
    collectionFilter === 'All'
      ? requests
      : requests.filter((r) => r.status === collectionFilter);

  return (
    <DashboardLayout
      title="Resident Dashboard"
      subtitle="List recyclable waste, manage pickups, and track earnings & EcoPoints"
      items={sidebarItems}
      activeTab={activeTab}
      onTabChange={(id) => {
        if (id === 'create' && activeTab !== 'create') resetForm();
        setActiveTab(id);
      }}
    >
      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Total Waste Listings
              </p>
              <p className="font-display text-2xl font-extrabold text-[#1F2937] mt-1">
                {stats.totalListings}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Active Listings
              </p>
              <p className="font-display text-2xl font-extrabold text-[#198754] mt-1">
                {stats.activeListings}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Pending Requests
              </p>
              <p className="font-display text-2xl font-extrabold text-amber-600 mt-1">
                {stats.pendingRequests}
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
            <div className="eco-card p-5 bg-gradient-to-br from-[#198754] to-[#14532D] text-white">
              <p className="text-xs font-semibold text-emerald-100">
                Total Earnings
              </p>
              <p className="font-display text-2xl font-extrabold mt-1">
                ₹{stats.totalEarnings.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Rewards + Eco Impact Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="eco-card p-6 flex items-center justify-between bg-[#DCFCE7]/40">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#14532D]">
                  Resident Reward Points
                </p>
                <p className="font-display text-3xl font-extrabold text-[#14532D] mt-1">
                  {stats.rewardPoints} EcoPoints
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Earned 5 pts per kg recycled across {stats.totalKgRecycled} kg
                </p>
              </div>
              <div className="h-14 w-14 rounded-2xl bg-[#198754] text-white flex items-center justify-center">
                <Award className="h-7 w-7" />
              </div>
            </div>

            <div className="eco-card p-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Personal Climate Impact
                </p>
                <p className="font-display text-3xl font-extrabold text-[#198754] mt-1">
                  {stats.co2SavedKg} kg CO₂ Saved
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Equivalent to planting {Math.max(1, Math.round(stats.totalKgRecycled / 18))} urban trees
                </p>
              </div>
              <div className="h-14 w-14 rounded-2xl bg-[#DCFCE7] text-[#198754] flex items-center justify-center">
                <Leaf className="h-7 w-7" />
              </div>
            </div>
          </div>

          {/* Recent Activity & Quick CTA */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="eco-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#1F2937]">
                  Recent Collection Requests
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('collections')}
                  className="text-xs font-bold text-[#198754] hover:underline"
                >
                  View All
                </button>
              </div>
              {requests.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No collection requests yet. Create a listing to attract
                  verified collectors.
                </p>
              ) : (
                <div className="space-y-3">
                  {requests.slice(0, 4).map((r) => (
                    <div
                      key={r._id}
                      className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1F2937] truncate">
                          {r.listingId?.title || 'Waste Lot'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {r.collectorId?.companyName || r.collectorId?.name} •{' '}
                          {r.scheduledDate} ({r.timeSlot})
                        </p>
                      </div>
                      <StatusBadge label={r.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="eco-card p-6 flex flex-col justify-between bg-gradient-to-br from-white to-[#DCFCE7]/30 space-y-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#14532D]">
                  Have Dry Recyclables Ready Today?
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Snap a photo, set your expected price in ₹, and pick convenient
                  Bengaluru pickup dates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveTab('create');
                }}
                className="btn-primary w-fit"
              >
                <PlusCircle className="h-4 w-4" />
                Create New Waste Listing
              </button>
            </div>
          </div>

          <ImpactCalculator />
        </div>
      )}

      {/* CREATE / EDIT LISTING TAB */}
      {activeTab === 'create' && (
        <form
          onSubmit={handleListingSubmit}
          className="eco-card p-6 sm:p-8 max-w-3xl space-y-5 animate-fade-up"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1F2937]">
                {editingListing
                  ? 'Edit Waste Listing'
                  : 'Create New Waste Listing'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Provide accurate weight in kg and pickup slots for faster
                collector responses.
              </p>
            </div>
            {editingListing && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveTab('listings');
                }}
                className="btn-outline text-xs"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Waste Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Clean Sorted PET Bottles & Plastic Containers"
                className="eco-input"
                required
              />
            </div>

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
                Pickup Area (Bengaluru)
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="eco-input"
              >
                {DEMO_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quantity (kg)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 15"
                className="eco-input"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Expected Price (₹ INR)
              </label>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 300"
                className="eco-input"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Pickup Address
              </label>
              <input
                type="text"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Apartment / House No., Street, Landmark"
                className="eco-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe condition, sorting quality, and packaging..."
                className="eco-input"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Upload Waste Photograph (Optional — defaults to category artwork)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="eco-input"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Available Pickup Dates
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="eco-input max-w-xs"
                />
                <button
                  type="button"
                  onClick={handleAddDate}
                  className="btn-secondary"
                >
                  Add Date
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {availableDates.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]"
                  >
                    {d}
                    <button
                      type="button"
                      onClick={() => handleRemoveDate(d)}
                      className="hover:text-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting
              ? 'Saving...'
              : editingListing
              ? 'Update Listing'
              : 'Submit Waste Listing'}
          </button>
        </form>
      )}

      {/* MY LISTINGS TAB */}
      {activeTab === 'listings' && (
        <div className="space-y-4 animate-fade-up">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#1F2937]">
              Manage My Listings ({listings.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setActiveTab('create');
              }}
              className="btn-primary text-xs"
            >
              <PlusCircle className="h-4 w-4" />
              New Listing
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading your listings...</p>
          ) : listings.length === 0 ? (
            <div className="eco-card p-10 text-center space-y-3">
              <p className="font-semibold text-[#1F2937]">
                You haven&apos;t created any waste listings yet.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('create')}
                className="btn-primary"
              >
                Create Your First Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {listings.map((item) => (
                <div key={item._id} className="eco-card overflow-hidden flex flex-col">
                  <div className="flex gap-4 p-4">
                    <img
                      src={resolveListingImage(item.image, item.category)}
                      alt={item.title}
                      className="h-24 w-28 rounded-xl object-cover shrink-0 bg-[#DCFCE7]/30"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge label={item.approvalStatus} />
                        <StatusBadge label={item.listingStatus} />
                      </div>
                      <h3 className="font-display font-bold text-[#1F2937] truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {item.category} • {item.location}
                      </p>
                      <p className="text-sm font-bold text-[#198754]">
                        {item.quantity} kg • ₹{item.price}
                      </p>
                    </div>
                  </div>

                  {item.approvalStatus === 'rejected' && item.rejectionReason && (
                    <div className="mx-4 mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                      Rejection note: {item.rejectionReason}
                    </div>
                  )}

                  {item.requests && item.requests.length > 0 && (
                    <div className="mx-4 mb-3 rounded-xl bg-[#F8FAFC] border border-slate-100 p-3 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Collector Requests ({item.requests.length})
                      </p>
                      {item.requests.slice(0, 2).map((req) => (
                        <div
                          key={req._id}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="truncate font-medium">
                            {req.collectorId?.companyName || req.collectorId?.name}{' '}
                            ({req.scheduledDate})
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <StatusBadge label={req.status} />
                            {req.status === 'Pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCollectionAction(req._id, 'Accepted')
                                  }
                                  className="rounded-lg bg-[#198754] p-1 text-white hover:bg-[#14532D]"
                                  title="Accept Request"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCollectionAction(req._id, 'Cancelled')
                                  }
                                  className="rounded-lg bg-red-100 p-1 text-red-600 hover:bg-red-200"
                                  title="Reject Request"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto border-t border-slate-100 px-4 py-3 flex justify-end gap-2 bg-[#F8FAFC]">
                    <button
                      type="button"
                      onClick={() => startEditListing(item)}
                      className="btn-outline !px-3 !py-1.5 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteListing(item._id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COLLECTIONS TAB */}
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
                  onClick={() => setCollectionFilter(s)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    collectionFilter === s
                      ? 'bg-[#198754] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-[#198754]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="eco-card p-8 text-center text-sm text-slate-500">
              No collection requests match &ldquo;{collectionFilter}&rdquo;.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((r) => (
                <div
                  key={r._id}
                  className="eco-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge label={r.status} />
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {r.collectionType}
                      </span>
                      <span className="text-xs text-slate-400">
                        {r.scheduledDate} • {r.timeSlot}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#1F2937]">
                      {r.listingId?.title} ({r.listingId?.quantity} kg — ₹
                      {r.offeredPrice ?? r.listingId?.price})
                    </h3>
                    <p className="text-xs text-slate-600">
                      Collector:{' '}
                      <strong>
                        {r.collectorId?.companyName || r.collectorId?.name}
                      </strong>{' '}
                      • Phone: {r.collectorId?.phone}
                    </p>
                    {r.notes && (
                      <p className="text-xs text-slate-500 italic">
                        Note: &ldquo;{r.notes}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {r.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleCollectionAction(r._id, 'Accepted')
                          }
                          className="btn-primary !px-3.5 !py-2 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleCollectionAction(r._id, 'Cancelled')
                          }
                          className="btn-outline !px-3.5 !py-2 text-xs !text-red-600 !border-red-200"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    )}
                    {['Accepted', 'Scheduled'].includes(r.status) && (
                      <button
                        type="button"
                        onClick={() => handleReportIssue(r._id)}
                        className="btn-outline !px-3 !py-1.5 text-xs"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                        Report Issue
                      </button>
                    )}
                    {r.status === 'Completed' && (
                      <button
                        type="button"
                        onClick={() =>
                          setReviewTarget({
                            userId: r.collectorId._id,
                            name:
                              r.collectorId.companyName || r.collectorId.name,
                            requestId: r._id,
                          })
                        }
                        className="btn-secondary !px-3.5 !py-2 text-xs"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Rate Collector
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TRANSACTIONS TAB */}
      {activeTab === 'transactions' && (
        <div className="eco-card overflow-hidden animate-fade-up">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#1F2937]">
              Transaction History
            </h2>
            <span className="text-xs font-bold text-[#198754]">
              Total Earned: ₹{stats.totalEarnings.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Waste Material</th>
                  <th className="px-6 py-3">Collector</th>
                  <th className="px-6 py-3">Weight</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Method</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-slate-500"
                    >
                      No completed transactions yet.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-emerald-50/30">
                      <td className="px-6 py-3.5 font-semibold text-[#1F2937]">
                        {tx.listingId?.title || 'Waste Listing'}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {tx.buyerId?.companyName || tx.buyerId?.name}
                      </td>
                      <td className="px-6 py-3.5">{tx.quantity} kg</td>
                      <td className="px-6 py-3.5 font-bold text-[#198754]">
                        ₹{tx.amount}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-500">
                        {tx.paymentMethod}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge label={tx.paymentStatus} />
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-500">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reviewTarget && (
        <ReviewModal
          reviewedUserId={reviewTarget.userId}
          reviewedUserName={reviewTarget.name}
          collectionRequestId={reviewTarget.requestId}
          onClose={() => setReviewTarget(null)}
          onSuccess={loadData}
        />
      )}
    </DashboardLayout>
  );
};
