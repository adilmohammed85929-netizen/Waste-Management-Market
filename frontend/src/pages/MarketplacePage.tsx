import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  IndianRupee,
  SlidersHorizontal,
  Calendar,
  User as UserIcon,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../services/api';
import {
  DEMO_LOCATIONS,
  WASTE_CATEGORIES,
  WasteListing,
  User,
  resolveListingImage,
} from '../types';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { StatusBadge } from '../components/StatusBadge';

export const MarketplacePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [listings, setListings] = useState<WasteListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(
    searchParams.get('category') || 'All'
  );
  const [location, setLocation] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minQuantity, setMinQuantity] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  const fetchListings = async (targetPage = page) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (location !== 'All') params.set('location', location);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minQuantity) params.set('minQuantity', minQuantity);
      params.set('sort', sort);
      params.set('page', String(targetPage));
      params.set('limit', '9');

      const { data } = await api.get(`/listings?${params.toString()}`);
      setListings(data.listings || []);
      setPagination(data.pagination || { total: 0, pages: 1 });
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings(page);
  }, [category, location, sort, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchListings(1);
  };

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setLocation('All');
    setMinPrice('');
    setMaxPrice('');
    setMinQuantity('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <div className="bg-gradient-to-r from-[#14532D] to-[#198754] text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
            Recyclable Waste Marketplace
          </h1>
          <p className="text-sm sm:text-base text-emerald-100 mt-1.5">
            Discover verified plastic, cardboard, metal, glass, and e-waste lots
            across Bengaluru.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8 flex-1 space-y-6">
        {/* Search & Filters */}
        <form
          onSubmit={handleSearchSubmit}
          className="eco-card p-5 space-y-4"
        >
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search PET bottles, aluminium, cardboard, e-waste..."
                className="eco-input pl-10"
              />
            </div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="eco-input md:w-56"
            >
              <option value="All">All 9 Categories</option>
              {WASTE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              className="eco-input md:w-48"
            >
              <option value="All">All Bengaluru Areas</option>
              {DEMO_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary">
              <SlidersHorizontal className="h-4 w-4" />
              Apply
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
            <input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min Price (₹)"
              className="eco-input text-xs"
            />
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max Price (₹)"
              className="eco-input text-xs"
            />
            <input
              type="number"
              value={minQuantity}
              onChange={(e) => setMinQuantity(e.target.value)}
              placeholder="Min Weight (kg)"
              className="eco-input text-xs"
            />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="eco-input text-xs"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="qty_desc">Weight: Highest (kg)</option>
            </select>
            <button
              type="button"
              onClick={handleReset}
              className="btn-outline text-xs"
            >
              Reset Filters
            </button>
          </div>
        </form>

        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>
            Showing <strong>{listings.length}</strong> of{' '}
            <strong>{pagination.total}</strong> approved recyclable listings
          </span>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="eco-card h-80 animate-pulse bg-slate-100"
              />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="eco-card p-12 text-center space-y-3">
            <p className="font-display text-xl font-bold text-[#1F2937]">
              No matching waste listings found
            </p>
            <p className="text-sm text-slate-500">
              Try adjusting your category, location, or price filters.
            </p>
            <button onClick={handleReset} className="btn-primary">
              Show All Listings
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item) => {
              const seller = item.sellerId as User;
              return (
                <div
                  key={item._id}
                  className="eco-card-hover overflow-hidden flex flex-col"
                >
                  <div className="relative h-48 bg-[#DCFCE7]/35">
                    <img
                      src={resolveListingImage(item.image, item.category)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#14532D] shadow-sm">
                      {item.category}
                    </span>
                    <div className="absolute top-3 right-3">
                      <StatusBadge label={item.listingStatus} />
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-bold text-[#1F2937] line-clamp-1">
                        {item.title}
                      </h3>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#198754]" />
                          {item.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UserIcon className="h-3.5 w-3.5 text-[#198754]" />
                          {seller?.name || 'Resident'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#198754]" />
                          {new Date(item.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                          {item.quantity} kg
                        </span>
                        <span className="inline-flex items-center font-display text-xl font-extrabold text-[#198754]">
                          <IndianRupee className="h-4 w-4" />
                          {item.price}
                        </span>
                      </div>
                      <Link
                        to={`/marketplace/${item._id}`}
                        className="btn-primary !px-4 !py-2 text-xs"
                      >
                        View Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="btn-outline !px-3 !py-2 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className="text-sm font-semibold text-slate-600">
              Page {page} of {pagination.pages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              className="btn-outline !px-3 !py-2 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};
