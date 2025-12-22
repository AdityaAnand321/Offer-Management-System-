import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './Dashboard.css';
import Footer from './Footer';
import Navbar from './Navbar';
import { useLoading } from '../contexts/LoadingContext';

// --- Internal Component: Custom Particle Background ---
const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const particleCount = 40;
    const connectionDistance = 140;
    const moveSpeed = 0.3;

    let w, h;
    let particles = [];

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    class Particle {
      constructor() {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * moveSpeed;
        this.vy = (Math.random() - 0.5) * moveSpeed;
        this.size = Math.random() * 2 + 1;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > w) this.vx *= -1;
        if (this.y < 0 || this.y > h) this.vy *= -1;
      }

      draw() {
        ctx.fillStyle = '#94a3b8';
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const init = () => {
      resize();
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p, index) => {
        p.update();
        p.draw();
        for (let j = index + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < connectionDistance) {
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 0.5;
            ctx.globalAlpha = 1 - distance / connectionDistance;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    init();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />;
};

// --- More Info Modal Component ---
const CouponDetailModal = ({ coupon, isOpen, onClose, onUse, isUsed, onToggleWishlist, inWishlist, loadingWishlist }) => {
  if (!isOpen || !coupon) return null;

  const expired = new Date(coupon.expiryDate) < new Date();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-900">Coupon Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-1 rounded-md">
                  {coupon.storeName}
                </span>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">{coupon.title}</h3>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-600">{coupon.discount}</div>
              </div>
            </div>
            
            {coupon.description && (
              <p className="text-slate-600 mb-4">{coupon.description}</p>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-600">Coupon Code:</span>
              <span className="font-mono font-bold text-slate-900">{coupon.code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Minimum Price:</span>
              <span className="font-semibold text-slate-900">₹{Number(coupon.minimumPrice) || 0}</span>
            </div>
            {coupon.category && (
              <div className="flex justify-between">
                <span className="text-slate-600">Category:</span>
                <span className="font-semibold text-slate-900">{coupon.category}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600">Usage Count:</span>
              <span className="font-semibold text-slate-900">{coupon.usageCount || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Expiry Date:</span>
              <span className="font-semibold text-slate-900">
                {new Date(coupon.expiryDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Status:</span>
              <span className={`font-semibold ${expired ? 'text-red-600' : 'text-green-600'}`}>
                {expired ? 'Expired' : 'Active'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(coupon.code);
                  alert(`Code "${coupon.code}" copied!`);
                }}
                className="flex-1 px-4 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                Copy Code
              </button>
              <button
                onClick={() => {
                  window.open(coupon.redirectLink, '_blank');
                }}
                disabled={expired}
                className="flex-1 px-4 py-3 bg-slate-900 text-white font-semibold rounded-xl hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                Visit Store
              </button>
              {!isUsed && !expired && (
                <button
                  onClick={() => {
                    onUse(coupon._id, coupon.code);
                    onClose();
                  }}
                  className="flex-1 px-4 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors"
                >
                  Mark Used
                </button>
              )}
            </div>
            <button
              onClick={() => onToggleWishlist(coupon._id)}
              disabled={loadingWishlist}
              className={`w-full px-4 py-3 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 ${
                inWishlist
                  ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <svg 
                className="w-5 h-5" 
                fill={inWishlist ? 'currentColor' : 'none'} 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main Component ---
const UserDashboard = () => {
  const navigate = useNavigate();
  const { showLoading } = useLoading();
  const [coupons, setCoupons] = useState([]);
  const [usedCoupons, setUsedCoupons] = useState(new Set());
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, active, expired
  const [categoryFilter, setCategoryFilter] = useState('all'); // all categories
  const [sortBy, setSortBy] = useState('newest'); // newest, expiry, price
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [wishlist, setWishlist] = useState(new Set());
  const [loadingWishlist, setLoadingWishlist] = useState(false);
  
  const user = JSON.parse(localStorage.getItem('user') || '{"name": "User"}');

  useEffect(() => {
    fetchCoupons();
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const response = await api.get('/wishlist');
      const wishlistCoupons = response.data;
      const wishlistIds = new Set(wishlistCoupons.map(c => c._id));
      setWishlist(wishlistIds);
    } catch (err) {
      console.error('Failed to fetch wishlist:', err);
    }
  };

  const toggleWishlist = async (couponId) => {
    if (loadingWishlist) return;
    
    setLoadingWishlist(true);
    try {
      const isInWishlist = wishlist.has(couponId);
      
      if (isInWishlist) {
        await api.delete(`/wishlist/${couponId}`);
        setWishlist(prev => {
          const newSet = new Set(prev);
          newSet.delete(couponId);
          return newSet;
        });
      } else {
        await api.post(`/wishlist/${couponId}`);
        setWishlist(prev => new Set([...prev, couponId]));
      }
    } catch (err) {
      console.error('Failed to update wishlist:', err);
      setError(err.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setLoadingWishlist(false);
    }
  };

  const fetchCoupons = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/coupons/active');
      const couponsData = response.data;
      setCoupons(couponsData);
      
      // Check which coupons the current user has already used
      const userId = user.id || user._id;
      const usedCouponIds = new Set();
      
      if (userId) {
        couponsData.forEach(coupon => {
          if (coupon.usedBy && Array.isArray(coupon.usedBy)) {
            const hasUsed = coupon.usedBy.some(
              usage => {
                const usageUserId = usage.userId?._id || usage.userId;
                return usageUserId && usageUserId.toString() === userId.toString();
              }
            );
            if (hasUsed) {
              usedCouponIds.add(coupon._id);
            }
          }
        });
      }
      
      setUsedCoupons(usedCouponIds);
    } catch (err) {
      setError('Failed to load coupons. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  // Get unique categories from coupons
  const availableCategories = useMemo(() => {
    const categories = new Set();
    coupons.forEach(coupon => {
      if (coupon.category) {
        categories.add(coupon.category);
      }
    });
    return Array.from(categories).sort();
  }, [coupons]);

  // Filter and sort coupons
  const filteredAndSortedCoupons = useMemo(() => {
    let filtered = [...coupons];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(coupon =>
        coupon.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coupon.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coupon.storeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (coupon.description && coupon.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(coupon => coupon.category === categoryFilter);
    }

    // Status filter
    if (filterType === 'active') {
      filtered = filtered.filter(coupon => new Date(coupon.expiryDate) >= new Date());
    } else if (filterType === 'expired') {
      filtered = filtered.filter(coupon => new Date(coupon.expiryDate) < new Date());
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'expiry') {
        return new Date(a.expiryDate) - new Date(b.expiryDate);
      } else if (sortBy === 'price') {
        return (a.minimumPrice || 0) - (b.minimumPrice || 0);
      } else { // newest
        return new Date(b.createdAt || b._id) - new Date(a.createdAt || a._id);
      }
    });

    return filtered;
  }, [coupons, searchQuery, filterType, categoryFilter, sortBy]);

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    setSuccess(`Code "${code}" copied!`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleUseCoupon = async (couponId, code) => {
    try {
      await api.post(`/coupons/${couponId}/use`);
      // Update local state immediately
      setUsedCoupons(prev => new Set([...prev, couponId]));
      setSuccess(`Used "${code}" successfully!`);
      setTimeout(() => setSuccess(''), 3000);
      // Refresh coupons to get updated data from backend
      fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark coupon as used');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleRedirect = (link) => {
    if (!link) return;
    const url = link.startsWith('http') ? link : `https://${link}`;
    window.open(url, '_blank');
  };

  const handleLogout = () => {
    showLoading();
    localStorage.removeItem('user');
    navigate('/');
  };

  const isExpired = (date) => new Date(date) < new Date();
  const isUsed = (couponId) => usedCoupons.has(couponId);

  return (
    <>
    <div className="relative min-h-screen bg-slate-50 text-slate-900 font-sans overflow-x-hidden">
      <ParticleBackground />

      {/* Navbar */}
      <Navbar 
        user={user}
        onLogout={handleLogout}
        dashboardLinks={[
          { label: 'Dashboard', path: '/user/dashboard' },
          { label: 'Wishlist', path: '/user/wishlist' }
        ]}
      />

      {/* Main Content */}
      <main className="relative z-10 pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 "><i>Available Coupons</i></h1>
          <p className="mt-2 text-slate-500">Discover and claim the latest deals from our partners.</p>
        </div>

        {/* Search, Filter, and Sort Controls */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search coupons by title, code, or store..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              />
            </div>
            
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
            >
              <option value="all">All Categories</option>
              {availableCategories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            {/* Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
            >
              <option value="all">All Coupons</option>
              <option value="active">Active Only</option>
              <option value="expired">Expired Only</option>
            </select>
            
            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
            >
              <option value="newest">Newest First</option>
              <option value="expiry">Sort by Expiry</option>
              <option value="price">Sort by Price</option>
            </select>
          </div>
          
          <div className="text-sm text-slate-500">
            Showing {filteredAndSortedCoupons.length} of {coupons.length} coupons
          </div>
        </div>

        {/* Notifications */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg shadow-lg border border-red-100 flex items-center animate-slide-up">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg shadow-lg border border-green-100 flex items-center animate-slide-up">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
              {success}
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-white rounded-2xl animate-pulse shadow-sm border border-slate-100"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedCoupons.length === 0 ? (
              <div className="col-span-full py-12 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-slate-900">No coupons found</h3>
                <p className="text-slate-500">Try adjusting your search or filters</p>
              </div>
            ) : (
              filteredAndSortedCoupons.map(coupon => {
                const expired = isExpired(coupon.expiryDate);
                const used = isUsed(coupon._id);
                
                return (
                  <div 
                    key={coupon._id} 
                    className={`group relative rounded-2xl shadow-sm border overflow-hidden hover:shadow-xl transition-all duration-300 ${
                      expired 
                        ? 'bg-white border-slate-100 opacity-75 grayscale-[0.5]' 
                        : used 
                          ? 'bg-slate-50 border-slate-200 opacity-50 grayscale'
                          : 'bg-white border-slate-100'
                    }`}
                  >
                    {/* Top Accent Bar */}
                    <div className={`h-1.5 w-full ${
                      expired ? 'bg-red-500' : used ? 'bg-slate-400' : 'bg-green-300'
                    }`} />

                    <div className="p-6">
                      {/* Store & Title */}
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-1 rounded-md">
                              {coupon.storeName || 'Store Deal'}
                            </span>
                            {coupon.category && (
                              <span className="text-xs font-semibold text-black-600 uppercase tracking-wider bg-purple-50 px-2 py-1 rounded-md">
                                {coupon.category}
                              </span>
                            )}
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 line-clamp-1">
                            {coupon.title}
                          </h3>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="text-2xl font-bold text-slate-900">{coupon.discount}</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleWishlist(coupon._id)}
                              disabled={loadingWishlist}
                              className={`p-1.5 rounded-lg transition-all ${
                                wishlist.has(coupon._id)
                                  ? 'text-red-500 hover:text-red-600 hover:bg-red-50'
                                  : 'text-slate-400 hover:text-red-500 hover:bg-red-50'
                              }`}
                              title={wishlist.has(coupon._id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                            >
                              <svg 
                                className="w-5 h-5" 
                                fill={wishlist.has(coupon._id) ? 'currentColor' : 'none'} 
                                viewBox="0 0 24 24" 
                                stroke="currentColor"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCoupon(coupon);
                                setShowModal(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                              title="More Info"
                            >
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-slate-600 text-sm mb-6 line-clamp-2 h-10">
                        {coupon.description || 'No description available for this exclusive offer.'}
                      </p>

                      {/* Code Section */}
                      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-3 flex items-center justify-between mb-4 group-hover:border-blue-200 transition-colors">
                        <div className="font-mono font-bold text-slate-700 tracking-wider">
                          {coupon.code}
                        </div>
                        <button
                          onClick={() => copyToClipboard(coupon.code)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all"
                          title="Copy Code"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>

                      {/* Meta Info */}
                      <div className="flex justify-between items-center text-xs text-slate-500 mb-6 font-medium">
                        <div className="flex items-center gap-1">
                          <span>Exp: {new Date(coupon.expiryDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {Number(coupon.minimumPrice) > 0 && (
                            <span>Min: ₹{Number(coupon.minimumPrice)}</span>
                          )}
                          <span>Used: {coupon.usageCount || 0}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleRedirect(coupon.redirectLink)}
                          disabled={expired}
                          className="flex-1 flex items-center justify-center gap-1 py-2.5 px-4 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
                        >
                          Visit
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </button>

                        {!used && !expired && (
                          <button
                            onClick={() => handleUseCoupon(coupon._id, coupon.code)}
                            className="flex-1 py-2.5 px-4 bg-white text-slate-700 border border-slate-200 text-sm font-semibold rounded-xl hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition-all"
                          >
                            Mark Used
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Status Overlays */}
                    {expired && (
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-100 text-red-800 px-4 py-2 rounded-full font-bold border border-red-200 shadow-lg rotate-12 backdrop-blur-sm z-10">
                        EXPIRED
                      </div>
                    )}
                    {used && (
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-100 text-slate-600 px-4 py-2 rounded-full font-bold border border-slate-200 shadow-lg -rotate-12 backdrop-blur-sm z-10">
                        USED
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* More Info Modal */}
      <CouponDetailModal
        coupon={selectedCoupon}
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedCoupon(null);
        }}
        onUse={handleUseCoupon}
        isUsed={selectedCoupon ? isUsed(selectedCoupon._id) : false}
        onToggleWishlist={toggleWishlist}
        inWishlist={selectedCoupon ? wishlist.has(selectedCoupon._id) : false}
        loadingWishlist={loadingWishlist}
      />
    </div>
      <Footer />
      </>
  );
};

export default UserDashboard;



