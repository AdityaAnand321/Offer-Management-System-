import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Footer from './Footer';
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
const StoreDashboard = () => {
  const navigate = useNavigate();
  const { showLoading } = useLoading();
  const [coupons, setCoupons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    description: '',
    discount: '',
    redirectLink: '',
    expiryDate: '',
    totalCouponsIssued: '',
    minimumPrice: '',
    category: ''
  });
  const [formErrors, setFormErrors] = useState({});
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  
  const user = JSON.parse(localStorage.getItem('user') || '{"name": "Store Owner"}');

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    setIsLoadingData(true);
    try {
      const response = await api.get('/coupons/store');
      setCoupons(response.data);
    } catch (err) {
      setError('Failed to fetch coupons');
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.code || formData.code.trim().length < 3) {
      errors.code = 'Coupon code must be at least 3 characters';
    }
    
    if (!formData.title || formData.title.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters';
    }
    
    if (!formData.discount || formData.discount.trim().length < 1) {
      errors.discount = 'Discount is required';
    }
    
    if (!formData.redirectLink) {
      errors.redirectLink = 'Redirect link is required';
    } else if (!/^https?:\/\/.+/.test(formData.redirectLink)) {
      errors.redirectLink = 'Please enter a valid URL (starting with http:// or https://)';
    }
    
    if (!formData.expiryDate) {
      errors.expiryDate = 'Expiry date is required';
    } else if (new Date(formData.expiryDate) < new Date()) {
      errors.expiryDate = 'Expiry date cannot be in the past';
    }
    
    if (!formData.totalCouponsIssued || Number(formData.totalCouponsIssued) < 1) {
      errors.totalCouponsIssued = 'Total coupons issued must be at least 1';
    }
    
    if (formData.minimumPrice === '' || formData.minimumPrice === null || Number(formData.minimumPrice) < 0) {
      errors.minimumPrice = 'Minimum price must be 0 or greater';
    }
    
    if (!formData.category) {
      errors.category = 'Category is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!validateForm()) {
      setError('Please fix the form errors before submitting');
      return;
    }
    
    setLoading(true);

    try {
      if (editingCoupon) {
        await api.put(`/coupons/${editingCoupon._id}`, formData);
        setSuccess('Coupon updated successfully');
      } else {
        await api.post('/coupons', formData);
        setSuccess('Coupon created successfully');
      }
      fetchCoupons();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save coupon');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      title: coupon.title,
      description: coupon.description || '',
      discount: coupon.discount,
      redirectLink: coupon.redirectLink,
      expiryDate: coupon.expiryDate.split('T')[0],
      totalCouponsIssued: coupon.totalCouponsIssued || coupon.maxUsage || coupon.totalCount || '',
      minimumPrice: coupon.minimumPrice || '',
      category: coupon.category || ''
    });
    setFormErrors({});
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this coupon? This action cannot be undone.')) return;

    try {
      await api.delete(`/coupons/${id}`);
      setSuccess('Coupon deleted successfully');
      fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete coupon');
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      title: '',
      description: '',
      discount: '',
      redirectLink: '',
      expiryDate: '',
      totalCouponsIssued: '',
      minimumPrice: '',
      category: ''
    });
    setFormErrors({});
    setEditingCoupon(null);
    setShowForm(false);
    setError('');
    setSuccess('');
  };

  const handleLogout = () => {
    showLoading();
    localStorage.removeItem('user');
    navigate('/');
  };

  const isExpired = (date) => new Date(date) < new Date();

  // --- Icons ---
  const PlusIcon = () => (
    <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  );

  const EditIcon = () => (
    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );

  const TrashIcon = () => (
    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );

  const ChartIcon = () => (
    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );

  const LogoutIcon = () => (
    <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );

  const CloseIcon = () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>

      <ParticleBackground />

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-40 bg-white/70 backdrop-blur-lg border-b border-white/20 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center group cursor-pointer" onClick={() => navigate('/')}>
              <img 
                src="/img/a.png" 
                alt="LAYERS Logo" 
                className="w-10 h-10 object-contain mr-3 group-hover:scale-105 transition-transform duration-300"
              />
              <span className="text-2xl font-extrabold tracking-tight text-slate-800 group-hover:text-blue-600 transition-colors">LAYERS</span>
            </div>
            
            <div className="flex items-center gap-4 md:gap-6">
              <div className="hidden md:block text-sm text-slate-500 text-right">
                <div className="text-xs uppercase tracking-wider font-semibold text-slate-400">Signed in as</div>
                <div className="font-bold text-slate-900">{user.name}</div>
              </div>
              
              <div className="flex items-center gap-3">
               <button
  onClick={() => navigate('/store/analytics')}
  className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-semibold text-black-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
