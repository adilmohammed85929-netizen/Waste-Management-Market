import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  PackageCheck,
  Truck,
  BarChart3,
  Megaphone,
  Check,
  X,
  Trash2,
  Eye,
  Power,
  AlertTriangle,
  Leaf,
  Droplets,
  Trees,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Announcement,
  Campaign,
  CollectionRequest,
  User,
  WasteListing,
  resolveListingImage,
} from '../types';
import { DashboardLayout, SidebarItem } from '../layouts/DashboardLayout';
import { StatusBadge } from '../components/StatusBadge';

const PIE_COLORS = [
  '#198754',
  '#14532D',
  '#22C55E',
  '#10B981',
  '#059669',
  '#0EA5E9',
  '#F59E0B',
  '#6366F1',
  '#8B5CF6',
];

export const AdminDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalResidents: 0,
    totalCollectors: 0,
    totalListings: 0,
    totalWasteRecycled: 0,
    pendingApprovals: 0,
    totalTransactionValue: 0,
    totalRequests: 0,
    reportedIssues: 0,
  });

  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [listings, setListings] = useState<WasteListing[]>([]);
  const [listingFilter, setListingFilter] = useState('all');

  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [analytics, setAnalytics] = useState<{
    monthlyWaste: any[];
    categoryDistribution: any[];
    impact: {
      totalKgRecycled: number;
      co2SavedKg: number;
      treesSaved: number;
      waterSavedLitres: number;
      totalTransactions: number;
      totalVolumeInr: number;
    };
  } | null>(null);

  // Community state
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);

  const [annTitle, setAnnTitle] = useState('');
  const [annDesc, setAnnDesc] = useState('');
  const [annCat, setAnnCat] = useState('Update');

  const [campTitle, setCampTitle] = useState('');
  const [campDesc, setCampDesc] = useState('');
  const [campLoc, setCampLoc] = useState('Bengaluru');
  const [campTarget, setCampTarget] = useState('500');

  const loadAll = async () => {
    try {
      const [
        statsRes,
        usersRes,
        listRes,
        reqRes,
        anaRes,
        annRes,
        campRes,
        fbRes,
      ] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/listings?approvalStatus=all&limit=50'),
        api.get('/collections'),
        api.get('/admin/analytics'),
        api.get('/community/announcements'),
        api.get('/community/campaigns'),
        api.get('/community/contact'),
      ]);

      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users || []);
      setListings(listRes.data.listings || []);
      setRequests(reqRes.data.requests || []);
      setAnalytics(anaRes.data.analytics);
      setAnnouncements(annRes.data.announcements || []);
      setCampaigns(campRes.data.campaigns || []);
      setFeedbacks(fbRes.data.messages || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleUser = async (userId: string) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/toggle-status`);
      showToast(data.message, 'success');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleListingApproval = async (
    id: string,
    approvalStatus: 'approved' | 'rejected'
  ) => {
    let rejectionReason = '';
    if (approvalStatus === 'rejected') {
      rejectionReason =
        window.prompt('Enter rejection reason for resident:') ||
        'Incomplete material details';
    }
    try {
      await api.patch(`/listings/${id}/approve`, {
        approvalStatus,
        rejectionReason,
      });
      showToast(`Listing ${approvalStatus}!`, 'success');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteListing = async (id: string) => {
    if (!window.confirm('Remove this listing permanently?')) return;
    try {
      await api.delete(`/listings/${id}`);
      showToast('Listing removed.', 'success');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleResolveIssue = async (id: string) => {
    try {
      await api.patch(`/collections/${id}/issue`, { resolved: true });
      showToast('Reported issue resolved.', 'success');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/community/announcements', {
        title: annTitle,
        description: annDesc,
        category: annCat,
      });
      showToast('Announcement published to community!', 'success');
      setAnnTitle('');
      setAnnDesc('');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const today = new Date().toISOString().split('T')[0];
      const nextMonth = new Date(Date.now() + 30 * 86400000)
        .toISOString()
        .split('T')[0];
      await api.post('/community/campaigns', {
        title: campTitle,
        description: campDesc,
        location: campLoc,
        targetKg: Number(campTarget),
        startDate: today,
        endDate: nextMonth,
        status: 'Active',
      });
      showToast('Recycling campaign launched!', 'success');
      setCampTitle('');
      setCampDesc('');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleReviewFeedback = async (id: string) => {
    try {
      await api.patch(`/community/contact/${id}/reviewed`);
      showToast('Feedback marked reviewed.', 'success');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const sidebarItems: SidebarItem[] = [
    {
      id: 'overview',
      label: 'Admin Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'users',
      label: 'User Management',
      icon: <Users className="h-4 w-4" />,
      badge: stats.totalUsers,
    },
    {
      id: 'listings',
      label: 'Listing Approvals',
      icon: <PackageCheck className="h-4 w-4" />,
      badge: stats.pendingApprovals,
    },
    {
      id: 'collections',
      label: 'Collection Monitor',
      icon: <Truck className="h-4 w-4" />,
      badge: stats.reportedIssues,
    },
    {
      id: 'analytics',
      label: 'Analytics & Impact',
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      id: 'community',
      label: 'Community Hub',
      icon: <Megaphone className="h-4 w-4" />,
    },
  ];

  const filteredUsers = users.filter((u) => {
    const matchRole = userRoleFilter === 'All' || u.role === userRoleFilter;
    const matchSearch =
      !userSearch.trim() ||
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase());
    return matchRole && matchSearch;
  });

  const filteredListings =
    listingFilter === 'all'
      ? listings
      : listings.filter((l) => l.approvalStatus === listingFilter);

  return (
    <DashboardLayout
      title="Community Admin Panel"
      subtitle="Moderate marketplace quality, monitor pickups, and track city-wide sustainability"
      items={sidebarItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">Total Users</p>
              <p className="font-display text-2xl font-extrabold text-[#1F2937] mt-1">
                {stats.totalUsers}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {stats.totalResidents} Residents • {stats.totalCollectors} Collectors
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Total Listings
              </p>
              <p className="font-display text-2xl font-extrabold text-[#198754] mt-1">
                {stats.totalListings}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Pending Listing Approvals
              </p>
              <p className="font-display text-2xl font-extrabold text-amber-600 mt-1">
                {stats.pendingApprovals}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Total Waste Recycled
              </p>
              <p className="font-display text-2xl font-extrabold text-[#14532D] mt-1">
                {stats.totalWasteRecycled} kg
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Total Transaction Volume
              </p>
              <p className="font-display text-2xl font-extrabold text-[#198754] mt-1">
                ₹{stats.totalTransactionValue.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="eco-card p-5">
              <p className="text-xs font-semibold text-slate-500">
                Open Reported Issues
              </p>
              <p className="font-display text-2xl font-extrabold text-red-600 mt-1">
                {stats.reportedIssues}
              </p>
            </div>
          </div>

          {/* Pending Approvals Quick Queue */}
          <div className="eco-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#1F2937]">
                Pending Listing Approvals Queue
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('listings')}
                className="text-xs font-bold text-[#198754] hover:underline"
              >
                Manage All Listings
              </button>
            </div>
            {listings.filter((l) => l.approvalStatus === 'pending').length ===
            0 ? (
              <p className="text-sm text-slate-500">
                All submitted waste listings have been reviewed!
              </p>
            ) : (
              <div className="space-y-3">
                {listings
                  .filter((l) => l.approvalStatus === 'pending')
                  .map((l) => (
                    <div
                      key={l._id}
                      className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#1F2937]">
                          {l.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {l.category} • {l.quantity} kg • ₹{l.price} •{' '}
                          {l.location}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleListingApproval(l._id, 'approved')
                          }
                          className="btn-primary !px-3 !py-1.5 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleListingApproval(l._id, 'rejected')
                          }
                          className="btn-outline !px-3 !py-1.5 text-xs !text-red-600 !border-red-200"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-4 animate-fade-up">
          <div className="eco-card p-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search users by name or email..."
              className="eco-input flex-1"
            />
            <select
              value={userRoleFilter}
              onChange={(e) => setUserRoleFilter(e.target.value)}
              className="eco-input sm:w-52"
            >
              <option value="All">All Roles</option>
              <option value="resident">Resident</option>
              <option value="collector">Collector</option>
              <option value="recycling_company">Recycling Company</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="eco-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Area</th>
                    <th className="px-5 py-3">Recycled</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-emerald-50/30">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-[#1F2937]">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5 capitalize text-xs font-semibold">
                        {u.role.replace('_', ' ')}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {u.address?.area || 'Bengaluru'}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-bold text-[#198754]">
                        {u.totalKgRecycled} kg
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge label={u.accountStatus} />
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(u)}
                          className="btn-outline !px-2.5 !py-1 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleToggleUser(u._id)}
                            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-semibold border ${
                              u.accountStatus === 'active'
                                ? 'border-red-200 text-red-600 hover:bg-red-50'
                                : 'border-emerald-200 text-[#198754] hover:bg-[#DCFCE7]'
                            }`}
                          >
                            <Power className="h-3.5 w-3.5" />
                            {u.accountStatus === 'active'
                              ? 'Deactivate'
                              : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LISTING APPROVALS */}
      {activeTab === 'listings' && (
        <div className="space-y-4 animate-fade-up">
          <div className="flex flex-wrap gap-2">
            {['all', 'pending', 'approved', 'rejected'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setListingFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                  listingFilter === f
                    ? 'bg-[#198754] text-white'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredListings.map((l) => (
              <div key={l._id} className="eco-card p-4 flex gap-4">
                <img
                  src={resolveListingImage(l.image, l.category)}
                  alt={l.title}
                  className="h-24 w-24 rounded-xl object-cover shrink-0 bg-[#DCFCE7]/30"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    <StatusBadge label={l.approvalStatus} />
                    <StatusBadge label={l.listingStatus} />
                  </div>
                  <h4 className="font-display font-bold text-sm text-[#1F2937] truncate">
                    {l.title}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {l.quantity} kg • ₹{l.price} • {l.location}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {l.approvalStatus !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => handleListingApproval(l._id, 'approved')}
                        className="btn-primary !px-2.5 !py-1 text-xs"
                      >
                        Approve
                      </button>
                    )}
                    {l.approvalStatus !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => handleListingApproval(l._id, 'rejected')}
                        className="btn-outline !px-2.5 !py-1 text-xs !text-amber-700"
                      >
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteListing(l._id)}
                      className="btn-outline !px-2.5 !py-1 text-xs !text-red-600 !border-red-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COLLECTION MONITOR */}
      {activeTab === 'collections' && (
        <div className="space-y-4 animate-fade-up">
          <h2 className="font-display text-xl font-bold text-[#1F2937]">
            All Collection Requests &amp; Reported Issues
          </h2>
          <div className="space-y-3">
            {requests.map((r) => (
              <div
                key={r._id}
                className="eco-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={r.status} />
                    <span className="text-xs font-semibold text-slate-500">
                      {r.collectionType} • {r.scheduledDate} ({r.timeSlot})
                    </span>
                    {r.reportedIssue?.hasIssue && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-bold text-red-700">
                        <AlertTriangle className="h-3 w-3" />
                        {r.reportedIssue.resolved
                          ? 'Issue Resolved'
                          : 'Issue Flagged'}
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-sm text-[#1F2937]">
                    {r.listingId?.title} ({r.listingId?.quantity} kg)
                  </p>
                  <p className="text-xs text-slate-600">
                    Resident: {r.sellerId?.name} → Collector:{' '}
                    {r.collectorId?.companyName || r.collectorId?.name}
                  </p>
                  {r.reportedIssue?.hasIssue && (
                    <p className="text-xs text-red-700 bg-red-50 rounded-lg px-2.5 py-1 mt-1">
                      Reported reason: {r.reportedIssue.reason}
                    </p>
                  )}
                </div>

                {r.reportedIssue?.hasIssue && !r.reportedIssue.resolved && (
                  <button
                    type="button"
                    onClick={() => handleResolveIssue(r._id)}
                    className="btn-primary !px-3.5 !py-2 text-xs shrink-0"
                  >
                    Mark Issue Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="eco-card p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#198754]">
                <Leaf className="h-4 w-4" /> CO₂ Prevented
              </div>
              <p className="font-display text-2xl font-extrabold text-[#14532D] mt-1">
                {analytics.impact.co2SavedKg} kg
              </p>
            </div>
            <div className="eco-card p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-600">
                <Droplets className="h-4 w-4" /> Water Saved
              </div>
              <p className="font-display text-2xl font-extrabold text-[#1F2937] mt-1">
                {analytics.impact.waterSavedLitres.toLocaleString('en-IN')} L
              </p>
            </div>
            <div className="eco-card p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <Trees className="h-4 w-4" /> Trees Saved
              </div>
              <p className="font-display text-2xl font-extrabold text-[#1F2937] mt-1">
                {analytics.impact.treesSaved}
              </p>
            </div>
            <div className="eco-card p-5 bg-[#198754] text-white">
              <p className="text-xs font-semibold text-emerald-100">
                Completed Transactions
              </p>
              <p className="font-display text-2xl font-extrabold mt-1">
                {analytics.impact.totalTransactions} (₹
                {analytics.impact.totalVolumeInr.toLocaleString('en-IN')})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="eco-card p-6">
              <h3 className="font-display text-base font-bold text-[#1F2937] mb-4">
                Monthly Waste Collection (kg) &amp; Value (₹)
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthlyWaste}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="wasteKg"
                      name="Waste (kg)"
                      fill="#198754"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="revenue"
                      name="Value (₹)"
                      fill="#14532D"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="eco-card p-6">
              <h3 className="font-display text-base font-bold text-[#1F2937] mb-4">
                Waste Category Distribution (kg Listed)
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.categoryDistribution}
                      dataKey="kg"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label
                    >
                      {analytics.categoryDistribution.map((_entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="eco-card p-6 lg:col-span-2">
              <h3 className="font-display text-base font-bold text-[#1F2937] mb-4">
                Community User Growth (Residents vs Collectors)
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.monthlyWaste}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="residents"
                      name="New Residents"
                      stroke="#198754"
                      strokeWidth={3}
                    />
                    <Line
                      type="monotone"
                      dataKey="collectors"
                      name="New Collectors"
                      stroke="#0EA5E9"
                      strokeWidth={3}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMMUNITY MANAGEMENT */}
      {activeTab === 'community' && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleCreateAnnouncement}
              className="eco-card p-6 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-[#1F2937]">
                Publish Community Announcement
              </h3>
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement Title"
                className="eco-input"
                required
              />
              <select
                value={annCat}
                onChange={(e) => setAnnCat(e.target.value)}
                className="eco-input"
              >
                <option value="Update">Update</option>
                <option value="Drive">Drive</option>
                <option value="Policy">Policy</option>
                <option value="Milestone">Milestone</option>
              </select>
              <textarea
                rows={3}
                value={annDesc}
                onChange={(e) => setAnnDesc(e.target.value)}
                placeholder="Write announcement details..."
                className="eco-input"
                required
              />
              <button type="submit" className="btn-primary">
                Publish Announcement
              </button>
            </form>

            <form
              onSubmit={handleCreateCampaign}
              className="eco-card p-6 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-[#1F2937]">
                Launch Recycling Campaign
              </h3>
              <input
                type="text"
                value={campTitle}
                onChange={(e) => setCampTitle(e.target.value)}
                placeholder="Campaign Name (e.g. Whitefield Plastic Free Drive)"
                className="eco-input"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={campLoc}
                  onChange={(e) => setCampLoc(e.target.value)}
                  placeholder="Area"
                  className="eco-input"
                />
                <input
                  type="number"
                  value={campTarget}
                  onChange={(e) => setCampTarget(e.target.value)}
                  placeholder="Target kg"
                  className="eco-input"
                />
              </div>
              <textarea
                rows={3}
                value={campDesc}
                onChange={(e) => setCampDesc(e.target.value)}
                placeholder="Campaign goals and instructions..."
                className="eco-input"
                required
              />
              <button type="submit" className="btn-primary">
                Create Campaign
              </button>
            </form>
          </div>

          {/* Feedback / Contact Messages */}
          <div className="eco-card p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#1F2937]">
              User Feedback &amp; RWA Inquiries ({feedbacks.length})
            </h3>
            <div className="space-y-3">
              {feedbacks.map((fb) => (
                <div
                  key={fb._id}
                  className="rounded-xl bg-[#F8FAFC] border border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#1F2937]">
                      {fb.subject}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        from {fb.name} ({fb.email})
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 mt-1">{fb.message}</p>
                  </div>
                  {fb.status === 'New' ? (
                    <button
                      type="button"
                      onClick={() => handleReviewFeedback(fb._id)}
                      className="btn-secondary !px-3 !py-1.5 text-xs shrink-0"
                    >
                      Mark Reviewed
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#198754]">
                      Reviewed
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="eco-card p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#1F2937]">
              Published Announcements ({announcements.length}) &amp; Campaigns ({campaigns.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {announcements.map((a) => (
                <div
                  key={a._id}
                  className="rounded-xl border border-slate-100 p-3.5 bg-[#F8FAFC]"
                >
                  <span className="text-[10px] font-bold uppercase text-[#198754]">
                    {a.category}
                  </span>
                  <p className="font-bold text-sm text-[#1F2937]">{a.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{a.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* User Profile Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="eco-card w-full max-w-md p-6 space-y-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">User Profile</h3>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <p>
                <strong>Name:</strong> {selectedUser.name}
              </p>
              <p>
                <strong>Email:</strong> {selectedUser.email}
              </p>
              <p>
                <strong>Phone:</strong> {selectedUser.phone}
              </p>
              <p>
                <strong>Role:</strong> {selectedUser.role}
              </p>
              <p>
                <strong>Location:</strong> {selectedUser.address?.street},{' '}
                {selectedUser.address?.area}, {selectedUser.address?.pincode}
              </p>
              <p>
                <strong>Total Recycled:</strong> {selectedUser.totalKgRecycled}{' '}
                kg
              </p>
              <p>
                <strong>EcoPoints:</strong> {selectedUser.rewardPoints}
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
