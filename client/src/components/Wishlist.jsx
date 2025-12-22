import React, { useState, useEffect, useRef } from 'react';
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

// --- Main Component ---
const Wishlist = () => {
  const navigate = useNavigate();
  const { showLoading } = useLoading();
  const [wishlistCoupons, setWishlistCoupons] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  const user = JSON.parse(localStorage.getItem('user') || '{"name": "User"}');

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/wishlist');
      setWishlistCoupons(response.data);
    } catch (err) {
      setError('Failed to load wishlist. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    showLoading();
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleRemoveFromWishlist = async (couponId) => {
    try {
      await api.delete(`/wishlist/${couponId}`);
      setWishlistCoupons(prev => prev.filter(c => c._id !== couponId));
    } catch (err) {
      setError('Failed to remove from wishlist. Please try again.');
    }
  };

  const handleRedirect = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const isExpired = (date) => new Date(date) < new Date();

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
          <h1 className="text-3xl font-bold text-slate-900"><i>My Wishlist</i></h1>
          <p className="mt-2 text-slate-500">Your saved coupons for later use.</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100">
            {error}
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-500 font-medium">Loading your wishlist...</p>
            </div>
          </div>
        ) : wishlistCoupons.length === 0 ? (
          <div className="text-center py-20">
            <div className="mb-6">
              <svg className="w-24 h-24 mx-auto text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-700 mb-2">Your wishlist is empty</h2>
            <p className="text-slate-500 mb-6">Start saving coupons you love!</p>
            <button
              onClick={() => navigate('/user/dashboard')}
              className="px-6 py-3 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition-all"
            >
              Browse Coupons
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistCoupons.map(coupon => {
              const expired = isExpired(coupon.expiryDate);
              
              return (
                <div 
                  key={coupon._id} 
                  className={`group relative rounded-2xl shadow-sm border overflow-hidden hover:shadow-xl transition-all duration-300 ${
                    expired 
                      ? 'bg-white border-slate-100 opacity-75 grayscale-[0.5]' 
                      : 'bg-white border-slate-100'
                  }`}
                >
                  {/* Top Accent Bar */}
                  <div className={`h-1.5 w-full ${
                    expired ? 'bg-red-500' : 'bg-green-300'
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
                        <button
                          onClick={() => handleRemoveFromWishlist(coupon._id)}
                          className="p-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Remove from Wishlist"
                        >
                          <svg 
                            className="w-5 h-5" 
                            fill="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>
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
                    </div>
                  </div>

                  {/* Status Overlays */}
                  {expired && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-100 text-red-800 px-4 py-2 rounded-full font-bold border border-red-200 shadow-lg rotate-12 backdrop-blur-sm z-10">
                      EXPIRED
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

    </div>
      <Footer />
    </>
  );
};

export default Wishlist;

