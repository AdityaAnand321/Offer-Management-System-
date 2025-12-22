import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Loader from './Loader';
import { useLoading } from '../contexts/LoadingContext';

const NavigationLoader = () => {
  const [loading, setLoading] = useState(false);
  const { hideLoading } = useLoading();
  const location = useLocation();

  useEffect(() => {
    // Show loader when route changes
    setLoading(true);
    // Also hide any manual loading state
    hideLoading();
    
    // Hide loader after a short delay to allow route transition
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [location.pathname, hideLoading]);

  return <Loader show={loading} />;
};

export default NavigationLoader;







