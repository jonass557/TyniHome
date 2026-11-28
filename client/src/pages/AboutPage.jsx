import React from 'react';
import { useSettings } from '../context/SettingsContext';
import { ShieldCheck, Trees, Sparkles, Building2, Hammer } from 'lucide-react';

export function AboutPage() {
  const { settings } = useSettings();

  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" />
            <span>United States Architectural Heritage</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">
            About {settings.storeName || 'TinyHome Luxury Living'}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {settings.storeTagline || 'Pioneering architect-led sustainable living throughout the United States.'}
          </p>
        </div>

        {/* Story Section */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-6">
          <h2 className="font-serif text-2xl font-bold text-slate-900 border-b border-slate-100 pb-3">
            Our Architectural Philosophy
          </h2>
          <div className="text-slate-700 leading-relaxed space-y-4 font-light text-sm sm:text-base">
            <p>
              {settings.aboutUs ||
                'TinyHome Luxury Living was founded by United States architects determined to combine passive-house thermal standards with bespoke, transportable elegance. Every structure is prefabricated offsite in Wiltshire to eliminate weather delays and reduce environmental waste.'}
            </p>
            <p>
              Unlike mass modular suppliers, each dwelling is tailored specifically to your site coordinates. We handle contour surveys, crane transport permissions, and foundations, delivering a turnkey sanctuary ready for immediate habitation.
            </p>
          </div>
        </div>

        {/* Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Hammer className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-slate-900">Precision Offsite Fabrication</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Crafted in temperature-controlled United States workshops utilizing aerospace insulation and CNC-cut timber frames.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Trees className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-slate-900">Sustainable Materials</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              FSC-certified European larch, low-VOC finishes, and passive double glazing for lifetime carbon efficiency.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-slate-900">10-Year Structural Guarantee</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Full structural insurance backed by United States manufacturing warranties for complete client peace of mind.
            </p>
          </div>
        </div>

        {/* Terms and Privacy policy summary */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="font-serif text-xl font-bold text-slate-900 pb-2 border-b border-slate-100">
            Terms & Client Privacy
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-slate-600 leading-relaxed">
            <div>
              <h4 className="font-semibold text-slate-800 text-sm mb-2">Order Reservation Policy</h4>
              <p>{settings.termsAndConditions}</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 text-sm mb-2">Data Protection</h4>
              <p>{settings.privacyPolicy}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
