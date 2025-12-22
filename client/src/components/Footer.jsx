import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-6">
          
          {/* Brand & Socials */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <img
                src="/img/a.png"
                alt="LAYERS Logo"
                className="w-9 h-9 object-contain"
              />
              <span className="text-xl font-bold text-white tracking-tight">
                LAYERS
              </span>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed mb-4 max-w-sm">
              The ultimate platform for stores to manage coupons and for users to
              discover amazing deals. Save smarter with exclusive discounts.
            </p>

            <div className="flex items-center gap-4">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="opacity-80 hover:opacity-100 transition-opacity">
                <img width="28" height="28" src="https://img.icons8.com/3d-fluency/94/github-logo.png" alt="github" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="opacity-80 hover:opacity-100 transition-opacity">
                <img width="28" height="28" src="https://img.icons8.com/3d-fluency/94/linkedin--v1.png" alt="linkedin" />
              </a>
              <a href="mailto:mayankchaudhary7289@gmail.com" className="opacity-80 hover:opacity-100 transition-opacity">
                <img width="28" height="28" src="https://img.icons8.com/3d-fluency/94/gmail.png" alt="gmail" />
              </a>
            </div>
          </div>

          {/* Contact Info */}
          <div className="flex flex-col md:items-end justify-center space-y-4">
            <a href="tel:+919870790554" className="group flex items-center gap-3 hover:text-white transition-colors text-sm">
              <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-slate-700 transition-colors">
                <img width="22" height="22" src="https://img.icons8.com/color/48/phone.png" alt="phone" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  Call Us
                </span>
                <span className="font-medium">+91 98707 90554</span>
              </div>
            </a>

            <a href="mailto:mayankchaudhary7289@gmail.com" className="group flex items-center gap-3 hover:text-white transition-colors text-sm">
              <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-slate-700 transition-colors">
                <img width="22" height="22" src="https://img.icons8.com/fluency/48/apple-mail.png" alt="email" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  Email Support
                </span>
                <span className="font-medium">
                  mayankchaudhary7289@gmail.com
                </span>
              </div>
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-800">
          <p className="text-xs text-slate-500 text-center md:text-left">
            © {new Date().getFullYear()} LAYERS. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;





