import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-12 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-brand-700 flex items-center justify-center text-white font-serif font-bold text-xl shadow-md">
                T
              </div>
              <span className="font-serif font-bold text-xl text-white tracking-tight">
                {settings.storeName || 'TinyHome Living'}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              {settings.storeTagline || 'Architect-Designed Sustainable Modular Homes & Luxury Retreats Handcrafted in Great Britain.'}
            </p>
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-brand-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Official Currency: British Pound (£ GBP)</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-white font-serif font-bold text-base mb-4 tracking-wide">
              Architecture & Spaces
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/#catalogue" className="hover:text-white transition-colors">
                  All Modular Dwellings
                </Link>
              </li>
              <li>
                <Link to="/#categories" className="hover:text-white transition-colors">
                  Product Categories
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white transition-colors">
                  Track Order Request
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Our Craftsmanship
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Concierge & Site Survey
                </Link>
              </li>
            </ul>
          </div>

          {/* Ordering Information */}
          <div>
            <h4 className="text-white font-serif font-bold text-base mb-4 tracking-wide">
              How Ordering Works
            </h4>
            <div className="text-xs space-y-2.5 leading-relaxed text-slate-400">
              <p>
                <strong className="text-slate-200">1. Order Request:</strong> Submit your specifications with your preferred initial deposit preference (e.g. 65% deposit or 100% full payment).
              </p>
              <p>
                <strong className="text-slate-200">2. No Online Cards:</strong> No card or gateway payments are processed online.
              </p>
              <p>
                <strong className="text-slate-200">3. Personal Consultation:</strong> Our architectural team contacts you directly to review plot surveys, transport logistics, and confirm formal BACS payment schedules.
              </p>
            </div>
          </div>

          {/* Direct Concierge Contact */}
          <div className="space-y-3">
            <h4 className="text-white font-serif font-bold text-base mb-4 tracking-wide">
              London Concierge Studio
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-brand-500 mt-1 flex-shrink-0" />
                <span className="text-xs text-slate-300">
                  {settings.storeAddress || 'Mayfair Architecture Studio, London, UK'}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-brand-500 flex-shrink-0" />
                <a href={`tel:${settings.phoneNumber}`} className="text-xs text-slate-300 hover:text-white">
                  {settings.phoneNumber || '+44 20 7946 0912'}
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-brand-500 flex-shrink-0" />
                <a href={`mailto:${settings.contactEmail}`} className="text-xs text-slate-300 hover:text-white">
                  {settings.contactEmail || 'contact@tinyhome.co.uk'}
                </a>
              </div>
              {settings.whatsappNumber && (
                <div className="pt-2">
                  <a
                    href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Concierge</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} {settings.storeName || 'TinyHome Living Ltd'}. Registered in England & Wales. All pricing in GBP (£).</p>
          <div className="flex items-center space-x-6 mt-4 sm:mt-0">
            <Link to="/about" className="hover:text-slate-400">Terms of Service</Link>
            <Link to="/about" className="hover:text-slate-400">Privacy Policy</Link>
            <Link to="/admin/login" className="hover:text-slate-400">Staff Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
