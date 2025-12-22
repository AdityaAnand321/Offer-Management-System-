import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!user || !user.id) {
    return <Navigate to="/login" replace />;
  }

  // Check if user is accessing the correct dashboard
  const path = window.location.pathname;
  if (path.includes('/store') && user.role !== 'store') {
    return <Navigate to="/user/dashboard" replace />;
  }
  if (path.includes('/user') && user.role !== 'user') {
    return <Navigate to="/store/dashboard" replace />;
  }

  return children;
};

export default PrivateRoute;







