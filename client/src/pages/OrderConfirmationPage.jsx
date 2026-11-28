import React from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Copy, ArrowRight, Printer, ShieldCheck, PhoneCall, Info } from 'lucide-react';
import api from '../lib/api';
import { formatGBP } from '../lib/utils';
import { useSettings } from '../context/SettingsContext';

export function OrderConfirmationPage() {
  const { orderReference } = useParams();
  const location = useLocation();
  const { settings } = useSettings();
  const [copied, setCopied] = React.useState(false);

  // Use state passed from modal navigation or fetch via public endpoint
  const stateOrder = location.state?.order;

  const { data, isLoading } = useQuery({
    queryKey: ['order-confirmation', orderReference],
    queryFn: async () => {
      // If we don't have it in state, we can use track endpoint or similar if user provides phone, or return stateOrder
      return stateOrder;
    },
    enabled: Boolean(!stateOrder && orderReference),
  });

  const order = stateOrder || data;

  const handleCopyRef = () => {
    if (orderReference) {
      navigator.clipboard.writeText(orderReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-200/90 space-y-8" id="printable-receipt">
          {/* Success Banner */}
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Official Request Logged</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight uppercase">
              YOUR ORDER REQUEST HAS BEEN SUCCESSFULLY SUBMITTED!
            </h1>
          </div>

          {/* Reference Box */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 text-center space-y-2">
            <span className="text-xs uppercase tracking-widest text-brand-400 font-semibold">
              Unique Order Reference Number
            </span>
            <div className="flex items-center justify-center space-x-3">
              <span className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-white">
                {orderReference}
              </span>
              <button
                onClick={handleCopyRef}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors no-print"
                title="Copy Reference"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            {copied && <p className="text-xs text-brand-400">Copied to clipboard!</p>}
          </div>

          {/* Mandatory Reassurance Notice */}
          <div className="bg-amber-50/90 border border-amber-200/80 rounded-2xl p-5 text-amber-950 text-xs sm:text-sm leading-relaxed space-y-2">
            <div className="flex items-center space-x-2 font-bold text-amber-900">
              <Info className="w-4 h-4 text-amber-700" />
              <span>Direct Concierge Confirmation Message:</span>
            </div>
            <p className="font-medium">
              "Thank you for your order request. Our team will contact you shortly to confirm your order and arrange payment and delivery."
            </p>
            <p className="text-amber-800">
              <em>Please note that no payment has been made through this website. Your submission is an order request only.</em>
            </p>
          </div>

          {/* Financial Breakdown Snapshot in USD ($) */}
          {order && (
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
              <h3 className="font-serif text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
                Order Financial Summary (GBP £)
              </h3>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Ordered Product</span>
                  <strong className="text-slate-900">{order.product?.name} (x{order.quantity})</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Unit Price</span>
                  <span className="font-medium text-slate-900">{formatGBP(order.unitPrice)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Logistics</span>
                  <span className="font-medium text-slate-900">{formatGBP(order.deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-200 text-base">
                  <span>Total Order Amount</span>
                  <span className="font-serif text-lg text-brand-800">{formatGBP(order.totalAmount)}</span>
                </div>

                <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-4 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-xs text-slate-500 block">Payment Preference Selected:</span>
                    <strong className="text-sm text-slate-800">
                      {order.paymentPreference === 'full_payment'
                        ? 'Full Payment (100%)'
                        : `Partial Payment Deposit (${order.depositPercentage}%)`}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Expected Initial Payment:</span>
                    <strong className="text-sm text-emerald-700">
                      {formatGBP(order.expectedInitialPayment)}
                    </strong>
                  </div>
                  <div className="sm:col-span-2 pt-2 border-t border-slate-100 flex justify-between">
                    <span className="text-xs text-slate-500">Expected Remaining Balance:</span>
                    <strong className="text-sm text-slate-700">
                      {formatGBP(order.expectedRemainingBalance)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Links */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 no-print">
            <Link
              to="/track-order"
              className="flex-1 py-3 px-6 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-center text-sm shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <span>Track This Order</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={handlePrint}
              className="py-3 px-6 rounded-xl border border-slate-200 text-slate-700 font-semibold text-center text-sm hover:bg-slate-100 transition-colors flex items-center justify-center space-x-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print Order Receipt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
