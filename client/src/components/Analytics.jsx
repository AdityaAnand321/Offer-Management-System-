import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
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
              className="h-full bg-gradient-to-r from-sky-400 to-black rounded-full transition-all duration-1000 ease-out"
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
            <stop offset="0%" stopColor="#43de95ff" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#30aa87ff" stopOpacity="0"/>
          </linearGradient>
        </defs>
        
        {/* Area Fill */}
        <polygon points={areaPath} fill="url(#chartGradient)" />
        
        {/* Line */}
        <polyline 
          points={points} 
          fill="none" 
          stroke="#05201fff" 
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
  <img width="30" height="30" src="https://img.icons8.com/external-vitaliy-gorbachev-lineal-color-vitaly-gorbachev/60/external-coupon-sales-vitaliy-gorbachev-lineal-color-vitaly-gorbachev.png" alt="external-coupon-sales-vitaliy-gorbachev-lineal-color-vitaly-gorbachev"/>
);

const FireIcon = () => (
  <img width="35" height="35" src="https://img.icons8.com/parakeet/48/buy-now-pay-later.png" alt="buy-now-pay-later"/>
);

const ClockIcon = () => (
  <img width="30" height="30" src="https://img.icons8.com/ios-filled/50/expired.png" alt="expired"/>
);

const UsersIcon = () => (
 <img width="30" height="30" src="https://img.icons8.com/ios-filled/50/conference.png" alt="conference"/>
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
    <div className="relative min-h-screen bg-slate-50 text-slate-900 font-sans    overflow-x-hidden">
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
      
      <ParticleBackground />

      {/* Navbar */}
      <Navbar 
        user={user}
        onLogout={handleLogout}
        dashboardLinks={[
          { label: 'Dashboard', path: '/store/dashboard' },
          { label: 'Analytics', path: '/store/analytics' }
        ]}
      />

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
                    <div className="p-3   rounded-2xl text-blue-600">
                      <TicketIcon />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-slate-400">
                    <span className="bg-sky-100 text-black px-1.5 py-0.5 rounded mr-2 font-medium">Lifetime</span>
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
                    <div className="p-3   rounded-2xl text-orange-500">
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
                    <div className="p-3  rounded-2xl text-indigo-600">
                      <UsersIcon />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-slate-400">
                    <span className="bg-sky-100 text-black px-1.5 py-0.5 rounded mr-2 font-medium">Uses</span>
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
                    <div className="p-3  rounded-2xl text-red-500">
                      <ClockIcon />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-slate-400">
                    <span className="bg-red-100 text-black px-1.5 py-0.5 rounded mr-2 font-medium">Past</span>
                    Ended campaigns
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Top Performing Coupons Chart */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <span className="w-2 h-6 bg-sky-400 rounded-full mr-3"></span>
                    Top Performing Coupons
                  </h2>
                  <div className="mt-4">
                     <BarChart data={topCouponsData} />
                  </div>
                </div>

                {/* Usage Trend Chart */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <span className="w-2 h-6 bg-indigo-400 rounded-full mr-3"></span>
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
                    <span className="w-2 h-6 bg-green-600 rounded-full mr-3"></span>
                    Coupon Status Distribution
                  </h2>
                  <div className="mt-4 flex justify-center">
                    <DonutChart data={statusDistributionData} size={200} />
                  </div>
                </div>

                {/* Usage Statistics */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <span className="w-2 h-6 bg-sky-600 rounded-full mr-3"></span>
                    Usage Statistics
                  </h2>
                  <div className="space-y-6 mt-4">
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                      <div>
                        <p className="text-sm text-slate-600">Total Redemptions</p>
                        <p className="text-2xl font-bold text-black">{analytics.overview.totalUsage}</p>
                      </div>
                      <div className="w-12 h-12   rounded-full flex items-center justify-center">
                        <UsersIcon />
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                      <div>
                        <p className="text-sm text-slate-600">Active Campaigns</p>
                        <p className="text-2xl font-bold text-black">{analytics.overview.activeCoupons}</p>
                      </div>
                      <div className="w-12 h-12   rounded-full flex items-center justify-center">
                        <FireIcon />
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl">
                      <div>
                        <p className="text-sm text-slate-600">Average Usage per Coupon</p>
                        <p className="text-2xl font-bold text-black">
                          {analytics.overview.totalCoupons > 0 
                            ? (analytics.overview.totalUsage / analytics.overview.totalCoupons).toFixed(1)
                            : '0'}
                        </p>
                      </div>
                      <div className="w-12 h-12  rounded-full flex items-center justify-center">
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
                              <span className="font-mono font-bold text-black bg-sky-100 px-2 py-1 rounded">
                                {usage.couponCode}
                              </span>
                            </td>
                            <td className="px-8 py-4 text-slate-600 font-medium">{usage.couponTitle}</td>
                            <td className="px-8 py-4 text-slate-500 text-sm">
                              {new Date(usage.usedAt).toLocaleString()}
                            </td>
                            <td className="px-8 py-4 text-right">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-200 text-black">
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