>
  <img
    src="https://img.icons8.com/matisse/100/analytics.png"
    alt="Advanced Analytics"
    className="w-10 h-10 opacity-80 group-hover:opacity-100"
  />
  Analytics
</button>

                <button 
                  onClick={handleLogout}
                  className=" flex px-5 py-2.5 text-sm font-bold text-white bg-slate-900 rounded-full hover:bg-slate-800 transition-all hover:-translate-y-0.5"
                >
                  Logout
                  <LogoutIcon />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 animate-fade-in-up">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              Manage <span className="text-sky-500">Coupons</span>
            </h1>
            <p className="mt-2 text-lg text-slate-600">
              Create, edit, and track your store's promotional offers.
            </p>
          </div>
          <button 
            onClick={() => setShowForm(true)} 
            className="flex items-center justify-center px-6 py-3.5 bg-black hover:bg-black text-sky-100 font-bold rounded-xl shadow-lg shadow-black-600/30 transition-all hover:-translate-y-1 active:scale-95"
          >
            <PlusIcon />
            Create New Coupon
          </button>
        </div>

        {/* Global Notifications */}
        <div className="fixed bottom-8 right-8 z-[60] flex flex-col gap-3">
          {error && (
            <div className="bg-red-300 text-black-600 px-6 py-4 rounded-xl shadow-xl border border-red-300 flex items-center animate-fade-in-up">
              <span className="font-medium mr-2">Error:</span> {error}
            </div>
          )}
          {success && (
            <div className="bg-green-200 text-black px-6 py-4 rounded-xl shadow-xl border border-green-100 flex items-center animate-fade-in-up">
              <span className="font-medium mr-2">Success:</span> {success}
            </div>
          )}
        </div>

        {/* Modal Form */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in-up">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-2xl font-bold text-slate-800">
                  {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
                </h3>
                <button 
                  onClick={resetForm}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <CloseIcon />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Coupon Code *</label>
                      <input
                        type="text"
                        name="code"
                        value={formData.code}
                        onChange={handleChange}
                        required
                        disabled={!!editingCoupon}
                        className={`w-full px-4 py-3 rounded-xl border outline-none transition-all font-mono disabled:bg-slate-50 disabled:text-slate-500 ${
                          formErrors.code 
                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                            : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                        }`}
                        placeholder="SUMMER2024"
                      />
                      {formErrors.code && (
                        <p className="text-xs text-red-600 mt-1">{formErrors.code}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Discount Amount *</label>
                      <input
                        type="text"
                        name="discount"
                        value={formData.discount}
                        onChange={handleChange}
                        placeholder="e.g. 20% OFF or ₹100"
                        required
                        className={`w-full px-4 py-3 rounded-xl border outline-none transition-all ${
                          formErrors.discount 
                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                            : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                        }`}
                      />
                      {formErrors.discount && (
                        <p className="text-xs text-red-600 mt-1">{formErrors.discount}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Campaign Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl border outline-none transition-all ${
                        formErrors.title 
                          ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                          : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                      }`}
                      placeholder="Summer Sale Special"
                    />
                    {formErrors.title && (
                      <p className="text-xs text-red-600 mt-1">{formErrors.title}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows="3"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all resize-none"
                      placeholder="Briefly describe the offer terms..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Redirect URL *</label>
                    <input
                      type="url"
                      name="redirectLink"
                      value={formData.redirectLink}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl border outline-none transition-all text-blue-600 ${
                        formErrors.redirectLink 
                          ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                          : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                      }`}
                      placeholder="https://yourstore.com/sale"
                    />
                    {formErrors.redirectLink && (
                      <p className="text-xs text-red-600 mt-1">{formErrors.redirectLink}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Expiry Date *</label>
                      <input
                        type="date"
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleChange}
                        required
                        min={new Date().toISOString().split('T')[0]}
                        className={`w-full px-4 py-3 rounded-xl border outline-none transition-all ${
                          formErrors.expiryDate 
                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                            : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                        }`}
                      />
                      {formErrors.expiryDate && (
                        <p className="text-xs text-red-600">{formErrors.expiryDate}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Total Coupons Issued *</label>
                      <input
                        type="number"
                        name="totalCouponsIssued"
                        value={formData.totalCouponsIssued}
                        onChange={handleChange}
                        required
                        min="1"
                        placeholder="100"
                        className={`w-full px-4 py-3 rounded-xl border outline-none transition-all ${
                          formErrors.totalCouponsIssued 
                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                            : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                        }`}
                      />
                      {formErrors.totalCouponsIssued && (
                        <p className="text-xs text-red-600">{formErrors.totalCouponsIssued}</p>
                      )}
                      <p className="text-xs text-slate-500">Total number of coupons to be issued</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Minimum Price (₹) *</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-semibold">₹</span>
                      <input
                        type="number"
                        name="minimumPrice"
                        value={formData.minimumPrice}
                        onChange={handleChange}
                        required
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none transition-all ${
                          formErrors.minimumPrice 
                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                            : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                        }`}
                      />
                    </div>
                    {formErrors.minimumPrice && (
                      <p className="text-xs text-red-600">{formErrors.minimumPrice}</p>
                    )}
                    <p className="text-xs text-slate-500">Minimum purchase amount required to use this coupon</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      className={`w-full px-4 py-3 rounded-xl border outline-none transition-all ${
                        formErrors.category 
                          ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                          : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                      }`}
                    >
                      <option value="">Select a category</option>
                      <option value="Clothing">Clothing</option>
                      <option value="Footwear">Footwear</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Food & Beverages">Food & Beverages</option>
                      <option value="Beauty & Personal Care">Beauty & Personal Care</option>
                      <option value="Home & Kitchen">Home & Kitchen</option>
                      <option value="Sports & Outdoors">Sports & Outdoors</option>
                      <option value="Books & Media">Books & Media</option>
                      <option value="Toys & Games">Toys & Games</option>
                      <option value="Health & Wellness">Health & Wellness</option>
                      <option value="Automotive">Automotive</option>
                      <option value="Travel & Tourism">Travel & Tourism</option>
                      <option value="Fashion Accessories">Fashion Accessories</option>
                      <option value="Jewelry">jewellery</option>
                      <option value="Furniture">Furniture</option>
                      <option value="Pet Supplies">Pet Supplies</option>
                      <option value="Office Supplies">Office Supplies</option>
                      <option value="Gifts & Flowers">Gifts & Flowers</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Other">Other</option>
                    </select>
                    {formErrors.category && (
                      <p className="text-xs text-red-600">{formErrors.category}</p>
                    )}
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="flex-1 px-6 py-3.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 px-6 py-3.5 rounded-xl bg-black text-white font-bold hover:bg-black shadow-lg shadow-blue-600/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Saving...' : editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Coupons Grid */}
        {isLoadingData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-white rounded-3xl animate-pulse shadow-sm border border-slate-100"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {coupons.length === 0 ? (
              <div className="col-span-full py-24 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                <div className="mx-auto w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-6">
                  <PlusIcon />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No coupons yet</h3>
                <p className="text-slate-500 mt-2 mb-6">Create your first coupon to start attracting customers.</p>
                <button 
                  onClick={() => setShowForm(true)} 
                  className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
                >
                  Create Coupon
                </button>
              </div>
            ) : (
              coupons.map((coupon, index) => {
                const expired = isExpired(coupon.expiryDate);
                const totalIssued = coupon.totalCouponsIssued || coupon.maxUsage || coupon.totalCount || 0;
                const percentUsed = totalIssued > 0 ? (coupon.usageCount / totalIssued) * 100 : 0;
                
                return (
                  <div 
                    key={coupon._id}
                    style={{ animationDelay: `${index * 100}ms` }}
                    className={`group relative bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-300 animate-fade-in-up hover:-translate-y-1 ${
                      expired ? 'opacity-75 grayscale-[0.3]' : ''
                    }`}
                  >
                    {/* Status Indicator Bar */}
                    <div className={`h-1.5 w-full ${expired ? 'bg-red-500' : 'bg-green-500'}`} />
                    
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                          expired ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {expired ? 'Expired' : 'Active'}
                        </span>
                        
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleEdit(coupon)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <EditIcon />
                          </button>
                          <button 
                            onClick={() => handleDelete(coupon._id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-slate-900 mb-1 truncate">{coupon.title}</h3>
                      <div className="text-2xl font-extrabold text-orange-600 mb-4">{coupon.discount}</div>

                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 mb-4 flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Code</span>
                        <code className="font-mono font-bold text-slate-700 text-lg">{coupon.code}</code>
                      </div>

                      {/* Usage Progress */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-medium text-slate-500">
                          <span>Usage</span>
                          <span>{coupon.usageCount} / {totalIssued || '∞'}</span>
                        </div>
                        {totalIssued > 0 && (
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${percentUsed > 90 ? 'bg-red-500' : 'bg-sky-400'}`} 
                              style={{ width: `${Math.min(percentUsed, 100)}%` }}
                            />
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 flex justify-between">
                         <span>Expires: {new Date(coupon.expiryDate).toLocaleDateString()}</span>
                         {coupon.description && <span className="truncate max-w-[120px]" title={coupon.description}>{coupon.description}</span>}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default StoreDashboard;

