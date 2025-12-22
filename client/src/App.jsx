import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Register from './components/Register';
import StoreDashboard from './components/StoreDashboard';
import UserDashboard from './components/UserDashboard';
import Analytics from './components/Analytics';
import ContactUs from './components/ContactUs';
import Wishlist from './components/Wishlist';
import PrivateRoute from './components/PrivateRoute';
import NavigationLoader from './components/NavigationLoader';
import { LoadingProvider } from './contexts/LoadingContext';
import Loader from './components/Loader';
import { useLoading } from './contexts/LoadingContext';
import './App.css';

const AppContent = () => {
  const { loading } = useLoading();
  
  return (
    <>
      <NavigationLoader />
      {loading && <Loader show={true} />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/store/dashboard"
          element={
            <PrivateRoute>
              <StoreDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/dashboard"
          element={
            <PrivateRoute>
              <UserDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/wishlist"
          element={
            <PrivateRoute>
              <Wishlist />
            </PrivateRoute>
          }
        />
        <Route
          path="/store/analytics"
          element={
            <PrivateRoute>
              <Analytics />
            </PrivateRoute>
          }
        />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <Router>
      <LoadingProvider>
        <AppContent />
      </LoadingProvider>
    </Router>
  );
}

export default App;







