import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User as UserIcon,
  Award,
  Recycle,
  Star,
  Save,
  ArrowLeft,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEMO_LOCATIONS, Review } from '../types';
import { Navbar } from '../components/Navbar';
import { getDashboardPath } from '../components/ProtectedRoute';

export const ProfilePage: React.FC = () => {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [street, setStreet] = useState(user?.address?.street || '');
  const [area, setArea] = useState(user?.address?.area || 'Bengaluru');
  const [pincode, setPincode] = useState(user?.address?.pincode || '560001');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setCompanyName(user.companyName || '');
      setStreet(user.address?.street || '');
      setArea(user.address?.area || 'Bengaluru');
      setPincode(user.address?.pincode || '560001');
      api
        .get(`/reviews/user/${user._id}`)
        .then((res) => setReviews(res.data.reviews || []))
        .catch(() => {});
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      formData.append('companyName', companyName);
      formData.append(
        'address',
        JSON.stringify({
          street,
          area,
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode,
        })
      );
      if (profileFile) formData.append('profileImage', profileFile);
      if (newPassword) {
        formData.append('currentPassword', currentPassword);
        formData.append('newPassword', newPassword);
      }

      const { data } = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUser(data.user);
      setCurrentPassword('');
      setNewPassword('');
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <div className="mx-auto max-w-5xl w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link
              to={getDashboardPath(user.role)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#198754] hover:underline mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
              Profile &amp; Account Settings
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Summary Card */}
          <div className="eco-card p-6 space-y-5 h-fit">
            <div className="flex items-center gap-4">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className="h-16 w-16 rounded-2xl object-cover border border-emerald-200"
                />
              ) : (
                <div className="h-16 w-16 rounded-2xl bg-[#DCFCE7] text-[#14532D] flex items-center justify-center font-display text-2xl font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-[#1F2937] truncate">
                  {user.name}
                </h2>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#198754]">
                  {user.role.replace('_', ' ')}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
              <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                <Recycle className="h-4 w-4 text-[#198754] mx-auto mb-1" />
                <p className="text-sm font-bold text-[#1F2937]">
                  {user.totalKgRecycled} kg
                </p>
                <p className="text-[10px] text-slate-500">Recycled</p>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                <Award className="h-4 w-4 text-[#198754] mx-auto mb-1" />
                <p className="text-sm font-bold text-[#1F2937]">
                  {user.rewardPoints}
                </p>
                <p className="text-[10px] text-slate-500">EcoPoints</p>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                <Star className="h-4 w-4 text-amber-500 mx-auto mb-1" />
                <p className="text-sm font-bold text-[#1F2937]">
                  {user.averageRating || '5.0'}
                </p>
                <p className="text-[10px] text-slate-500">Rating</p>
              </div>
            </div>

            <div className="pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Recent Reviews ({reviews.length})
              </h3>
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500">No reviews received yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="rounded-xl bg-[#F8FAFC] p-3 border border-slate-100"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{rev.reviewerId?.name || 'Community Member'}</span>
                        <span className="text-amber-600">★ {rev.rating}/5</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Edit Form */}
          <form
            onSubmit={handleSave}
            className="lg:col-span-2 eco-card p-6 space-y-5"
          >
            <h3 className="font-display text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <UserIcon className="h-5 w-5 text-[#198754]" />
              Update Personal &amp; Address Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="eco-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Indian Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="eco-input"
                  required
                />
              </div>
              {(user.role === 'collector' ||
                user.role === 'recycling_company') && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Organization / Collection Hub Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="eco-input"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Bengaluru Area
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="eco-input"
                >
                  {DEMO_LOCATIONS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  PIN Code
                </label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  maxLength={6}
                  className="eco-input"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="eco-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Profile Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProfileFile(e.target.files?.[0] || null)}
                  className="eco-input"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h4 className="text-sm font-bold text-[#1F2937]">
                Change Password (Optional)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="eco-input"
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="eco-input"
                />
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
