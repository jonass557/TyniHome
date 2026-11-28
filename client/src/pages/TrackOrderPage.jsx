import React, { useState } from 'react';
import { Search, PackageCheck, AlertCircle, Calendar, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import api from '../lib/api';
import { formatGBP } from '../lib/utils';
import { StatusBadge } from '../components/common/Badge';

export function TrackOrderPage() {
  const [orderReference, setOrderReference] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderData, setOrderData] = useState(null);

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!orderReference.trim() || !phoneNumber.trim()) {
      setError('Please provide both your Order Reference and Phone Number');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setOrderData(null);

      const res = await api.post('/orders/track', {
        orderReference: orderReference.trim(),
        phoneNumber: phoneNumber.trim(),
      });

      if (res.data.success) {
        setOrderData(res.data.data);
      } else {
        setError(res.data.message || 'No matching order found');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Could not locate order with those credentials'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Page Header */}
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold uppercase tracking-wider">
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Live Order Tracking</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Track Your Order Request
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Enter your unique order reference and phone number to inspect production scheduling, manually confirmed payments, and outstanding balances.
          </p>
        </div>

        {/* Search Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/90 mb-10">
          <form onSubmit={handleTrackSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Order Reference Code
              </label>
              <input
                type="text"
                value={orderReference}
                onChange={(e) => setOrderReference(e.target.value.toUpperCase())}
                placeholder="e.g. ORD-20261118-9B21"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:ring-2 focus:ring-brand-700 focus:outline-none uppercase"
                required
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="e.g. +44 7700 900123"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
                required
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
                <span>{loading ? 'Searching...' : 'Track Order'}</span>
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Track Results View */}
        {orderData && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200 space-y-8 animate-in fade-in duration-300">
            {/* Top Bar with Reference and Current Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">
                  Order Reference
                </span>
                <span className="font-mono text-2xl font-bold text-slate-900">
                  {orderData.orderReference}
                </span>
                <div className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Submitted on: {new Date(orderData.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-1">
                  Current Status
                </span>
                <StatusBadge status={orderData.status} />
              </div>
            </div>

            {/* Product & Financial Overview in USD ($) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Product Info */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-3">
                <h4 className="font-serif text-base font-bold text-slate-900">Product Information</h4>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-slate-200 flex-shrink-0">
                    <img
                      src={orderData.product?.image || 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=400&q=80'}
                      alt={orderData.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-900 text-sm">{orderData.product?.name}</h5>
                    <p className="text-xs text-slate-500">Quantity: {orderData.quantity}</p>
                    <p className="text-xs text-brand-700 font-medium">Category: {orderData.product?.categoryName}</p>
                  </div>
                </div>
              </div>

              {/* Financial Balances in USD ($) */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-2.5 text-xs sm:text-sm">
                <h4 className="font-serif text-base font-bold text-slate-900 pb-1">
                  Financial Status (GBP £)
                </h4>
                <div className="flex justify-between text-slate-600">
                  <span>Total Order Amount:</span>
                  <strong className="text-slate-900">{formatGBP(orderData.totalAmount)}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Payments Manually Confirmed:</span>
                  <strong className="text-emerald-700 font-bold">{formatGBP(orderData.actualPaidAmount)}</strong>
                </div>
                <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-200 text-base">
                  <span>Actual Outstanding Balance:</span>
                  <span className="font-serif text-brand-800">{formatGBP(orderData.actualRemainingBalance)}</span>
                </div>
              </div>
            </div>

            {/* Manually Confirmed Payment Receipts */}
            <div>
              <h4 className="font-serif text-lg font-bold text-slate-900 pb-2 border-b border-slate-100 mb-4">
                Payments Manually Confirmed by Administration
              </h4>
              {orderData.payments && orderData.payments.length > 0 ? (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  {orderData.payments.map((p, i) => (
                    <div key={i} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center text-xs sm:text-sm gap-2">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-800">{p.paymentMethod}</p>
                          <p className="text-slate-400 text-xs">{new Date(p.receivedDate).toLocaleString('en-US')}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-serif text-base font-bold text-emerald-700">
                          {formatGBP(p.amount)}
                        </span>
                        {p.notes && <p className="text-slate-500 text-xs italic">{p.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                  No payments have been recorded as received yet. Our concierge will contact you to arrange payment.
                </div>
              )}
            </div>

            {/* Order Update History Timeline */}
            <div>
              <h4 className="font-serif text-lg font-bold text-slate-900 pb-2 border-b border-slate-100 mb-4">
                Order Activity Timeline
              </h4>
              <div className="space-y-4 relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {orderData.statusHistory && orderData.statusHistory.length > 0 ? (
                  orderData.statusHistory.map((step, idx) => (
                    <div key={idx} className="relative">
                      <div className="absolute -left-6 top-1.5 w-2.5 h-2.5 rounded-full bg-brand-700 ring-4 ring-white" />
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-slate-800">{step.status}</span>
                          <span className="text-slate-400 text-[11px]">
                            {new Date(step.timestamp).toLocaleString('en-US')}
                          </span>
                        </div>
                        {step.comment && <p className="text-slate-600 font-light">{step.comment}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">Order request initialized.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
