import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { X, ShieldAlert, CheckCircle2, Info, Loader2, Sparkles, Building, FileCheck } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { formatGBP, calculateFinancials } from '../lib/utils';
import api from '../lib/api';

const orderFormSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  phoneNumber: z.string().min(7, 'Please provide a valid phone number (e.g. +44 7700 900123)'),
  email: z.string().email('Please enter a valid email address'),
  country: z.string().min(2, 'Country is required'),
  city: z.string().min(2, 'City is required'),
  neighborhood: z.string().min(2, 'Neighborhood or district is required'),
  deliveryAddress: z.string().min(5, 'Detailed delivery address is required'),
  additionalComments: z.string().optional(),
  quantity: z.number().min(1, 'Quantity must be at least 1').default(1),
  paymentPreference: z.enum(['option_1', 'option_2', 'option_3', 'option_4']),
});

export function OrderRequestModal({ isOpen, onClose, product }) {
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // Determine pricing
  const effectivePrice =
    product?.promotionalPrice && product.promotionalPrice < product.price
      ? product.promotionalPrice
      : product?.price || 0;

  // Retrieve dynamic settings from MongoDB
  const allowPartial = settings.allowPartialPayment && !settings.requireFullPaymentOnly;
  const opt1Pct = settings.option1Percentage ?? 10;
  const opt2Pct = settings.option2Percentage ?? 15;
  const opt3Pct = settings.defaultDepositPercentage ?? 65;
  const opt4Pct = settings.fullPaymentPercentage ?? 100;
  const standardDeliveryFee = settings.standardDeliveryFee || 0;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      fullName: '',
      phoneNumber: '',
      email: '',
      country: 'United States',
      city: '',
      neighborhood: '',
      deliveryAddress: '',
      additionalComments: '',
      quantity: 1,
      paymentPreference: allowPartial ? 'option_3' : 'option_4',
    },
  });

  const currentQty = watch('quantity') || 1;
  const currentPreference = watch('paymentPreference');

  useEffect(() => {
    if (isOpen) {
      setValue('paymentPreference', allowPartial ? 'option_3' : 'option_4');
    }
  }, [isOpen, allowPartial, setValue]);

  // Real-time calculation using dynamic settings from MongoDB
  const buildCalc = (pref) =>
    calculateFinancials({
      unitPrice: effectivePrice,
      quantity: currentQty,
      deliveryFee: standardDeliveryFee,
      option1Percentage: opt1Pct,
      option2Percentage: opt2Pct,
      depositPercentage: opt3Pct,
      fullPaymentPercentage: opt4Pct,
      paymentPreference: pref,
    });

  const financials = buildCalc(allowPartial ? currentPreference : 'option_4');
  const option1Financials = buildCalc('option_1');
  const option2Financials = buildCalc('option_2');
  const option3Financials = buildCalc('option_3');
  const option4Financials = buildCalc('option_4');

  if (!isOpen || !product) return null;

  const onSubmit = async (values) => {
    try {
      setSubmitting(true);
      setServerError('');

      const payload = {
        productId: product._id,
        quantity: values.quantity,
        customer: {
          fullName: values.fullName,
          phoneNumber: values.phoneNumber,
          email: values.email,
          country: values.country,
          city: values.city,
          neighborhood: values.neighborhood,
          deliveryAddress: values.deliveryAddress,
          additionalComments: values.additionalComments,
        },
        paymentPreference: allowPartial ? values.paymentPreference : 'option_4',
      };

      const res = await api.post('/orders/submit', payload);

      if (res.data.success && res.data.orderReference) {
        onClose();
        // Navigate to dedicated confirmation page with complete breakdown
        navigate(`/order-confirmation/${res.data.orderReference}`, {
          state: { order: res.data.data },
        });
      } else {
        setServerError(res.data.message || 'Could not process order request');
      }
    } catch (err) {
      setServerError(
        err.response?.data?.message || err.message || 'An error occurred submitting your request'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 relative">
        {/* Header */}
        <div className="bg-slate-950 text-white px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between border-b border-slate-800 flex-shrink-0">
          <div>
            <div className="inline-flex items-center space-x-2 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Building className="w-3.5 h-3.5" />
              <span>Bespoke Order Request</span>
            </div>
            <h3 className="font-serif text-lg sm:text-2xl font-bold text-white">
              Reserve {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto flex-1 p-4 sm:p-8 space-y-6 sm:space-y-8">
          {/* CRITICAL DISCLAIMER ALERT: NO ONLINE PAYMENT */}
          <div className="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-4 sm:p-5 flex items-start space-x-3 text-amber-900">
            <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm leading-relaxed">
              <p className="font-bold text-amber-950">Notice: No Online Payment Taken</p>
              <p className="text-amber-800 mt-0.5">
                This form submits an <strong>official order request</strong> only. You are not entering any card or bank credentials on this website. Our architectural concierge will contact you separately to finalize specifications, inspect plot accessibility, and arrange direct payment schedules.
              </p>
            </div>
          </div>

          {serverError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Section A: Customer Details */}
          <div>
            <h4 className="font-serif text-lg font-bold text-slate-900 pb-2 border-b border-slate-100 mb-4 flex items-center space-x-2">
              <span className="w-6 h-6 rounded-full bg-brand-700 text-white text-xs flex items-center justify-center font-sans">
                1
              </span>
              <span>Client & Delivery Address Details</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('fullName')}
                  placeholder="e.g. Lord Alistair Vance"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                {errors.fullName && (
                  <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  {...register('phoneNumber')}
                  placeholder="e.g. +44 7700 900123"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                {errors.phoneNumber && (
                  <p className="text-xs text-rose-600 mt-1">{errors.phoneNumber.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="e.g. alistair@vance-holdings.co.uk"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                {errors.email && (
                  <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Country <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('country')}
                  placeholder="e.g. United States"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                {errors.country && (
                  <p className="text-xs text-rose-600 mt-1">{errors.country.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City / Town <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('city')}
                  placeholder="e.g. Bath, Somerset"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                {errors.city && (
                  <p className="text-xs text-rose-600 mt-1">{errors.city.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Neighborhood / District <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('neighborhood')}
                  placeholder="e.g. Royal Crescent"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                {errors.neighborhood && (
                  <p className="text-xs text-rose-600 mt-1">{errors.neighborhood.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Delivery / Site Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('deliveryAddress')}
                  placeholder="e.g. 18 Royal Crescent, Bath, BA1 2EE"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                {errors.deliveryAddress && (
                  <p className="text-xs text-rose-600 mt-1">{errors.deliveryAddress.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Site Notes or Bespoke Requests (Optional)
                </label>
                <textarea
                  rows={2}
                  {...register('additionalComments')}
                  placeholder="e.g. Driveway width 3.2m, crane access required, planning permission pre-approved."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                ></textarea>
              </div>
            </div>
          </div>

          {/* Section B: Quantity & Order Breakdown */}
          <div>
            <h4 className="font-serif text-lg font-bold text-slate-900 pb-2 border-b border-slate-100 mb-4 flex items-center space-x-2">
              <span className="w-6 h-6 rounded-full bg-brand-700 text-white text-xs flex items-center justify-center font-sans">
                2
              </span>
              <span>Order Configuration & Financial Breakdown (GBP £)</span>
            </h4>

            <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="flex items-center space-x-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-slate-200 flex-shrink-0">
                    <img
                      src={product.images?.[0] || 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=400&q=80'}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-900 text-sm">{product.name}</h5>
                    <p className="text-xs text-slate-500">Unit Price: {formatGBP(effectivePrice)}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <label className="text-xs font-semibold text-slate-700">Quantity:</label>
                  <div className="flex items-center border border-slate-200 bg-white rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setValue('quantity', Math.max(1, currentQty - 1))}
                      className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold"
                    >
                      -
                    </button>
                    <span className="px-4 py-1 text-sm font-semibold">{currentQty}</span>
                    <button
                      type="button"
                      onClick={() => setValue('quantity', currentQty + 1)}
                      className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Financial Breakdown Table */}
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Product Total ({currentQty} x {formatGBP(effectivePrice)})</span>
                  <span className="font-semibold text-slate-800">{formatGBP(financials.productTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Site Delivery & Transport Logistics Fee</span>
                  <span className="font-semibold text-slate-800">{formatGBP(financials.deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Grand Total (USD)</span>
                  <span className="font-serif text-lg text-brand-800">{formatGBP(financials.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section C: Payment Preference */}
          <div>
            <h4 className="font-serif text-lg font-bold text-slate-900 pb-2 border-b border-slate-100 mb-3 flex items-center space-x-2">
              <span className="w-6 h-6 rounded-full bg-brand-700 text-white text-xs flex items-center justify-center font-sans">
                3
              </span>
              <span>Intended Payment Preference</span>
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Select how you intend to settle this invoice with our concierge via structured BACS transfer.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {allowPartial ? (
                <>
                  {/* Option 1: 10% */}
                  <label
                    className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      currentPreference === 'option_1'
                        ? 'border-brand-700 bg-brand-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          value="option_1"
                          {...register('paymentPreference')}
                          className="w-4 h-4 text-brand-700 focus:ring-brand-700"
                        />
                        <span className="font-semibold text-sm text-slate-900">
                          Option 1: {opt1Pct}% Deposit
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 pl-6">
                        Pay {opt1Pct}% upfront to reserve your build slot.
                      </p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-200/60 pl-6 text-xs space-y-1">
                      <p className="text-slate-600">
                        Initial Payment: <strong className="text-emerald-700 font-bold">{formatGBP(option1Financials.expectedInitialPayment)}</strong>
                      </p>
                      <p className="text-slate-500">
                        Remaining Balance: <strong className="text-slate-800">{formatGBP(option1Financials.expectedRemainingBalance)}</strong>
                      </p>
                    </div>
                  </label>

                  {/* Option 2: 15% */}
                  <label
                    className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      currentPreference === 'option_2'
                        ? 'border-brand-700 bg-brand-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          value="option_2"
                          {...register('paymentPreference')}
                          className="w-4 h-4 text-brand-700 focus:ring-brand-700"
                        />
                        <span className="font-semibold text-sm text-slate-900">
                          Option 2: {opt2Pct}% Deposit
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 pl-6">
                        Pay {opt2Pct}% upfront upon production confirmation.
                      </p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-200/60 pl-6 text-xs space-y-1">
                      <p className="text-slate-600">
                        Initial Payment: <strong className="text-emerald-700 font-bold">{formatGBP(option2Financials.expectedInitialPayment)}</strong>
                      </p>
                      <p className="text-slate-500">
                        Remaining Balance: <strong className="text-slate-800">{formatGBP(option2Financials.expectedRemainingBalance)}</strong>
                      </p>
                    </div>
                  </label>

                  {/* Option 3: 65% */}
                  <label
                    className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      currentPreference === 'option_3'
                        ? 'border-brand-700 bg-brand-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          value="option_3"
                          {...register('paymentPreference')}
                          className="w-4 h-4 text-brand-700 focus:ring-brand-700"
                        />
                        <span className="font-semibold text-sm text-slate-900">
                          Option 3: {opt3Pct}% Deposit
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 pl-6">
                        Pay {opt3Pct}% upfront; remaining balance due prior to delivery.
                      </p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-200/60 pl-6 text-xs space-y-1">
                      <p className="text-slate-600">
                        Initial Payment: <strong className="text-emerald-700 font-bold">{formatGBP(option3Financials.expectedInitialPayment)}</strong>
                      </p>
                      <p className="text-slate-500">
                        Remaining Balance: <strong className="text-slate-800">{formatGBP(option3Financials.expectedRemainingBalance)}</strong>
                      </p>
                    </div>
                  </label>
                </>
              ) : (
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-100/60 text-slate-400 text-xs">
                  Partial deposit options currently disabled by store administration.
                </div>
              )}

              {/* Option 4: 100% */}
              <label
                className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                  currentPreference === 'option_4'
                    ? 'border-brand-700 bg-brand-50/50 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="option_4"
                      {...register('paymentPreference')}
                      className="w-4 h-4 text-brand-700 focus:ring-brand-700"
                    />
                    <span className="font-semibold text-sm text-slate-900">
                      Option 4: {opt4Pct}% Full Payment
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 pl-6">
                    Settle {opt4Pct}% of order value for prioritized queue scheduling.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/60 pl-6 text-xs space-y-1">
                  <p className="text-slate-600">
                    Initial Payment: <strong className="text-brand-800 font-bold">{formatGBP(option4Financials.expectedInitialPayment)}</strong>
                  </p>
                  <p className="text-slate-500">
                    Remaining Balance: <strong className="text-slate-800">{formatGBP(option4Financials.expectedRemainingBalance)}</strong>
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm shadow-xl shadow-brand-700/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Recording Order Request...</span>
                </>
              ) : (
                <>
                  <FileCheck className="w-4 h-4" />
                  <span>SUBMIT ORDER REQUEST</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
