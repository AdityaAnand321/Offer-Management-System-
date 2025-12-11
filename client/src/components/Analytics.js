import React, { useState, useEffect, useRef, useMemo } from 'react';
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

// --- Custom Chart Components (No External Library) ---

const BarChart = ({ data }) => {
  if (!data || data.length === 0) return <div className="h-full flex items-center justify-center text-slate-400">No data available</div>;

  const maxVal = Math.max(...data.map(d => d.value), 1);
  
  return (
    <div className="w-full space-y-4">
      {data.map((item, index) => (
        <div key={index} className="relative">
          <div className="flex justify-between text-sm mb-1">
            <span className="font-semibold text-slate-700">{item.label}</span>
            <span className="font-bold text-slate-900">{item.value}</span>
          </div>
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${(item.value / maxVal) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const TrendChart = ({ data }) => {
  if (!data || data.length < 2) return <div className="h-full flex items-center justify-center text-slate-400">Not enough data for trends</div>;

  // Normalize data for SVG
  const height = 100;
  const width = 100;
  const maxVal = Math.max(...data.map(d => d.count), 1);
  
  // Create points for polyline
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - (d.count / maxVal) * height; // Invert Y because SVG 0 is top
    return `${x},${y}`;
  }).join(' ');

  // Create fill area path
  const areaPath = `${points} ${width},${height} 0,${height}`;

  return (
    <div className="w-full h-40 relative">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
        {/* Gradient Definition */}
        <defs>
          <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0"/>
          </linearGradient>
        </defs>
        
        {/* Area Fill */}
        <polygon points={areaPath} fill="url(#chartGradient)" />
        
        {/* Line */}
        <polyline 
          points={points} 
          fill="none" 
          stroke="#4f46e5" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          vectorEffect="non-scaling-stroke"
        />
        
        {/* Points */}
        {data.map((d, i) => {
           const x = (i / (data.length - 1)) * width;
           const y = height - (d.count / maxVal) * height;
           return (
             <circle 
               key={i} 
               cx={x} 
               cy={y} 
               r="1.5" 
               className="fill-white stroke-indigo-600 stroke-[0.5] hover:r-2 transition-all" 
               vectorEffect="non-scaling-stroke"
             >
               <title>{d.date}: {d.count} uses</title>
             </circle>
           );
        })}
      </svg>
      
      {/* X-Axis Labels */}
      <div className="flex justify-between text-[10px] text-slate-400 mt-2">
        <span>{data[0].date}</span>
        <span>{data[data.length - 1].date}</span>
      </div>
    </div>
  );
};

const DonutChart = ({ data, size = 200 }) => {
  if (!data || data.length === 0) return <div className="h-full flex items-center justify-center text-slate-400">No data available</div>;

  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) return <div className="h-full flex items-center justify-center text-slate-400">No data available</div>;

  const center = size / 2;
  const radius = (size - 40) / 2;
  const innerRadius = radius * 0.65;
  const circumference = 2 * Math.PI * radius;

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Calculate angles for each segment
  let currentOffset = 0;
  const segments = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const segmentLength = (percentage / 100) * circumference;
    const offset = currentOffset;
    currentOffset += segmentLength;
    
    return {
      ...item,
      percentage,
      length: segmentLength,
      offset: circumference - offset,
      color: colors[index % colors.length]
    };
  });

  return (
    <div className="flex flex-col items-center w-full">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
        <defs>
          {colors.map((color, i) => (
            <linearGradient key={i} id={`donutGradient-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.9" />
              <stop offset="100%" stopColor={color} stopOpacity="1" />
            </linearGradient>
          ))}
        </defs>
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={radius - innerRadius}
        />
        {/* Segments */}
        {segments.map((segment, index) => (
          <circle
            key={index}
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#donutGradient-${index})`}
            strokeWidth={radius - innerRadius}
            strokeDasharray={`${segment.length} ${circumference}`}
            strokeDashoffset={segment.offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        ))}
        {/* Center text */}
        <text
          x={center}
          y={center - 5}
          textAnchor="middle"
          className="fill-slate-900 font-bold text-lg"
          transform={`rotate(90 ${center} ${center})`}
        >
          {total}
        </text>
        <text
          x={center}
          y={center + 10}
          textAnchor="middle"
          className="fill-slate-500 text-xs"
          transform={`rotate(90 ${center} ${center})`}
        >
          Total
        </text>
      </svg>
      <div className="mt-6 space-y-3 w-full max-w-xs">
        {segments.map((segment, index) => {
          const percentage = segment.percentage.toFixed(1);
          return (
            <div key={index} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: segment.color }}></div>
                <span className="text-slate-700 font-medium">{segment.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">{segment.value}</span>
                <span className="text-slate-400 text-xs">({percentage}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


// --- Icons ---
const BackIcon = () => (
  <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const TrendUpIcon = () => (
  <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

const TicketIcon = () => (
  <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
  </svg>
);

const FireIcon = () => (
  <svg className="w-6 h-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C13 2.97 13 9 13 9a2.035 2.035 0 00.95 1.594c.368.226.756.295 1.05.295 2.158 0 4.078 1.95 4.657 3.394a8.034 8.034 0 01-1.657 7.774z" />
  </svg>
);

const ClockIcon = () => (
  <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const UsersIcon = () => (
  <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

// --- Main Analytics Component ---
const Analytics = () => {
  const navigate = useNavigate();
  const { showLoading } = useLoading();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{"name": "Store Owner"}');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/analytics');
      setAnalytics(response.data);
    } catch (err) {
      setError('Failed to fetch analytics data');
      // Mock data for demonstration if API fails (Optional, can be removed)
      // setAnalytics(mockAnalyticsData); 
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    showLoading();
    localStorage.removeItem('user');
    navigate('/');
  };

  // Process data for charts
  const topCouponsData = useMemo(() => {
    if (!analytics?.topCoupons) return [];
    return analytics.topCoupons.map(c => ({
      label: c.code,
      value: c.usageCount
    })).slice(0, 5); // Top 5
  }, [analytics]);

  const trendData = useMemo(() => {
    if (!analytics?.recentUsage) return [];
    
    // Group usage by date
    const usageByDate = {};
    const sortedUsage = [...analytics.recentUsage].sort((a, b) => new Date(a.usedAt) - new Date(b.usedAt));
    
    sortedUsage.forEach(usage => {
      const date = new Date(usage.usedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      usageByDate[date] = (usageByDate[date] || 0) + 1;
    });

    return Object.keys(usageByDate).map(date => ({
      date,
      count: usageByDate[date]
    }));
  }, [analytics]);

  const statusDistributionData = useMemo(() => {
    if (!analytics) return [];
    return [
      { label: 'Active', value: analytics.overview.activeCoupons },
      { label: 'Expired', value: analytics.overview.expiredCoupons }
    ];
  }, [analytics]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Gathering insights...</p>
        </div>
      </div>
    );
  }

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
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/store/dashboard')}
                className="p-2 -ml-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-all"
                title="Back to Dashboard"
              >
                <BackIcon />
              </button>
              <h1 className="text-2xl font-bold text-slate-800">Analytics Dashboard</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="hidden sm:block text-sm text-slate-500">
                Welcome, <span className="font-semibold text-slate-900">{user.name}</span>
              </span>
              <button 
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-red-600 hover:border-red-100 shadow-sm transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {error ? (
          <div className="bg-red-50 text-red-600 px-6 py-4 rounded-xl shadow-sm border border-red-100 text-center animate-fade-in-up">
            {error}
          </div>
        ) : (
          analytics && (
            <div className="space-y-8 animate-fade-in-up">
              
              {/* Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Total Coupons */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:-translate-y-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-500 mb-1">Total Coupons</p>
                      <h3 className="text-3xl font-extrabold text-slate-900">{analytics.overview.totalCoupons}</h3>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                      <TicketIcon />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-slate-400">
                    <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded mr-2 font-medium">Lifetime</span>
                    Tracked created assets
                  </div>
                </div>

                {/* Active Coupons */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:-translate-y-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-500 mb-1">Active Now</p>
                      <h3 className="text-3xl font-extrabold text-slate-900">{analytics.overview.activeCoupons}</h3>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-2xl text-orange-500">
                      <FireIcon />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-slate-400">
                    <TrendUpIcon />
                    <span className="ml-1 text-green-600 font-medium">Live</span>
                    <span className="ml-1">campaigns running</span>
                  </div>
                </div>

                {/* Total Redemptions */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:-translate-y-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-500 mb-1">Redemptions</p>
                      <h3 className="text-3xl font-extrabold text-slate-900">{analytics.overview.totalUsage}</h3>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                      <UsersIcon />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-slate-400">
                    <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded mr-2 font-medium">Uses</span>
                    Customer interactions
                  </div>
                </div>

                {/* Expired */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:-translate-y-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-500 mb-1">Expired</p>
                      <h3 className="text-3xl font-extrabold text-slate-900">{analytics.overview.expiredCoupons}</h3>
                    </div>
                    <div className="p-3 bg-red-50 rounded-2xl text-red-500">
                      <ClockIcon />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-slate-400">
                    <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded mr-2 font-medium">Past</span>
                    Ended campaigns
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Top Performing Coupons Chart */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <span className="w-1 h-6 bg-blue-600 rounded-full mr-3"></span>
                    Top Performing Coupons
                  </h2>
                  <div className="mt-4">
                     <BarChart data={topCouponsData} />
                  </div>
                </div>

                {/* Usage Trend Chart */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <span className="w-1 h-6 bg-indigo-600 rounded-full mr-3"></span>
                    Redemption Trends
                  </h2>
                  <div className="mt-4">
                    <TrendChart data={trendData} />
                  </div>
                </div>
              </div>

              {/* Additional Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                
                {/* Status Distribution Donut Chart */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <span className="w-1 h-6 bg-green-600 rounded-full mr-3"></span>
                    Coupon Status Distribution
                  </h2>
                  <div className="mt-4 flex justify-center">
                    <DonutChart data={statusDistributionData} size={200} />
                  </div>
                </div>

                {/* Usage Statistics */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <span className="w-1 h-6 bg-purple-600 rounded-full mr-3"></span>
                    Usage Statistics
                  </h2>
                  <div className="space-y-6 mt-4">
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                      <div>
                        <p className="text-sm text-slate-600">Total Redemptions</p>
                        <p className="text-2xl font-bold text-blue-600">{analytics.overview.totalUsage}</p>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <UsersIcon />
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                      <div>
                        <p className="text-sm text-slate-600">Active Campaigns</p>
                        <p className="text-2xl font-bold text-green-600">{analytics.overview.activeCoupons}</p>
                      </div>
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <FireIcon />
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl">
                      <div>
                        <p className="text-sm text-slate-600">Average Usage per Coupon</p>
                        <p className="text-2xl font-bold text-orange-600">
                          {analytics.overview.totalCoupons > 0 
                            ? (analytics.overview.totalUsage / analytics.overview.totalCoupons).toFixed(1)
                            : '0'}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                        <TrendUpIcon />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity Table */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-8 border-b border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900">Recent Activity Log</h2>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider">
                        <th className="px-8 py-4 font-semibold">Coupon Code</th>
                        <th className="px-8 py-4 font-semibold">Campaign Title</th>
                        <th className="px-8 py-4 font-semibold">Redeemed At</th>
                        <th className="px-8 py-4 font-semibold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analytics.recentUsage.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="px-8 py-12 text-center text-slate-400">
                            No recent usage data found.
                          </td>
                        </tr>
                      ) : (
                        analytics.recentUsage.map((usage, index) => (
                          <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-8 py-4">
                              <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">
                                {usage.couponCode}
                              </span>
                            </td>
                            <td className="px-8 py-4 text-slate-600 font-medium">{usage.couponTitle}</td>
                            <td className="px-8 py-4 text-slate-500 text-sm">
                              {new Date(usage.usedAt).toLocaleString()}
                            </td>
                            <td className="px-8 py-4 text-right">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Redeemed
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Analytics;