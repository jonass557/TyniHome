import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertCircle,
  PoundSterling,
  TrendingUp,
  Package,
  Users,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../../lib/api';
import { formatGBP } from '../../lib/utils';
import { StatusBadge } from '../../components/common/Badge';

export function AdminOverviewPage() {
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: async () => {
      const res = await api.get('/analytics/overview');
      return res.data;
    },
    refetchInterval: 15000, // Automatic real-time polling every 15s
  });

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200"></div>
          ))}
        </div>
      </div>
    );
  }

  const counts = data?.counts || {};
  const financials = data?.financials || {};
  const chartData = data?.chartData || [];
  const recentOrders = data?.recentOrders || [];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
            Executive Overview & Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time database metrics & verified manually confirmed revenue in British Pound Sterling (£ GBP).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Link
            to="/admin/financial-settings"
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <PoundSterling className="w-3.5 h-3.5" />
            <span>Modifier les % (Options 1 & 2)</span>
          </Link>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh Database Stats</span>
          </button>
        </div>
      </div>

      {/* Financial Metrics Cards (Strictly GBP £) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Amount Actually Collected */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
              Actually Collected
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
              <PoundSterling className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-serif text-3xl font-extrabold text-slate-900">
              {formatGBP(financials.totalCollected || 0)}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Manually confirmed receipts in GBP (£)
            </p>
          </div>
        </div>

        {/* Total Outstanding Balances */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md">
              Outstanding Balance
            </span>
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-serif text-3xl font-extrabold text-slate-900">
              {formatGBP(financials.totalOutstanding || 0)}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Remaining receivables across orders
            </p>
          </div>
        </div>

        {/* Total Order Pipeline Value */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-2.5 py-1 rounded-md">
              Total Order Pipeline
            </span>
            <div className="p-2.5 rounded-xl bg-blue-100 text-blue-700">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-serif text-3xl font-extrabold text-slate-900">
              {formatGBP(financials.totalOrderValue || 0)}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Total requested order volume in GBP (£)
            </p>
          </div>
        </div>

        {/* New Order Requests */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-800 bg-rose-50 px-2.5 py-1 rounded-md">
              New Requests
            </span>
            <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-serif text-3xl font-extrabold text-slate-900">
              {counts.newOrders || 0}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Action required: contact customer
            </p>
          </div>
        </div>
      </div>

      {/* Operational Order Statuses Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] text-slate-500 block font-medium">Total Orders</span>
          <span className="text-2xl font-bold text-slate-900 font-serif">{counts.totalOrders || 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] text-amber-700 block font-medium">Awaiting Payment</span>
          <span className="text-2xl font-bold text-slate-900 font-serif">{counts.awaitingPayment || 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] text-emerald-700 block font-medium">Deposit Received</span>
          <span className="text-2xl font-bold text-slate-900 font-serif">{counts.depositReceived || 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] text-green-700 block font-medium">Fully Paid</span>
          <span className="text-2xl font-bold text-slate-900 font-serif">{counts.fullyPaid || 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] text-slate-500 block font-medium">Catalogue Products</span>
          <span className="text-2xl font-bold text-slate-900 font-serif">{counts.publishedProducts || 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] text-slate-500 block font-medium">Total Customers</span>
          <span className="text-2xl font-bold text-slate-900 font-serif">{counts.totalCustomers || 0}</span>
        </div>
      </div>

      {/* Interactive Charts: 30-Day Activity & Revenue Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily Orders Trend */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-slate-900">
                Order Inflow Activity (30 Days)
              </h3>
              <p className="text-xs text-slate-500">Daily number of customer order submissions</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
              Orders
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="orderColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  formatter={(val) => [`${val} orders`, 'Volume']}
                  labelFormatter={(lbl) => `Date: ${lbl}`}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px', border: 'none' }}
                />
                <Area type="monotone" dataKey="orders" stroke="#0f766e" strokeWidth={2.5} fillOpacity={1} fill="url(#orderColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Actually Collected in GBP (£) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-slate-900">
                Manually Confirmed Revenue (£ GBP)
              </h3>
              <p className="text-xs text-slate-500">Actual BACS / payments collected daily</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg">
              £ GBP
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `£${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
                <Tooltip
                  formatter={(val) => [formatGBP(val), 'Collected Revenue']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px', border: 'none' }}
                />
                <Bar dataKey="revenue" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg font-bold text-slate-900">Recent Customer Order Requests</h3>
            <p className="text-xs text-slate-500">Latest submissions arriving directly from the website</p>
          </div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center space-x-1 text-xs font-bold text-brand-700 hover:text-brand-800"
          >
            <span>View All Received Orders</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="py-3 px-6">Order Ref</th>
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-6">Product</th>
                <th className="py-3 px-6">Total Amount</th>
                <th className="py-3 px-6">Collected (£)</th>
                <th className="py-3 px-6">Outstanding (£)</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                    {order.orderReference}
                  </td>
                  <td className="py-3.5 px-6">
                    <p className="font-semibold text-slate-900">{order.customer?.fullName}</p>
                    <p className="text-slate-400 text-[11px]">{order.customer?.phoneNumber}</p>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="font-medium text-slate-800">{order.product?.name}</span>
                    <span className="text-slate-400 text-[11px] block">(Qty: {order.quantity})</span>
                  </td>
                  <td className="py-3.5 px-6 font-bold text-slate-900">
                    {formatGBP(order.totalAmount)}
                  </td>
                  <td className="py-3.5 px-6 font-semibold text-emerald-700">
                    {formatGBP(order.actualPaidAmount)}
                  </td>
                  <td className="py-3.5 px-6 font-semibold text-slate-700">
                    {formatGBP(order.actualRemainingBalance)}
                  </td>
                  <td className="py-3.5 px-6">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <Link
                      to={`/admin/orders?ref=${order.orderReference}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-brand-50 hover:text-brand-800 text-slate-700 font-semibold text-[11px] transition-colors"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
