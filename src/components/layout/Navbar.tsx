import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Bot, Menu, X, Rocket, Zap, User, LogOut, MessageSquare, LayoutDashboard, Settings, Sun, Moon, MoreHorizontal, Info, CreditCard, Mail, Shield, BadgeCheck } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useAuth } from "@/src/context/AuthContext";
import { useTheme } from "@/src/context/ThemeContext";
import { auth } from "@/src/lib/firebase";
import { signOut } from "firebase/auth";

const ADMIN_EMAIL = "mdkawsarforazi.biz@gmail.com";

const navItems = [
  { name: "Home", path: "/", icon: Bot },
  { name: "Intelligence", path: "/chat", icon: MessageSquare },
  { name: "Pricing", path: "/pricing", icon: CreditCard },
  { name: "About Us", path: "/about", icon: Info },
  { name: "Contact", path: "/contact", icon: Mail },
];

const moreItems = [
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const location = useLocation();
  const { user, userData } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    window.location.href = "/";
  };

  return (
    <nav 
      className={cn(
        "fixed top-0 left-0 w-full z-[100] transition-all duration-300",
        isScrolled 
          ? "h-16 bg-dark-bg/80 light:bg-white/90 backdrop-blur-2xl border-b border-white/5 light:border-black/5 shadow-lg" 
          : "h-16 bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between h-full">
        <Link to="/" className="flex items-center gap-4 group shrink-0">
          <div className="w-12 h-12 overflow-hidden flex items-center justify-center rounded-2xl shadow-xl shadow-brand-blue/20 bg-dark-bg">
            <img 
              src="https://i.postimg.cc/TwvtmgRF/file-00000000a36472089c7f0f49cb955d75.png" 
              alt="Oentrix Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tighter leading-none light:text-slate-900">OENTRIX</span>
            <span className="text-[10px] font-bold tracking-[0.2em] text-brand-blue uppercase">Intelligence</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "text-[10px] font-black uppercase tracking-widest transition-all hover:text-brand-blue flex items-center gap-2",
                location.pathname === item.path ? "text-brand-blue" : "text-white/40 light:text-slate-500 light:hover:text-brand-blue"
              )}
            >
              <item.icon className="w-3.5 h-3.5" /> {item.name}
            </Link>
          ))}
          
          {/* Admin Link */}
          {user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && (
            <Link
              to="/admin"
              className={cn(
                "text-[10px] font-black uppercase tracking-widest transition-all hover:text-brand-blue flex items-center gap-2",
                location.pathname === "/admin" ? "text-brand-blue" : "text-white/40 light:text-slate-500"
              )}
            >
              <Shield className="w-3.5 h-3.5" /> Admin
            </Link>
          )}

          {/* More Menu Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className={cn(
                "p-2 rounded-lg hover:bg-white/5 transition-all text-white/40 light:text-slate-500 hover:text-white",
                isMoreOpen && "bg-white/10 text-white"
              )}
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
            <AnimatePresence>
              {isMoreOpen && user && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsMoreOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-48 glass border border-white/10 rounded-2xl p-2 shadow-2xl z-50 overflow-hidden"
                  >
                    {moreItems.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsMoreOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-brand-blue hover:bg-white/5 transition-all"
                      >
                        <item.icon className="w-4 h-4" />
                        {item.name}
                      </Link>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
          
          <div className="h-4 w-px bg-white/10 light:bg-black/10 mx-1" />
          
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white/5 light:bg-black/5 border border-white/10 light:border-black/10 hover:border-brand-blue/50 transition-all text-white/60 light:text-slate-600 hover:text-brand-blue"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <Link 
                to="/settings"
                className="flex items-center gap-2 p-1 pr-3 rounded-full bg-white/5 light:bg-black/5 border border-white/10 light:border-black/10 hover:border-brand-blue/50 transition-all group"
              >
                <div className="w-7 h-7 rounded-full gradient-bg flex items-center justify-center text-[10px] font-bold text-white overflow-hidden shadow-lg shrink-0">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    user.displayName?.[0] || user.email?.[0]?.toUpperCase()
                  )}
                </div>
                <span className="text-[10px] font-black uppercase tracking-tighter truncate max-w-[80px] light:text-slate-900 group-hover:text-brand-blue flex items-center gap-1">
                  {userData?.displayName || user.displayName || "Profile"}
                  {userData?.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-brand-blue" />}
                </span>
              </Link>
              <button 
                onClick={handleLogout}
                className="p-2 rounded-xl hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link 
                to="/login"
                className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
              >
                Login
              </Link>
              <Link 
                to="/login"
                className="px-5 py-2.5 rounded-full gradient-bg text-[10px] font-black uppercase tracking-widest shadow-xl shadow-brand-blue/20 hover:scale-105 active:scale-95 transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-4 md:hidden">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white/5 light:bg-black/5 text-white/60 light:text-slate-600"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button 
            className="text-white light:text-slate-900 p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-full left-0 w-full glass border-b border-white/10 p-8 flex flex-col gap-6"
          >
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-black uppercase tracking-tighter text-center flex items-center justify-center gap-3 light:text-slate-900"
              >
                <item.icon className="w-5 h-5 text-brand-blue" />
                {item.name}
              </Link>
            ))}

            <div className="h-px bg-white/10 w-full" />

            {user && moreItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-black uppercase tracking-tighter text-center flex items-center justify-center gap-3 light:text-slate-900 group"
              >
                <item.icon className="w-5 h-5 text-brand-blue" />
                {item.name}
              </Link>
            ))}

            {user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && (
              <Link
                to="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-black uppercase tracking-tighter text-center flex items-center justify-center gap-3 light:text-slate-900"
              >
                <Shield className="w-5 h-5 text-brand-blue" /> Admin Panel
              </Link>
            )}
            
            <div className="h-px bg-white/10 w-full" />

            {user ? (
              <button 
                onClick={handleLogout}
                className="w-full py-4 rounded-2xl bg-red-500/10 text-red-500 font-black uppercase tracking-widest"
              >
                Logout
              </button>
            ) : (
              <div className="flex flex-col gap-3">
                <Link 
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-center font-black uppercase tracking-widest"
                >
                  Login
                </Link>
                <Link 
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-4 rounded-2xl gradient-bg text-center font-black uppercase tracking-widest"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
