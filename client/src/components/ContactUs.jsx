import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import ContactForm from './ContactForm';
import Footer from './Footer';

const ContactUs = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  // Determine dashboard links based on user role
  const getDashboardLinks = () => {
    if (!user) return [];
    
    if (user.role === 'store') {
      return [
        { label: 'Dashboard', path: '/store/dashboard' },
        { label: 'Analytics', path: '/store/analytics' }
      ];
    } else {
      return [
        { label: 'Dashboard', path: '/user/dashboard' },
        { label: 'Wishlist', path: '/user/wishlist' }
      ];
    }
  };

  return (
    <>
    <div className="relative min-h-screen bg-white text-slate-900 font-sans">
      <Navbar 
        user={user}
        onLogout={user ? handleLogout : null}
        dashboardLinks={getDashboardLinks()}
      />

      {/* Contact Us Section */}
      <section className="pt-32 pb-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-slate-50 border rounded-2xl p-10">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                Contact our team
              </h2>
              <p className="text-slate-600 text-sm">
                We're here to help. You'll hear back from us within 24 hours.
              </p>
            </div>

            <ContactForm />
          </div>
        </div>
      </section>

    </div>
      <Footer />
      </>
  );
};

export default ContactUs;







