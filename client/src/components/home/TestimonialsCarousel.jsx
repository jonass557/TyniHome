import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Star, ChevronLeft, ChevronRight, Quote, ShieldCheck } from 'lucide-react';
import api from '../../lib/api';

export function TestimonialsCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['public-testimonials'],
    queryFn: async () => {
      const res = await api.get('/testimonials/public');
      return res.data.data || [];
    },
  });

  const testimonials = data || [];

  // Smooth automatic carousel rotation
  useEffect(() => {
    if (testimonials.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  if (isLoading) {
    return (
      <section className="py-20 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-pulse space-y-4 max-w-xl mx-auto">
            <div className="h-6 bg-slate-200 rounded w-1/3 mx-auto"></div>
            <div className="h-10 bg-slate-200 rounded w-2/3 mx-auto"></div>
            <div className="h-40 bg-slate-100 rounded-2xl"></div>
          </div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) {
    return null;
  }

  const safeIndex = activeIndex >= testimonials.length ? 0 : activeIndex;
  const current = testimonials[safeIndex];

  return (
    <section className="py-20 bg-gradient-to-b from-white via-slate-50 to-white border-b border-slate-200/80 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/60 text-brand-800 text-xs font-semibold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            <span>Verified Customer Testimonials</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Client Experiences & Architecture Reviews
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
            Read verified reviews from clients across England and Scotland who commissioned bespoke modular dwellings.
          </p>
        </div>

        {/* Featured Testimonial Hero Card */}
        <div className="max-w-4xl mx-auto relative">
          <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-xl shadow-slate-200/50 border border-slate-100 relative">
            <Quote className="w-16 h-16 text-brand-100 absolute top-6 right-8 -z-0 opacity-80" />

            <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
              {/* Customer Photo */}
              <div className="flex-shrink-0 text-center">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-brand-100 shadow-md mx-auto relative group">
                  <img
                    src={current.customerPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                    alt={current.customerName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>{current.customerRole || 'Verified Client'}</span>
                </div>
              </div>

              {/* Review Content */}
              <div className="flex-1 text-center md:text-left space-y-4">
                {/* Star rating */}
                <div className="flex items-center justify-center md:justify-start space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < current.starRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-200 text-slate-200'
                      }`}
                    />
                  ))}
                  <span className="text-xs text-slate-500 font-medium ml-2">
                    {current.starRating}.0 / 5.0
                  </span>
                </div>

                {/* Review Text */}
                <p className="text-slate-700 font-serif italic text-lg sm:text-xl leading-relaxed">
                  "{current.reviewText}"
                </p>

                {/* Customer Meta */}
                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-base">
                      {current.customerName}
                    </h4>
                    <p className="text-slate-500">{current.customerLocation || 'United Kingdom'}</p>
                  </div>
                  <div className="mt-2 sm:mt-0 text-slate-400">
                    Published: {new Date(current.publicationDate || current.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Controls: Prev / Next Buttons */}
          {testimonials.length > 1 && (
            <div className="flex items-center justify-between mt-8 max-w-xs mx-auto">
              <button
                onClick={handlePrev}
                className="p-3 rounded-full bg-white border border-slate-200 shadow-sm text-slate-700 hover:text-brand-700 hover:border-brand-300 transition-all focus:outline-none"
                aria-label="Previous Testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Dots indicator */}
              <div className="flex space-x-2">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? 'w-8 bg-brand-700'
                        : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={handleNext}
                className="p-3 rounded-full bg-white border border-slate-200 shadow-sm text-slate-700 hover:text-brand-700 hover:border-brand-300 transition-all focus:outline-none"
                aria-label="Next Testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
