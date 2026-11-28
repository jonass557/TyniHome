import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, ShieldCheck, Hammer, Trees } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export function HeroSection() {
  const { settings } = useSettings();

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white pt-12 pb-24 lg:pt-20 lg:pb-32">
      {/* Background architectural imagery with subtle gradient overlay */}
      <div className="absolute inset-0 z-0 opacity-30 mix-blend-luminosity">
        <img
          src="https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=2000&q=85"
          alt="Luxury Modular Architecture"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-8">
          {/* Eyebrow badge */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center space-x-2.5 px-4 py-1.5 rounded-full bg-brand-900/60 border border-brand-700/50 text-brand-300 text-xs font-semibold backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse"></span>
              <span>Handcrafted in the United States &bull; Official Currency: USD ($)</span>
            </div>

            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-bold backdrop-blur-md shadow-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Monthly plan/Finance available</span>
            </div>
          </div>

          {/* Headline */}
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12]">
            Architect-Designed Luxury Modular Living
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-300 leading-relaxed font-light">
            Precision-engineered tiny homes, executive garden pavilions, and off-grid eco-cabins.
            Choose your model and submit an order request with flexible deposit options — fully managed by our United States architectural team.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
            <a
              href="#catalogue"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-semibold text-base shadow-xl shadow-brand-700/30 transition-all hover:translate-y-[-1px] group"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </a>

            <Link
              to="/track-order"
              className="inline-flex items-center justify-center px-7 py-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-semibold text-base backdrop-blur-md transition-all"
            >
              <Compass className="w-5 h-5 mr-2 text-brand-400" />
              <span>Track Your Order Request</span>
            </Link>
          </div>

          {/* Trust Value Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-slate-800/80">
            <div className="flex items-center space-x-3 text-slate-300">
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-brand-400">
                <Hammer className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-semibold text-white">United States Craftsmanship</p>
                <p className="text-slate-400">Manufactured in the United States</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-slate-300">
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-brand-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-semibold text-white">10-Year Warranty</p>
                <p className="text-slate-400">Structural integrity guarantee</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-slate-300">
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-brand-400">
                <Trees className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-semibold text-white">Monthly plan/Finance available</p>
                <p className="text-slate-400">10%, 15%, 65% or 100% in USD ($)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
