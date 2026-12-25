import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut, Shield, ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/authContext';

interface NavbarProps {
  customLogo?: string | null;
}

const Navbar: React.FC<NavbarProps> = ({ customLogo }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { user, role, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Guides', path: '/blog' },
    { name: 'Health Log', path: '/health-tracker' },
    { name: 'Tools', path: '/tools' },
    { name: 'Free Audit', path: '/business/audit' },
    { name: 'Discover', path: '/discover' },
    { name: 'Pricing', path: '/pricing' }
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[100] h-16 transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.06)]'
            : 'bg-white/75 backdrop-blur-md border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 no-underline shrink-0 group">
            {customLogo ? (
              <img
                src={customLogo}
                alt="Conflux AI"
                className="w-8 h-8 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center text-white shadow-sm group-hover:bg-blue-700 transition-colors">
                <Shield size={16} />
              </div>
            )}
            <div className="flex items-baseline gap-1">
              <span className="font-inter font-extrabold text-[15px] tracking-tight text-slate-950">
                Conflux
              </span>
              <span className="font-inter font-bold text-[15px] text-blue-700">AI</span>
            </div>
          </Link>

          {/* Center Nav */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1 bg-slate-100/75 border border-slate-200/70 rounded-full p-1">
            {navItems.map((item) => {
              const active =
                pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-2.5 lg:px-3.5 py-1.5 rounded-full text-[12px] lg:text-[13px] font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white text-slate-950 font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  to={role === 'ADMIN' ? '/admin/businesses' : '/business/dashboard'}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors max-w-[140px] truncate"
                >
                  {user.fullName || user.email.split('@')[0]}
                </Link>
                <button
                  onClick={() => logout()}
                  className="p-2 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-colors"
              >
                Sign in
              </Link>
            )}

            <Link
              to="/list-business"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-[13px] font-semibold text-white bg-slate-950 hover:bg-blue-700 transition-all shadow-sm"
            >
              <span>List Free</span>
              <ArrowUpRight size={14} />
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-slate-950 rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 top-16 z-[95] bg-white/98 backdrop-blur-xl border-b border-slate-200 shadow-2xl p-5 md:hidden flex flex-col gap-3 font-inter"
          >
            <div className="flex flex-col gap-1">
              <Link
                to="/healthcare/nadia"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`text-[15px] font-semibold py-2.5 px-3.5 rounded-xl transition-colors ${
                  pathname === '/healthcare/nadia'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-emerald-50 text-emerald-900 border border-emerald-200/70'
                }`}
              >
                Nadia Healthcare Hub
              </Link>
              {navItems.map((item) => {
                const active =
                  pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`text-[15px] font-medium py-2.5 px-3.5 rounded-xl transition-colors ${
                      active
                        ? 'bg-slate-950 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/list-business"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full py-3 px-4 rounded-xl text-center font-semibold text-sm text-white bg-blue-700 hover:bg-blue-800 transition-colors"
              >
                List Your Business Free
              </Link>
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2.5 px-4 rounded-xl text-center font-medium text-sm text-slate-700 hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <User size={15} />
                  <span>Sign in</span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
