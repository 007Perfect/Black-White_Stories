import React, { useState, Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider, AuthContext } from './context/AuthContext';
import axios from 'axios';

// Ensure credentials are sent by default for JWT cookies
axios.defaults.withCredentials = true;

// CSRF Token Interceptor
let csrfToken = null;
axios.interceptors.request.use(async (config) => {
  if (['post', 'put', 'delete', 'patch'].includes(config.method)) {
    if (!csrfToken) {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/csrf-token`);
        csrfToken = res.data.token;
      } catch (err) {
        console.error('Failed to fetch CSRF token', err);
      }
    }
    if (csrfToken) {
      config.headers['x-csrf-token'] = csrfToken;
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

axios.interceptors.response.use(response => response, async (error) => {
  if (error.response && error.response.status === 403) {
     csrfToken = null; 
  }
  return Promise.reject(error);
});

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SmoothScroll from './components/SmoothScroll';
import Loader from './components/Loader';

// Public Pages (Lazy Loaded)
const Home = React.lazy(() => import('./pages/Home'));
const Gallery = React.lazy(() => import('./pages/Gallery'));
const CollectionDetails = React.lazy(() => import('./pages/CollectionDetails'));
const Contact = React.lazy(() => import('./pages/Contact'));

// Admin Pages (Lazy Loaded)
const Login = React.lazy(() => import('./pages/admin/Login'));
const Dashboard = React.lazy(() => import('./pages/admin/Dashboard'));
const ManageGallery = React.lazy(() => import('./pages/admin/ManageGallery'));
const UploadImage = React.lazy(() => import('./pages/admin/UploadImage'));
const ManageCategories = React.lazy(() => import('./pages/admin/ManageCategories'));

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: 'red', background: '#111' }}>
          <h2>Something went wrong.</h2>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{this.state.error?.toString()}</pre>
        </div>
      );
    }
    return this.props.children; 
  }
}

const ProtectedRoute = ({ children }) => {
  const { admin, loading } = React.useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  return admin ? children : <Navigate to="/admin/login" />;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, filter: 'blur(10px)', y: 20 }}
        animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
        exit={{ opacity: 0, filter: 'blur(10px)', y: -20 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex-grow"
      >
        <React.Suspense fallback={<div className="h-screen w-full flex items-center justify-center bg-primary"><div className="w-16 h-16 border-4 border-gray-800 border-t-accent rounded-full animate-spin"></div></div>}>
          <Routes location={location} key={location.pathname}>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/collections/:slug" element={<CollectionDetails />} />
            <Route path="/contact" element={<Contact />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" />} />
            <Route path="/admin/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/admin/gallery" element={<ProtectedRoute><ManageGallery /></ProtectedRoute>} />
            <Route path="/admin/upload" element={<ProtectedRoute><UploadImage /></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute><ManageCategories /></ProtectedRoute>} />
          </Routes>
        </React.Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

const AppContent = () => {
  const [appLoaded, setAppLoaded] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <ErrorBoundary>
      <Loader onComplete={() => setAppLoaded(true)} />
      {appLoaded && (
        <SmoothScroll>
          <div className="flex flex-col min-h-screen">
            {!isAdminRoute && <Navbar />}
            <AnimatedRoutes />
            {!isAdminRoute && <Footer />}
          </div>
        </SmoothScroll>
      )}
    </ErrorBoundary>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
