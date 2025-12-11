import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLoading } from '../contexts/LoadingContext';

const Footer = () => {
  const navigate = useNavigate();
  const { showLoading } = useLoading();
  
  // Check if user is logged in
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isLoggedIn = user && user.id;

  const handleNavigation = (path) => navigate(path);
  const handleLogout = () => {
    showLoading();
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <img 
                src="/img/a.png" 
                alt="LAYERS Logo" 
                className="w-8 h-8 object-contain"
              />
              <span className="text-xl font-bold text-white">LAYERS</span>
            </div>
            <p className="max-w-md text-sm text-slate-400 leading-relaxed mb-6">
              The ultimate platform for stores to manage coupons and for users to discover amazing deals. Save smarter with exclusive discounts.
            </p>
            
            {/* Social Links */}
            <div className="flex items-center gap-4">
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center transition-all hover:-translate-y-1 hover:shadow-lg group"
                aria-label="GitHub"
              >
                <img width="94" height="94" src="https://img.icons8.com/3d-fluency/94/github-logo.png" alt="github-logo"/>
              </a>
              
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center transition-all hover:-translate-y-1 hover:shadow-lg group"
                aria-label="LinkedIn"
              >
                <img width="94" height="94" src="https://img.icons8.com/3d-fluency/94/linkedin--v1.png" alt="linkedin--v1"/>
              </a>
              
              <a 
                href="mailto:mayankchaudhary7289@gmail.com" 
                className="w-8 h-8 flex items-center justify-center transition-all hover:-translate-y-1 hover:shadow-lg group"
                aria-label="Email"
              >
                <img width="94" height="94" src="https://img.icons8.com/3d-fluency/94/gmail.png" alt="gmail"/>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <button
                  onClick={() => {
                    if (window.location.pathname === '/') {
                      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      navigate('/#features');
                    }
                  }}
                  className="hover:text-white transition-colors text-left"
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    if (window.location.pathname === '/') {
                      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      navigate('/#contact');
                    }
                  }}
                  className="hover:text-white transition-colors text-left"
                >
                  Contact
                </button>
              </li>
              {!isLoggedIn ? (
                <>
                  <li>
                    <button
                      onClick={() => handleNavigation('/login')}
                      className="hover:text-white transition-colors text-left"
                    >
                      Login
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleNavigation('/register')}
                      className="hover:text-white transition-colors text-left"
                    >
                      Create Account
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <button
                      onClick={() => handleNavigation(user.role === 'store' ? '/store/dashboard' : '/user/dashboard')}
                      className="hover:text-white transition-colors text-left"
                    >
                      Dashboard
                    </button>
                  </li>
                  {user.role === 'store' && (
                    <li>
                      <button
                        onClick={() => handleNavigation('/store/analytics')}
                        className="hover:text-white transition-colors text-left"
                      >
                        Analytics
                      </button>
                    </li>
                  )}
                </>
              )}
            </ul>
          </div>

          {/* Account Actions */}
          <div>
            <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">
              {isLoggedIn ? 'Account' : 'Get Started'}
            </h4>
            {!isLoggedIn ? (
              <ul className="space-y-3 text-sm">
                <li>
                  <button
                    onClick={() => handleNavigation('/register')}
                    className="w-full px-4 py-2.5 bg-white text-slate-900 rounded-lg font-semibold hover:bg-slate-100 transition-all hover:-translate-y-0.5 text-sm"
                  >
                    Sign Up Free
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNavigation('/login')}
                    className="w-full px-4 py-2.5 border border-slate-700 text-white rounded-lg font-semibold hover:bg-slate-800 transition-all hover:-translate-y-0.5 text-sm"
                  >
                    Sign In
                  </button>
                </li>
              </ul>
            ) : (
              <ul className="space-y-3 text-sm">
                <li>
                  <button
                    onClick={() => handleNavigation(user.role === 'store' ? '/store/dashboard' : '/user/dashboard')}
                    className="w-full px-4 py-2.5 bg-white text-slate-900 rounded-lg font-semibold hover:bg-slate-100 transition-all hover:-translate-y-0.5 text-sm"
                  >
                    Go to Dashboard
                  </button>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 border border-red-600 text-red-400 rounded-lg font-semibold hover:bg-red-600 hover:text-white transition-all hover:-translate-y-0.5 text-sm"
                  >
                    Logout
                  </button>
                </li>
              </ul>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
            <p>© {new Date().getFullYear()} LAYERS. All rights reserved.</p>
            <a 
              href="mailto:mayankchaudhary7289@gmail.com" 
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <img width="40" height="40" src="https://img.icons8.com/fluency/48/apple-mail.png" alt="apple-mail"/>
              <span>mayankchaudhary7289@gmail.com</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

