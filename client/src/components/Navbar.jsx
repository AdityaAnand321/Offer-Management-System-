import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = ({ showAuthButtons = false, user = null, onLogout = null, dashboardLinks = [] }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigation = (path, state = {}) => navigate(path, { state });

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 border-b ${
      scrolled || !showAuthButtons 
        ? 'bg-white/80 backdrop-blur-md border-slate-200 py-3' 
        : 'bg-transparent border-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <img 
            src="/img/a.png" 
            alt="LAYERS Logo" 
            className="w-8 h-8 object-contain"
          />
          <span className="text-lg font-bold tracking-tight text-slate-900">LAYERS</span>
        </div>

        <div className="hidden md:flex items-center space-x-8">
          {/* Features Link (for landing page) */}
          {showAuthButtons && (
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Features</a>
          )}

          {/* Dashboard Links */}
          {dashboardLinks.map((link, index) => (
            <button
              key={index}
              onClick={() => handleNavigation(link.path)}
              className={`text-sm font-medium transition-colors ${
                location.pathname === link.path
                  ? 'text-slate-900 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {link.label}
            </button>
          ))}
          
          {/* Contact Us Link */}
          {showAuthButtons ? (
            <a href="#contact" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Contact Us</a>
          ) : (
            <button
              onClick={() => handleNavigation('/contact')}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Contact Us
            </button>
          )}

          {/* User Info & Logout (for authenticated users) */}
          {user && (
  <>
    <span className="text-sm text-slate-500">
      Welcome,{" "}
      <span className="font-semibold text-slate-900">
        {user.name}
      </span>
    </span>

    {onLogout && (
      <button
        onClick={onLogout}
        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-all"
      >
        Logout
        <img src="https://img.icons8.com/sf-regular/48/FA5252/exit.png" alt="logout" className="w-5 h-5" />
      </button>
    )}
  </>
)}


          {/* Auth Buttons (for landing page) */}
          {showAuthButtons && (
            <>
              <button
                onClick={() => handleNavigation('/login')}
                className="flex items-center gap-4 bg-white rounded-full shadow-md px-5 py-1 hover:shadow-lg transition-all"
              >
                <span className="flex items-center justify-center w-8 h-8 bg-orange-500 rounded-xl">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
                <span className="text-base font-bold text-black">Login</span>
              </button>
              <button
                onClick={() => handleNavigation('/register')}
                className="px-5 py-2.5 text-sm font-bold text-white bg-slate-900 rounded-full hover:bg-slate-800 transition-all hover:-translate-y-0.5"
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

