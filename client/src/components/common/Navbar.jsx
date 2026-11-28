import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Compass, Layers, Info, Phone, Search, Menu, X, Shield, PackageCheck } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';

export function Navbar() {
  const { settings } = useSettings();
  const { admin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/#catalogue?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      const elem = document.getElementById('catalogue');
      if (elem) elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Catalogue', path: '/#catalogue', icon: Compass },
    { label: 'Categories', path: '/#categories', icon: Layers },
    { label: 'Track Order', path: '/track-order', icon: PackageCheck },
    { label: 'About Us', path: '/about', icon: Info },
    { label: 'Contact', path: '/contact', icon: Phone },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Store Logo & Brand */}
            <Link to="/" className="flex items-center space-x-3 group">
              {settings.storeLogo ? (
                <img
                  src={settings.storeLogo}
                  alt={settings.storeName || 'Store Logo'}
                  className="w-11 h-11 rounded-xl object-cover border border-slate-200 shadow-md shadow-brand-700/15 group-hover:scale-105 transition-transform bg-white"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-900 to-brand-700 flex items-center justify-center text-white shadow-md shadow-brand-700/20 group-hover:scale-105 transition-transform">
                  <span className="font-serif font-bold text-xl tracking-tight">T</span>
                </div>
              )}
              <div className="flex flex-col">
                <span className="font-serif font-bold text-xl sm:text-2xl text-slate-900 tracking-tight leading-none group-hover:text-brand-800 transition-colors">
                  {settings.storeName || 'TinyHome Living'}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-brand-700 font-semibold mt-1">
                  United States Modular Architecture
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.label}
                    to={link.path}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'text-brand-700 bg-brand-50/80 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right actions: Search icon & Admin Login / Dashboard */}
            <div className="hidden sm:flex items-center space-x-3">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2.5 rounded-full text-slate-600 hover:text-brand-800 hover:bg-slate-100 transition-colors focus:outline-none"
                title="Search products"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {admin ? (
                <Link
                  to="/admin"
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-brand-800 transition-all shadow-sm"
                >
                  <Shield className="w-3.5 h-3.5 text-brand-400" />
                  <span>Admin Panel</span>
                </Link>
              ) : (
                <Link
                  to="/admin/login"
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all border border-slate-200/60"
                  title="Administrator Portal"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Staff</span>
                </Link>
              )}

              <Link
                to="/#catalogue"
                className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-md shadow-brand-700/20 hover:shadow-lg transition-all"
              >
                Request Order
              </Link>
            </div>

            {/* Mobile menu trigger */}
            <div className="flex items-center space-x-2 lg:hidden">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none"
                aria-label="Toggle Navigation"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Dropdown Search Bar */}
        {searchOpen && (
          <div className="border-t border-slate-100 bg-slate-50/95 py-3 px-4 transition-all">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search modular homes, garden studios, cabins by name or feature..."
                  className="w-full pl-11 pr-24 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-700 focus:border-transparent"
                  autoFocus
                />
                <button
                  type="submit"
                  className="absolute right-1.5 px-3.5 py-1.5 rounded-lg bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800 transition-colors"
                >
                  Search
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-800"
                >
                  <Icon className="w-5 h-5 text-slate-400" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <div className="pt-4 border-t border-slate-100 flex flex-col space-y-2">
              <Link
                to="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 text-center rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold"
              >
                Track Existing Order Request
              </Link>
              <Link
                to="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 text-center rounded-xl border border-slate-200 text-slate-600 text-sm font-medium"
              >
                Administrator Access
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
