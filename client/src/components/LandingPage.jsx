import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from './Footer';
import Navbar from './Navbar';
import ContactForm from './ContactForm';
import ElevenLabs from './agent';

// --- Internal Component: Subtle Background (Simplified) ---
// Removed complex connecting lines, kept only subtle floating dots for texture
const SimpleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let w, h;
    let particles = [];
    const particleCount = 20; // Very few particles for cleanliness

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    class Particle {
      constructor() {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vy = -0.2; // Slowly floating up
        this.size = Math.random() * 1.5; // Small dots
      }

      update() {
        this.y += this.vy;
        if (this.y < 0) this.y = h;
      }

      draw() {
        ctx.fillStyle = '#cbd5e1'; // Very light gray (Slate-300)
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
      particles.forEach((p) => {
        p.update();
        p.draw();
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

// --- Landing Page Component ---
const LandingPage = () => {
  const navigate = useNavigate();
  const handleNavigation = (path, state = {}) => navigate(path, { state });

  return (
    <div className="relative min-h-screen bg-white text-slate-900 font-sans overflow-x-hidden">

      {/* Subtle Background */}
      <SimpleBackground />

      {/* Navigation Bar */}
      <Navbar showAuthButtons={true} />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Left: Content */}
            <div className="max-w-xl">
              <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-6">
                Save smarter with <br />
                <span className="font-semibold text-sky-500 tracking-wide">
                  exclusive coupons.
                </span>
              </h1>

              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                The unified marketplace connecting premium stores with savvy shoppers. Manage campaigns or find the best deals in one clean dashboard.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                {/* Primary Button (Dark) */}
                <button
                  onClick={() => handleNavigation('/login', { role: 'user' })}
                  className="px-8 py-4 bg-slate-900 text-white font-bold rounded-xl shadow-lg shadow-slate-900/10 transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  Find Deals
                </button>

                {/* Secondary Button (Outline) */}
                <button
                  onClick={() => handleNavigation('/login', { role: 'store' })}
                  className="px-8 py-4 text-slate-700 font-bold bg-white border-2 border-slate-200 rounded-xl hover:border-slate-900 hover:text-slate-900 transition-all hover:-translate-y-1"
                >
                  Store Login
                </button>
              </div>

              <div className="mt-10 pt-8 border-t border-slate-100 flex items-center gap-6">
                <div>
                  <div className="text-2xl font-bold text-slate-900">10k+</div>
                  <div className="text-sm text-slate-500">Active Users</div>
                </div>
                <div className="h-8 w-px bg-slate-200"></div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">50+</div>
                  <div className="text-sm text-slate-500">Verified Stores</div>
                </div>
              </div>
            </div>

            {/* Right: The "Modern & Professional" Mock Dashboard */}
            <div className="relative">
              {/* Main Dashboard Container */}
              <div className="bg-white rounded-2xl shadow-2xl shadow-slate-200/50 border border-slate-200 overflow-hidden relative z-10">
                {/* Fake Header */}
                <div className="h-12 border-b border-slate-100 bg-slate-50 flex items-center px-4 space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>

                {/* Fake Content Area */}
                <div className="flex">
                  {/* Fake Sidebar */}
                  <div className="w-48 border-r border-slate-100 bg-white p-4 hidden sm:block h-[400px]">
                    <div className="space-y-3">
                      <div className="h-2 w-20 bg-slate-200 rounded"></div>
                      <div className="h-2 w-24 bg-slate-200 rounded"></div>
                      <div className="h-2 w-16 bg-slate-200 rounded"></div>
                    </div>
                  </div>

                  {/* Main Body */}
                  <div className="flex-1 p-6 bg-slate-50/50">
                    <div className="flex justify-between items-center mb-6">
                      <div className="h-4 w-32 bg-slate-800 rounded"></div>
                      <div className="h-8 w-24 bg-green-300 rounded-lg"></div>
                    </div>

                    {/* Chart Placeholder */}
                    <div className="h-40 bg-white border border-slate-100 rounded-xl mb-4 p-4 flex items-end justify-between gap-2">
                      {[40, 70, 45, 90, 60, 80].map((h, i) => (
                        <div key={i} className="w-full bg-slate-100 rounded-t-sm hover:bg-blue-500 transition-colors" style={{ height: `${h}%` }}></div>
                      ))}
                    </div>

                    {/* List Placeholder */}
                    <div className="space-y-3">
                      <div className="h-12 bg-white border border-slate-100 rounded-lg w-full"></div>
                      <div className="h-12 bg-white border border-slate-100 rounded-lg w-full"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* The "Total Savings" Banner - Clean, White, Professional */}
              <div className="absolute -bottom-6 -left-6 bg-white p-5 rounded-xl shadow-xl border border-slate-100 z-20 animate-float">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-green-600">
                    <img width="64" height="64" src="https://img.icons8.com/glyph-neue/64/cheap-2.png" alt="cheap-2"/>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Total Savings</p>
                    <p className="text-3xl font-bold text-slate-900">$4,250.00</p>
                  </div>
                </div>
              </div>

              {/* Decorative element behind */}
              <div className="absolute top-10 right-0 w-[calc(100%-2.5rem)] h-full bg-slate-100 rounded-2xl -z-10"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - UPDATED: Modern Grid & 4th Box */}
      <section id="features" className="py-24 bg-slate-50 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-block px-4 py-2 text-s font-semibold uppercase tracking-[0.3em] 
                text-slate-700 border border-sky-200 rounded-lg mb-4 
                bg-sky-50/40">
  Platform Features
</div>

            <p className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
              Everything you need to manage deals     </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Feature 1 - Coupon Management */}
            <div className="group p-8 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-100 transition-colors duration-300">
                <img
                  src="https://img.icons8.com/3d-fluency/94/lightning-bolt.png"
                  alt="Coupon Management"
                />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">
                Easy Coupon Management
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Create, edit, and manage your discount coupons effortlessly. Set expiration dates, usage limits, and track performance all from one intuitive dashboard. Perfect for stores looking to boost sales with targeted promotions.
              </p>
            </div>


            {/* Feature 2 - Advanced Analytics */}
            <div className="group p-8 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:border-purple-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-purple-100 transition-colors duration-300">
                <img
                  src="https://img.icons8.com/matisse/100/analytics.png"
                  alt="Advanced Analytics"
                />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Advanced Analytics Dashboard</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Get real-time insights into your coupon performance. Track redemption rates, popular deals, usage trends, and customer engagement. Visual charts and detailed reports help you optimize your marketing strategies and maximize ROI.
              </p>
            </div>

            {/* Feature 3 - Best Discount Coupons */}
            <div className="group p-8 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:border-emerald-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-emerald-100 transition-colors duration-300">
                <img
                  src="https://img.icons8.com/external-flaticons-lineal-color-flat-icons/64/external-coupons-black-friday-flaticons-lineal-color-flat-icons.png"
                  alt="Best Discount Coupons"
                />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">
                Best Discount Coupons  
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Discover the best discount coupons from multiple verified stores and websites all in one place. Browse exclusive deals and find the perfect coupon codes for your favorite online stores. 
              </p>
            </div>


            {/* Feature 4 - Dual Role System */}
            <div className="group p-8 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:border-orange-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-orange-100 transition-colors duration-300">
                <img
                  src="https://img.icons8.com/3d-fluency/94/user-shield.png"
                  alt="Dual Role System"
                />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">
                Dual Role System
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                One platform, two experiences. Stores can create and manage promotional campaigns with full control, while users enjoy browsing and redeeming exclusive deals. Secure authentication ensures each role has access to the right features and data.
              </p>
            </div>


          </div>
        </div>
      </section>

      {/* CTA Section - Professional & Minimal */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-900 px-8 py-16 text-center">
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to unlock better deals?
            </h2>
            <p className="text-slate-300 max-w-lg mx-auto mb-10">
              Browse discounts instantly. Upgrade only when you're ready.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => handleNavigation('/register')}
                className="bg-white text-slate-900 px-8 py-3.5 rounded-lg font-semibold hover:bg-slate-100 transition"
              >
                Get Started
              </button>
              <button
                onClick={() => handleNavigation('/login')}
                className="px-8 py-3.5 rounded-lg border border-white/30 text-white hover:bg-white/10 transition"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-slate-50 border rounded-2xl p-10">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                Contact our team
              </h2>
              <p className="text-slate-600 text-sm">
                We’re here to help. You’ll hear back from us within 24 hours.
              </p>
            </div>

            <ContactForm />
             
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default LandingPage;


