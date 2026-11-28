import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PoundSterling, Save, CheckCircle2, AlertCircle, Info, Percent } from 'lucide-react';
import api from '../../lib/api';
import { useSettings } from '../../context/SettingsContext';

const PRESET_OPTION1 = [100, 95, 90, 85, 80];
const PRESET_PERCENTAGES = [30, 40, 50, 65, 70, 80];

export function AdminFinancialSettingsPage() {
  const queryClient = useQueryClient();
  const { refetchSettings } = useSettings();

  const [opt1Pct, setOpt1Pct] = useState(10);
  const [opt2Pct, setOpt2Pct] = useState(15);
  const [fullPct, setFullPct] = useState(100);
  const [customFullPct, setCustomFullPct] = useState('');
  const [depositPct, setDepositPct] = useState(65);
  const [customPct, setCustomPct] = useState('');
  const [allowPartial, setAllowPartial] = useState(true);
  const [requireFull, setRequireFull] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState(250);
  const [adminEmail, setAdminEmail] = useState('');
  const [sendCustomerAck, setSendCustomerAck] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['financial-settings'],
    queryFn: async () => {
      const res = await api.get('/settings');
      return res.data.data;
    },
  });

  useEffect(() => {
    if (data) {
      setOpt1Pct(data.option1Percentage ?? 10);
      setOpt2Pct(data.option2Percentage ?? 15);
      setFullPct(data.fullPaymentPercentage ?? 100);
      setDepositPct(data.defaultDepositPercentage ?? 65);
      setAllowPartial(data.allowPartialPayment ?? true);
      setRequireFull(data.requireFullPaymentOnly ?? false);
      setDeliveryFee(data.standardDeliveryFee ?? 250);
      setAdminEmail(data.adminNotificationEmail || '');
      setSendCustomerAck(data.sendCustomerOrderAcknowledgement ?? true);
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.put('/settings/financial', payload);
      return res.data;
    },
    onSuccess: () => {
      setSuccessMsg('Financial settings successfully saved to MongoDB and applied to all new orders!');
      setErrorMsg('');
      queryClient.invalidateQueries({ queryKey: ['financial-settings'] });
      refetchSettings();
      setTimeout(() => setSuccessMsg(''), 5000);
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update settings');
    },
  });

  const handleSave = (e) => {
    e.preventDefault();
    const p1 = parseFloat(opt1Pct);
    const p2 = parseFloat(opt2Pct);
    const effectiveFullPct = customFullPct !== '' ? parseFloat(customFullPct) : fullPct;
    const effectivePct = customPct !== '' ? parseFloat(customPct) : depositPct;

    for (const [label, val] of [
      ['Option 1', p1],
      ['Option 2', p2],
      ['Option 3', effectivePct],
      ['Option 4', effectiveFullPct],
    ]) {
      if (isNaN(val) || val < 1 || val > 100) {
        setErrorMsg(`Please specify a valid ${label} percentage between 1% and 100%`);
        return;
      }
    }

    updateMutation.mutate({
      option1Percentage: p1,
      option2Percentage: p2,
      defaultDepositPercentage: effectivePct,
      fullPaymentPercentage: effectiveFullPct,
      allowPartialPayment: allowPartial,
      requireFullPaymentOnly: requireFull,
      standardDeliveryFee: parseFloat(deliveryFee) || 0,
      adminNotificationEmail: adminEmail,
      sendCustomerOrderAcknowledgement: sendCustomerAck,
    });
  };

  if (isLoading) {
    return <div className="p-8 text-slate-400">Loading settings from MongoDB...</div>;
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
          Financial & Order Configuration
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Dynamically configure deposit percentages, partial payment rules, and delivery logistics stored in MongoDB.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Currency Rule Alert */}
        <div className="bg-brand-50/70 border border-brand-200/80 rounded-2xl p-5 flex items-start space-x-3 text-brand-900">
          <PoundSterling className="w-5 h-5 text-brand-700 flex-shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-brand-950">Official Platform Currency: US Dollar ($ USD)</p>
            <p className="text-brand-800 mt-0.5">
              All product prices, deposit thresholds, delivery fees, and order balances are strictly calculated and stored in USD ($). Existing orders retain their historical snapshot and will never be modified.
            </p>
          </div>
        </div>

        {/* Option 1 & Option 2 Percentages */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-serif text-lg font-bold text-slate-900">
              Option 1 & Option 2 Deposit Percentages (%)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Configure the entry deposit options shown in the order form (Defaults: Option 1 = 10%, Option 2 = 15%).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Option 1 Percentage (Default: 10%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="100"
                  step="0.5"
                  value={opt1Pct}
                  onChange={(e) => setOpt1Pct(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">%</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Option 2 Percentage (Default: 15%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="100"
                  step="0.5"
                  value={opt2Pct}
                  onChange={(e) => setOpt2Pct(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Option 4: Full Payment Percentage */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-serif text-lg font-bold text-slate-900">
              Option 4: Full Payment Percentage (%)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Configure the percentage applied to Option 4 in the customer order request form (default is 100%).
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">Quick Presets (Option 4):</label>
            <div className="flex flex-wrap gap-2.5">
              {PRESET_OPTION1.map((pct) => (
                <button
                  type="button"
                  key={pct}
                  onClick={() => {
                    setFullPct(pct);
                    setCustomFullPct('');
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    fullPct === pct && customFullPct === ''
                      ? 'bg-brand-700 text-white shadow-md shadow-brand-700/20'
                      : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          <div className="max-w-xs">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Or Enter Custom Option 4 Percentage:
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="100"
                step="0.5"
                value={customFullPct}
                onChange={(e) => setCustomFullPct(e.target.value)}
                placeholder={`Current: ${fullPct}%`}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-brand-700 focus:outline-none"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">%</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            Active Option 4 percentage for new orders:{' '}
            <strong className="text-brand-800 text-sm font-bold">
              {customFullPct !== '' ? `${customFullPct}%` : `${fullPct}%`}
            </strong>
          </div>
        </div>

        {/* Option 3: Partial Deposit Percentage */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-serif text-lg font-bold text-slate-900">
              Option 3: Standard Deposit Percentage (%)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Select one of the standard presets or enter any custom percentage for Option 3. Default is 65%.
            </p>
          </div>

          {/* Presets */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">Quick Presets:</label>
            <div className="flex flex-wrap gap-2.5">
              {PRESET_PERCENTAGES.map((pct) => (
                <button
                  type="button"
                  key={pct}
                  onClick={() => {
                    setDepositPct(pct);
                    setCustomPct('');
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    depositPct === pct && customPct === ''
                      ? 'bg-brand-700 text-white shadow-md shadow-brand-700/20'
                      : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Custom Percentage Input */}
          <div className="max-w-xs">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Or Enter Custom Percentage:
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="100"
                step="0.5"
                value={customPct}
                onChange={(e) => {
                  setCustomPct(e.target.value);
                }}
                placeholder={`Current: ${depositPct}%`}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-brand-700 focus:outline-none"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">%</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            Active configured deposit for new orders:{' '}
            <strong className="text-brand-800 text-sm font-bold">
              {customPct !== '' ? `${customPct}%` : `${depositPct}%`}
            </strong>
          </div>
        </div>

        {/* 2. Partial Payment Rules */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-serif text-lg font-bold text-slate-900">
              Payment Preference Controls
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Allow clients to request deposits or restrict orders to full payment only.
            </p>
          </div>

          <div className="space-y-4">
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allowPartial && !requireFull}
                onChange={(e) => {
                  setAllowPartial(e.target.checked);
                  if (e.target.checked) setRequireFull(false);
                }}
                className="w-4 h-4 text-brand-700 rounded mt-0.5 focus:ring-brand-700"
              />
              <div>
                <span className="font-semibold text-sm text-slate-900 block">
                  Enable Partial Payment (Deposit) Option
                </span>
                <span className="text-xs text-slate-500">
                  When enabled, customers can select between Full Payment (100%) or Partial Deposit ({customPct || depositPct}%).
                </span>
              </div>
            </label>

            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={requireFull}
                onChange={(e) => {
                  setRequireFull(e.target.checked);
                  if (e.target.checked) setAllowPartial(false);
                }}
                className="w-4 h-4 text-brand-700 rounded mt-0.5 focus:ring-brand-700"
              />
              <div>
                <span className="font-semibold text-sm text-slate-900 block">
                  Require Full Payment (100%) Preference Only
                </span>
                <span className="text-xs text-slate-500">
                  Completely hides the deposit option on the public order form, requiring all clients to select 100% full invoice settlement.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* 3. Delivery Fee in USD ($) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-serif text-lg font-bold text-slate-900">
              Site Delivery & Transport Logistics Fee (GBP £)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Standard flat transport logistics charge automatically added to order calculations.
            </p>
          </div>

          <div className="max-w-xs">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Standard UK Delivery Fee ($):
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-500">$</span>
              <input
                type="number"
                min="0"
                step="25"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-brand-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 4. Administrator Email Notification Address */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-serif text-lg font-bold text-slate-900">
              Order Email Notifications
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Recipient mailbox for incoming new order request HTML alerts.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Administrator Notification Email
              </label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@tinyhome.co.uk"
                className="w-full max-w-md px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-700 focus:outline-none"
              />
            </div>

            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={sendCustomerAck}
                onChange={(e) => setSendCustomerAck(e.target.checked)}
                className="w-4 h-4 text-brand-700 rounded focus:ring-brand-700"
              />
              <span className="text-xs font-semibold text-slate-700">
                Send automatic order request acknowledgement email to client
              </span>
            </label>
          </div>
        </div>

        {/* Save Changes Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="px-8 py-3.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm shadow-xl shadow-brand-700/25 transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{updateMutation.isPending ? 'Saving to Database...' : 'Save Financial Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
