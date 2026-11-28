import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ShieldCheck, Truck, Check, Sparkles, Building, PhoneCall, ChevronRight } from 'lucide-react';
import api from '../lib/api';
import { formatGBP } from '../lib/utils';
import { AvailabilityBadge } from '../components/common/Badge';
import { OrderRequestModal } from '../components/OrderRequestModal';
import { useSettings } from '../context/SettingsContext';

export function ProductDetailsPage() {
  const { identifier } = useParams();
  const { settings } = useSettings();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', identifier],
    queryFn: async () => {
      const res = await api.get(`/products/${identifier}`);
      return res.data;
    },
  });

  const product = data?.data;
  const related = data?.related || [];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse space-y-8">
        <div className="h-6 bg-slate-200 rounded w-1/4"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="h-96 bg-slate-200 rounded-3xl"></div>
          <div className="space-y-4">
            <div className="h-8 bg-slate-200 rounded w-3/4"></div>
            <div className="h-10 bg-slate-200 rounded w-1/3"></div>
            <div className="h-32 bg-slate-100 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h2 className="font-serif text-2xl font-bold text-slate-800">Design Not Found</h2>
        <p className="text-slate-500 mt-2 text-sm">The requested modular home is no longer available or was moved.</p>
        <Link
          to="/#catalogue"
          className="mt-6 inline-flex items-center px-6 py-3 rounded-xl bg-brand-700 text-white font-semibold text-sm hover:bg-brand-800"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          <span>Back to Catalogue</span>
        </Link>
      </div>
    );
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80'];

  const hasPromo = product.promotionalPrice && product.promotionalPrice < product.price;
  const currentPrice = hasPromo ? product.promotionalPrice : product.price;

  return (
    <div className="bg-slate-50 min-h-screen py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-xs text-slate-500 mb-8">
          <Link to="/" className="hover:text-brand-700">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/#catalogue" className="hover:text-brand-700">Catalogue</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-semibold truncate max-w-xs">{product.name}</span>
        </nav>

        {/* Main Grid: Gallery & Information */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200/80">
          {/* Left Column: Image Gallery (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main Stage Image */}
            <div className="relative h-96 sm:h-[480px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={images[activeImageIndex] || images[0]}
                alt={product.name}
                className="w-full h-full object-cover transition-all duration-300"
              />
              {hasPromo && (
                <div className="absolute top-4 left-4">
                  <span className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-bold tracking-wide shadow-md">
                    Special United States Promotion
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail selector */}
            {images.length > 1 && (
              <div className="flex items-center space-x-3 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                      activeImageIndex === idx ? 'border-brand-700 ring-2 ring-brand-700/20' : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Pricing & Purchase Call to Action (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Category & Status */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-700 uppercase tracking-widest">
                  {product.category?.name || 'Modular Architecture'}
                </span>
                <AvailabilityBadge status={product.availabilityStatus} />
              </div>

              {/* Title */}
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                {product.name}
              </h1>

              {/* Official Price in USD ($) */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                  Official United States Price (GBP £)
                </span>
                <div className="flex items-baseline space-x-3 mt-1">
                  <span className="font-serif text-3xl sm:text-4xl font-extrabold text-slate-950">
                    {formatGBP(currentPrice)}
                  </span>
                  {hasPromo && (
                    <span className="text-base text-slate-400 line-through">
                      {formatGBP(product.price)}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs text-brand-800 font-medium flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                  <span>
                    Available with flexible {settings.defaultDepositPercentage || 65}% deposit reservation option
                  </span>
                </div>
              </div>

              {/* Short summary */}
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.shortDescription}
              </p>

              {/* Stock info if tracked */}
              {product.trackStock && (
                <div className="text-xs text-slate-500">
                  Current production allocation: <strong>{product.stock} units</strong> remaining this quarter.
                </div>
              )}
            </div>

            {/* ORDER NOW PROMINENT BUTTON */}
            <div className="space-y-3 pt-6 border-t border-slate-100">
              <button
                onClick={() => setIsOrderModalOpen(true)}
                className="w-full py-4 px-6 rounded-2xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-base shadow-xl shadow-brand-700/25 hover:shadow-2xl hover:scale-[1.01] transition-all flex items-center justify-center space-x-2 group"
              >
                <span>ORDER NOW</span>
                <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
              </button>

              <p className="text-center text-[11px] text-slate-400">
                Zero automated card charges. Our concierge will review your plot survey and confirm formally.
              </p>

              <div className="pt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  <span>10-Yr Structural Warranty</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Truck className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  <span>United States Turnkey Delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Full Description & Technical Specifications */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Full Architectural Description */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-sm space-y-6">
            <h3 className="font-serif text-2xl font-bold text-slate-900 border-b border-slate-100 pb-4">
              Architectural Specifications & Design Intent
            </h3>
            <div className="text-slate-700 text-sm leading-relaxed space-y-4 whitespace-pre-line font-light">
              {product.description}
            </div>
          </div>

          {/* Technical Specifications Table */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">
              Technical Specifications
            </h3>
            {product.specifications && product.specifications.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {product.specifications.map((spec, i) => (
                  <div key={i} className="py-3 flex justify-between text-xs sm:text-sm">
                    <span className="text-slate-500 font-medium w-1/2">{spec.label}</span>
                    <span className="text-slate-900 font-semibold w-1/2 text-right">{spec.value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Bespoke specifications available upon concierge consultation.</p>
            )}
          </div>
        </div>
      </div>

      {/* Customer Order Request Form Modal */}
      <OrderRequestModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        product={product}
      />
    </div>
  );
}
