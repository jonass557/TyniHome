import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Layers,
  MessageSquareQuote,
  PoundSterling,
  Settings,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Bell,
  ShieldCheck,
} from 'lucide-react';
import { io } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export function AdminLayout() {
  const { admin, loading, logout } = useAuth();
  const { settings } = useSettings();
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !admin) {
      navigate('/admin/login');
    }
  }, [admin, loading, navigate]);

  // Connect to Socket.IO for real-time notifications
  useEffect(() => {
    if (!admin) return;

    const socket = io('/', {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
    });

    socket.emit('join_admin_room');

    socket.on('order:new', (order) => {
      setNewOrderAlert(order);
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      // Automatically clear banner after 10 seconds
      setTimeout(() => setNewOrderAlert(null), 10000);
    });

    return () => {
      socket.disconnect();
    };
  }, [admin]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (!admin) return null;

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    { label: 'Received Orders', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Products', path: '/admin/products', icon: Package },
    { label: 'Categories', path: '/admin/categories', icon: Layers },
    { label: 'Customer Reviews', path: '/admin/testimonials', icon: MessageSquareQuote },
    { label: 'Order % & Finance', path: '/admin/financial-settings', icon: PoundSterling },
    { label: 'Store Branding', path: '/admin/store-settings', icon: Settings },
    { label: 'Audit & Email Logs', path: '/admin/logs', icon: History },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row text-slate-800">
      {/* Mobile Top Header */}
      <header className="lg:hidden bg-slate-950 text-white px-4 py-3 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-brand-700 flex items-center justify-center font-bold text-white font-serif">
            T
          </div>
          <span className="font-serif font-bold text-base text-white">Admin Portal</span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 text-slate-400 hover:text-white"
        >
          {mobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-900 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-slate-900 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-800 to-brand-600 flex items-center justify-center text-white font-serif font-bold text-xl shadow-md">
              T
            </div>
            <div>
              <h2 className="font-serif font-bold text-base text-white leading-none">
                {settings.storeName || 'TinyHome Living'}
              </h2>
              <span className="text-[10px] uppercase tracking-wider text-brand-400 font-semibold mt-1 block">
                Order & Admin System
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/admin'
                  ? location.pathname === '/admin'
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-700 text-white shadow-md shadow-brand-700/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Admin User Info & Footer */}
        <div className="p-4 border-t border-slate-900 space-y-3">
          <div className="px-3 py-2 bg-slate-900/80 rounded-xl flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-white truncate max-w-[120px]">{admin.name}</p>
              <p className="text-[11px] text-brand-400 capitalize">{admin.role}</p>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-center space-x-2 w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-medium transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Public Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Navbar */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-30">
          <div className="flex items-center space-x-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Platform Currency:
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-50 text-brand-800 border border-brand-200">
              United States Pound ($ USD)
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Server Online &bull; Real-time Connected</span>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-rose-600 hover:border-rose-200 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </div>

        {/* Real-time New Order Banner notification */}
        {newOrderAlert && (
          <div className="bg-emerald-600 text-white px-6 py-3 flex items-center justify-between shadow-md animate-in slide-in-from-top duration-300">
            <div className="flex items-center space-x-3 text-sm">
              <Bell className="w-5 h-5 animate-bounce" />
              <span>
                <strong>New Order Request Received!</strong> Ref: <strong>{newOrderAlert.orderReference}</strong> from {newOrderAlert.customer?.fullName}
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                to={`/admin/orders?ref=${newOrderAlert.orderReference}`}
                className="px-3 py-1 bg-white text-emerald-900 rounded-lg text-xs font-bold hover:bg-emerald-50 shadow-sm"
              >
                View Request
              </Link>
              <button
                onClick={() => setNewOrderAlert(null)}
                className="text-white hover:text-emerald-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Page Outlet */}
        <div className="p-6 sm:p-10 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
