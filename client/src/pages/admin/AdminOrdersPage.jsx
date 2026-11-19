import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  Download,
  Eye,
  Phone,
  MessageCircle,
  Mail,
  PoundSterling,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Printer,
  X,
  Send,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { formatGBP } from '../../lib/utils';
import { StatusBadge } from '../../components/common/Badge';

const ALL_STATUSES = [
  'New Request',
  'Request Viewed',
  'Customer Contacted',
  'Awaiting Payment',
  'Deposit Received',
  'Fully Paid',
  'Preparing Order',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function AdminOrdersPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState(searchParams.get('ref') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [preferenceFilter, setPreferenceFilter] = useState('all');
  const [page, setPage] = useState(1);

  // Selected Order for Modal View
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetailsLoading, setOrderDetailsLoading] = useState(false);

  // Modal states
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer (BACS / CHAPS)');
  const [transactionRef, setTransactionRef] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);

  // Internal Note state
  const [noteText, setNoteText] = useState('');
  const [noteSubmitting, setNoteSubmitting] = useState(false);

  // Fetch Orders
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['admin-orders', { search, status: statusFilter, preference: preferenceFilter, page }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
      });
      if (search.trim()) params.append('search', search.trim());
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (preferenceFilter !== 'all') params.append('paymentPreference', preferenceFilter);

      const res = await api.get(`/orders?${params.toString()}`);
      return res.data;
    },
    refetchInterval: 10000, // Real-time poll every 10s
  });

  const orders = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.pages || 1;

  // If URL has ref query param, auto-open details
  useEffect(() => {
    const refParam = searchParams.get('ref');
    if (refParam && orders.length > 0 && !selectedOrder) {
      const match = orders.find((o) => o.orderReference === refParam);
      if (match) {
        openOrderDetails(match._id);
      }
    }
  }, [searchParams, orders]);

  // Open complete order details modal
  const openOrderDetails = async (idOrRef) => {
    try {
      setOrderDetailsLoading(true);
      const res = await api.get(`/orders/${idOrRef}`);
      if (res.data.success) {
        setSelectedOrder(res.data);
      }
    } catch (err) {
      console.error('Error opening order details:', err);
    } finally {
      setOrderDetailsLoading(false);
    }
  };

  // Change Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status, comment }) => {
      const res = await api.patch(`/orders/${orderId}/status`, { status, comment });
      return res.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      if (selectedOrder && selectedOrder.data?._id === res.data._id) {
        setSelectedOrder((prev) => ({
          ...prev,
          data: res.data,
        }));
      }
    },
  });

  // Handle Record Manual Payment
  const handleRecordPaymentSubmit = async (e) => {
    e.preventDefault();
    const amountNum = parseFloat(paymentAmount);
    if (!amountNum || amountNum <= 0) {
      setPaymentError('Please enter a valid amount in GBP greater than £0.00');
      return;
    }

    try {
      setPaymentSubmitting(true);
      setPaymentError('');

      const res = await api.post(`/orders/${selectedOrder.data._id}/payments`, {
        amount: amountNum,
        paymentMethod,
        transactionReference: transactionRef,
        notes: paymentNotes,
      });

      if (res.data.success) {
        setPaymentModalOpen(false);
        setPaymentAmount('');
        setTransactionRef('');
        setPaymentNotes('');
        // Refresh details
        openOrderDetails(selectedOrder.data._id);
        queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
        queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      }
    } catch (err) {
      setPaymentError(err.response?.data?.message || err.message || 'Failed to record payment');
    } finally {
      setPaymentSubmitting(false);
    }
  };

  // Handle Add Internal Note
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    try {
      setNoteSubmitting(true);
      const res = await api.post(`/orders/${selectedOrder.data._id}/notes`, { note: noteText });
      if (res.data.success) {
        setNoteText('');
        openOrderDetails(selectedOrder.data._id);
      }
    } catch (err) {
      console.error('Note add error:', err);
    } finally {
      setNoteSubmitting(false);
    }
  };

  // Handle Retry Email
  const handleRetryEmail = async () => {
    if (!selectedOrder?.data?._id) return;
    try {
      await api.post(`/orders/${selectedOrder.data._id}/retry-email`);
      openOrderDetails(selectedOrder.data._id);
      alert('Notification email dispatch re-attempted successfully');
    } catch (err) {
      alert(`Email dispatch error: ${err.response?.data?.message || err.message}`);
    }
  };

  // Export to Excel / CSV
  const handleExportCSV = () => {
    window.open('/api/orders/export/csv', '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Module Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
            RECEIVED ORDERS
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time customer requests, financial accounting, manual payment logging, and customer communication.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-md transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export to Excel (CSV)</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Search Input */}
        <div className="sm:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by ref (ORD-...), customer, phone, or product..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-700 focus:outline-none"
          />
        </div>

        {/* Status Filter */}
        <div className="sm:col-span-4 flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-500 flex-shrink-0">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 focus:ring-2 focus:ring-brand-700"
          >
            <option value="all">All Statuses ({total})</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Payment Preference Filter */}
        <div className="sm:col-span-3 flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-500 flex-shrink-0">Pref:</span>
          <select
            value={preferenceFilter}
            onChange={(e) => {
              setPreferenceFilter(e.target.value);
              setPage(1);
            }}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 focus:ring-2 focus:ring-brand-700"
          >
            <option value="all">All Preferences</option>
            <option value="partial_deposit">Deposit Preference</option>
            <option value="full_payment">Full Payment Preference</option>
          </select>
        </div>
      </div>

      {/* Received Orders Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400">Loading received orders from MongoDB...</div>
        ) : orders.length === 0 ? (
          <div className="p-16 text-center text-slate-500 space-y-2">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="font-serif text-lg font-bold text-slate-800">No orders matching criteria</p>
            <p className="text-xs text-slate-400">New customer requests will automatically display here in real-time.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Order Ref</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4 text-center">Qty</th>
                  <th className="py-3.5 px-4">Total Amount (£)</th>
                  <th className="py-3.5 px-4">Expected Initial</th>
                  <th className="py-3.5 px-4">Actual Collected</th>
                  <th className="py-3.5 px-4">Outstanding Balance</th>
                  <th className="py-3.5 px-4">Order Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {orders.map((order) => {
                  const isNew = order.status === 'New Request';

                  return (
                    <tr
                      key={order._id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isNew ? 'bg-blue-50/30' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {order.orderReference}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{order.customer?.fullName}</p>
                        <p className="text-[11px] text-slate-400">{order.customer?.phoneNumber}</p>
                      </td>
                      <td className="py-3.5 px-4 max-w-[150px] truncate">
                        <span className="font-medium text-slate-800">{order.product?.name}</span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold">{order.quantity}</td>
                      <td className="py-3.5 px-4 font-serif font-bold text-slate-900">
                        {formatGBP(order.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {formatGBP(order.expectedInitialPayment)}
                        <span className="text-[10px] text-slate-400 block">
                          ({order.depositPercentage}%)
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-700">
                        {formatGBP(order.actualPaidAmount)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {formatGBP(order.actualRemainingBalance)}
                      </td>
                      <td className="py-3.5 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString('en-GB')}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => openOrderDetails(order._id)}
                          className="px-3 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-700 text-brand-800 hover:text-white font-semibold text-[11px] transition-all inline-flex items-center space-x-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Showing {orders.length} of {total} orders
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* COMPLETE ORDER DETAILS & MANAGEMENT MODAL */}
      {/* ======================================================== */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 relative my-8">
            {/* Modal Header */}
            <div className="sticky top-0 z-20 bg-slate-950 text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-brand-700 flex items-center justify-center font-bold text-white text-sm">
                  ORD
                </div>
                <div>
                  <h3 className="font-mono text-xl font-bold text-white leading-none">
                    {selectedOrder.data.orderReference}
                  </h3>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Received: {new Date(selectedOrder.data.createdAt).toLocaleString('en-GB')}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center space-x-1"
                  title="Print Order Receipt"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-8" id="printable-receipt">
              {/* Top Quick Actions Bar (Call, WhatsApp, Email, Record Payment) */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-slate-500">Customer Outreach:</span>
                  <a
                    href={`tel:${selectedOrder.data.customer?.phoneNumber}`}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Customer</span>
                  </a>

                  <a
                    href={`https://wa.me/${(selectedOrder.data.customer?.phoneNumber || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${selectedOrder.data.customer?.fullName}, regarding your order request ${selectedOrder.data.orderReference} for ${selectedOrder.data.product?.name} on TinyHome Living...`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`mailto:${selectedOrder.data.customer?.email}?subject=Regarding your Order Request ${selectedOrder.data.orderReference} - TinyHome Living`}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Email</span>
                  </a>
                </div>

                {/* Record Payment Button */}
                <button
                  onClick={() => setPaymentModalOpen(true)}
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md shadow-emerald-700/20"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Record Payment Received (£)</span>
                </button>
              </div>

              {/* Order Status Transition Controller */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 no-print">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Order Workflow Status
                    </span>
                    <div className="mt-1 flex items-center space-x-2">
                      <StatusBadge status={selectedOrder.data.status} />
                      <span className="text-xs text-slate-500">
                        (Change to advance customer through fulfillment)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <select
                      value={selectedOrder.data.status}
                      onChange={(e) => {
                        const newSt = e.target.value;
                        if (confirm(`Change status of order ${selectedOrder.data.orderReference} to "${newSt}"?`)) {
                          updateStatusMutation.mutate({
                            orderId: selectedOrder.data._id,
                            status: newSt,
                          });
                        }
                      }}
                      className="py-2 px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:ring-2 focus:ring-brand-700"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Customer & Delivery Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
                  <h4 className="font-serif text-base font-bold text-slate-900 pb-2 border-b border-slate-200">
                    Customer Information
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    <p className="text-slate-500">
                      Full Name: <strong className="text-slate-900">{selectedOrder.data.customer?.fullName}</strong>
                    </p>
                    <p className="text-slate-500">
                      Phone Number: <strong className="text-slate-900">{selectedOrder.data.customer?.phoneNumber}</strong>
                    </p>
                    <p className="text-slate-500">
                      Email Address: <strong className="text-slate-900">{selectedOrder.data.customer?.email}</strong>
                    </p>
                    {selectedOrder.data.customer?.additionalComments && (
                      <p className="text-slate-500 pt-2 border-t border-slate-200 italic">
                        "{selectedOrder.data.customer.additionalComments}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
                  <h4 className="font-serif text-base font-bold text-slate-900 pb-2 border-b border-slate-200">
                    Site Delivery Address
                  </h4>
                  <div className="space-y-1.5 text-xs text-slate-700">
                    <p><strong>Address:</strong> {selectedOrder.data.customer?.deliveryAddress}</p>
                    <p><strong>Neighborhood:</strong> {selectedOrder.data.customer?.neighborhood}</p>
                    <p><strong>City:</strong> {selectedOrder.data.customer?.city}</p>
                    <p><strong>Country:</strong> {selectedOrder.data.customer?.country}</p>
                  </div>
                </div>
              </div>

              {/* Financial Snapshot Breakdown in GBP (£) */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
                <h4 className="font-serif text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
                  Financial Snapshot & Ledger (Strictly GBP £)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-200">
                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <span className="text-[11px] text-slate-400 block font-semibold uppercase">Total Order Amount</span>
                    <span className="font-serif text-2xl font-bold text-slate-900">
                      {formatGBP(selectedOrder.data.totalAmount)}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-1">
                      {selectedOrder.data.quantity} x {formatGBP(selectedOrder.data.unitPrice)} + £{selectedOrder.data.deliveryFee} delivery
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/20">
                    <span className="text-[11px] text-emerald-800 block font-semibold uppercase">Actual Paid (Confirmed)</span>
                    <span className="font-serif text-2xl font-bold text-emerald-700">
                      {formatGBP(selectedOrder.data.actualPaidAmount)}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-1">
                      Expected Initial: {formatGBP(selectedOrder.data.expectedInitialPayment)} ({selectedOrder.data.depositPercentage}%)
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <span className="text-[11px] text-amber-800 block font-semibold uppercase">Actual Outstanding Balance</span>
                    <span className="font-serif text-2xl font-bold text-slate-900">
                      {formatGBP(selectedOrder.data.actualRemainingBalance)}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-1">
                      Expected Remainder: {formatGBP(selectedOrder.data.expectedRemainingBalance)}
                    </span>
                  </div>
                </div>

                {/* Email Notification Dispatch Status */}
                <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                  <div>
                    <span>Admin Email Notification: </span>
                    <strong className={selectedOrder.data.emailStatus === 'sent' ? 'text-emerald-700' : 'text-rose-600'}>
                      {selectedOrder.data.emailStatus?.toUpperCase()}
                    </strong>
                    {selectedOrder.data.emailLastError && (
                      <span className="text-rose-500 ml-2">({selectedOrder.data.emailLastError})</span>
                    )}
                  </div>
                  {selectedOrder.data.emailStatus === 'failed' && (
                    <button
                      onClick={handleRetryEmail}
                      className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold hover:bg-rose-100"
                    >
                      Retry Email Dispatch
                    </button>
                  )}
                </div>
              </div>

              {/* Manually Confirmed Payment Records List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h4 className="font-serif text-lg font-bold text-slate-900">
                    Manually Confirmed Payment Receipts
                  </h4>
                  <button
                    onClick={() => setPaymentModalOpen(true)}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 no-print"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Record Another Payment</span>
                  </button>
                </div>

                {selectedOrder.payments && selectedOrder.payments.length > 0 ? (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                    {selectedOrder.payments.map((p) => (
                      <div key={p._id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center text-xs sm:text-sm gap-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                            <strong className="text-slate-900">{p.paymentMethod}</strong>
                            <span className="text-slate-400">&bull;</span>
                            <span className="text-slate-500 font-mono text-xs">{p.transactionReference || 'No Ref'}</span>
                          </div>
                          <p className="text-slate-400 text-xs mt-0.5">
                            Received: {new Date(p.receivedDate).toLocaleString('en-GB')} &bull; Confirmed by {p.recordedBy}
                          </p>
                          {p.notes && <p className="text-slate-600 text-xs italic mt-1">{p.notes}</p>}
                        </div>
                        <div className="text-right">
                          <span className="font-serif text-lg font-bold text-emerald-700">
                            {formatGBP(p.amount)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                    No manual payments confirmed yet. Click "Record Payment Received" once funds arrive in the bank.
                  </div>
                )}
              </div>

              {/* Internal Admin Notes */}
              <div className="space-y-4 no-print">
                <h4 className="font-serif text-lg font-bold text-slate-900 pb-2 border-b border-slate-200">
                  Internal Staff Notes
                </h4>

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add an internal note (e.g. Planning permission confirmed, client requested oak flooring)..."
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-700 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={noteSubmitting || !noteText.trim()}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 disabled:opacity-40"
                  >
                    Add Note
                  </button>
                </form>

                {selectedOrder.data.internalNotes && selectedOrder.data.internalNotes.length > 0 && (
                  <div className="space-y-2">
                    {selectedOrder.data.internalNotes.map((note, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                        <div className="flex justify-between text-slate-400 text-[11px]">
                          <span className="font-semibold text-slate-700">{note.author}</span>
                          <span>{new Date(note.createdAt).toLocaleString('en-GB')}</span>
                        </div>
                        <p className="text-slate-800 font-light">{note.note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Status Audit History */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h4 className="font-serif text-base font-bold text-slate-900">Status History Audit Trail</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedOrder.data.statusHistory?.map((hist, i) => (
                    <div key={i} className="flex items-start justify-between text-xs p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <div>
                        <strong className="text-slate-800">{hist.status}</strong>
                        {hist.comment && <p className="text-slate-500 font-light mt-0.5">{hist.comment}</p>}
                      </div>
                      <div className="text-right text-[11px] text-slate-400">
                        <span>{hist.changedBy}</span>
                        <span className="block">{new Date(hist.timestamp).toLocaleString('en-GB')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MANUAL PAYMENT RECORDING MODAL */}
      {/* ======================================================== */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                Record Payment Received (£ GBP)
              </h3>
              <button
                onClick={() => setPaymentModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Confirm receipt of actual funds for order <strong>{selectedOrder?.data.orderReference}</strong>. Outstanding balance will update automatically in MongoDB.
            </p>

            {paymentError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                {paymentError}
              </div>
            )}

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Amount Received in British Pounds (£) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-500">£</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="e.g. 29380.00"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="Bank Transfer (BACS / CHAPS)">Bank Transfer (BACS / CHAPS)</option>
                  <option value="Direct Wire">Direct Wire</option>
                  <option value="Debit / Credit Card (Manual Terminal)">Debit / Credit Card (Manual Terminal)</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Reference / Transaction ID</label>
                <input
                  type="text"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="e.g. BARCLAYS-BACS-9812"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Payment Notes</label>
                <textarea
                  rows={2}
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="e.g. 65% deposit cleared in account, queued for workshop scheduling."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                ></textarea>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md disabled:opacity-50"
                >
                  {paymentSubmitting ? 'Recording...' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
