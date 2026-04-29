import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useProfile } from './lib/useProfile';
import { Layout } from './components/Layout';
import { Marketplace } from './pages/Marketplace';
import { AuthPage } from './pages/Auth';
import { MessagesPage } from './pages/Messages';
import { BookingsPage } from './pages/Bookings';
import { TrackingPage } from './pages/Tracking';
import { ProfilePage } from './pages/Profile';
import { JobMarketPage } from './pages/JobMarket';
import { HomePage } from './pages/Home';
import { StorePage } from './pages/Store';
import { EstimatorPage } from './pages/Estimator';

export default function App() {
  const { profile, loading } = useProfile();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 antialiased font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest animate-pulse">Initializing BuildLink...</p>
        </div>
      </div>
    );
  }

  const isAuthenticated = !!profile;

  return (
    <Router>
      <Routes>
        <Route path="/auth" element={!isAuthenticated ? <AuthPage /> : <Navigate to="/" />} />
        <Route 
          path="/*" 
          element={
            isAuthenticated ? (
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/marketplace" element={<Marketplace />} />
                  <Route path="/bookings" element={<BookingsPage />} />
                  <Route path="/messages" element={<MessagesPage />} />
                  <Route path="/tracking" element={<TrackingPage />} />
                  <Route path="/jobs" element={<JobMarketPage />} />
                  <Route path="/store" element={<StorePage />} />
                  <Route path="/estimator" element={<EstimatorPage />} />
                  <Route path="/profile/:userId" element={<ProfilePage />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </Layout>
            ) : (
              <Navigate to="/auth" />
            )
          } 
        />
      </Routes>
    </Router>
  );
}
