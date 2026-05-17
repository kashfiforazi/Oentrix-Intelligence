import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { motion, AnimatePresence } from "motion/react";

const Home = lazy(() => import("./pages/Home"));
const Chat = lazy(() => import("./pages/Chat"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Settings = lazy(() => import("./pages/Settings"));
const About = lazy(() => import("./pages/About"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Contact = lazy(() => import("./pages/Contact"));
const Admin = lazy(() => import("./pages/Admin"));

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center bg-dark-bg light:bg-white text-brand-blue">Loading...</div>;
  
  // If user is not logged in and trying to access chat, redirect to login
  if (!user) {
    return <Navigate to="/login" state={{ from: window.location.pathname }} />;
  }
  
  return <>{children}</>;
}

function AppContent() {
  return (
    <div className="min-h-screen bg-dark-bg light:bg-white text-white light:text-slate-900 selection:bg-brand-blue/30 overflow-x-hidden transition-colors duration-300">
      <Routes>
        <Route path="/chat" element={null} />
        <Route path="*" element={<Navbar />} />
      </Routes>
      <main>
        <Suspense fallback={<div className="h-screen flex items-center justify-center bg-dark-bg text-brand-blue">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<PrivateRoute><Admin /></PrivateRoute>} />
            <Route path="/chat" element={<PrivateRoute><Chat /></PrivateRoute>} />
            <Route path="/login" element={<Auth />} />
            <Route path="/dashboard" element={<Navigate to="/settings" replace />} />
            <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
          </Routes>
        </Suspense>
      </main>
      {/* Only show footer on non-chat pages */}
      <Routes>
        <Route path="/" element={<Footer />} />
        <Route path="/about" element={<Footer />} />
        <Route path="/pricing" element={<Footer />} />
        <Route path="/contact" element={<Footer />} />
        <Route path="/login" element={<Footer />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

