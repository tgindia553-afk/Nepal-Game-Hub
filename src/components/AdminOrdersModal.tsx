import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  X,
  RefreshCw,
  Search,
  MessageCircle,
  Trash2,
  ShieldCheck,
  Loader2,
  Check,
  Copy,
  Lock,
  Tag,
  ClipboardList,
} from 'lucide-react';
import { AdminRedeemCodesPanel } from './AdminRedeemCodesPanel';
import {
  deleteOrderAsAdmin,
  fetchAllOrdersForAdmin,
  fetchMyOrders,
  ORDER_CONSTRAINTS,
  OrderRecord,
  OrderStatus,
  updateOrderAsAdmin,
} from '../lib/orders';
import { OWNER_ADMIN_EMAIL } from '../lib/firebase';
import { buildWhatsAppUrl } from '../types/store';
import { SnowCap } from './FestiveDecor';

interface OrdersDashboardModalProps {
  isOpen: boolean;
  mode: 'admin' | 'customer';
  userUid: string | null;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: OrderStatus; label: string; style: string }[] = [
  {
    value: 'pending',
    label: 'Pending',
    style: 'border-[#E0A92E]/50 bg-[#E0A92E]/15 text-[#FDE68A]',
  },
  {
    value: 'verified',
    label: 'Verified',
    style: 'border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#BAE6FD]',
  },
  {
    value: 'delivered',
    label: 'Delivered',
    style: 'border-[#60BB46]/60 bg-[#60BB46]/20 text-[#BBF7D0]',
  },
];

function getStatusMeta(status: OrderStatus) {
  return STATUS_OPTIONS.find((item) => item.value === status) ?? STATUS_OPTIONS[0];
}

function formatDateTime(ms: number): string {
  return new Date(ms).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatPhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('977')) return digits;
  if (digits.length === 10) return `977${digits}`;
  return digits;
}

export function OrdersDashboardModal({
  isOpen,
  mode,
  userUid,
  onClose,
}: OrdersDashboardModalProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<'orders' | 'codes'>('orders');

  const handleCopyOrderRef = async (orderRef: string) => {
    try {
      await navigator.clipboard.writeText(orderRef);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = orderRef;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopiedOrderId(orderRef);
    window.setTimeout(() => setCopiedOrderId(null), 1800);
  };

  const isAdminMode = mode === 'admin';

  const loadOrders = useCallback(async () => {
    if (!userUid) return;
    setLoading(true);
    setError('');
    try {
      const rows = isAdminMode
        ? await fetchAllOrdersForAdmin()
        : await fetchMyOrders(userUid);
      setOrders(rows);
      const notesMap: Record<string, string> = {};
      for (const row of rows) {
        notesMap[row.id] = row.adminNote ?? '';
      }
      setDraftNotes(notesMap);
    } catch {
      setError(
        isAdminMode
          ? `Only the verified store owner (${OWNER_ADMIN_EMAIL}) can view all customer orders.`
          : 'Could not load your orders right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAdminMode, userUid]);

  useEffect(() => {
    if (!isOpen || !userUid) return;
    void loadOrders();
  }, [isOpen, userUid, loadOrders]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderRef.toLowerCase().includes(q) ||
        order.fullName.toLowerCase().includes(q) ||
        order.email.toLowerCase().includes(q) ||
        order.whatsapp.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'pending').length;
    const delivered = orders.filter((o) => o.status === 'delivered').length;
    const revenue = orders
      .filter((o) => o.status === 'verified' || o.status === 'delivered')
      .reduce((sum, o) => sum + o.priceNpr, 0);
    return { total, pending, delivered, revenue };
  }, [orders]);

  const handleStatusChange = async (order: OrderRecord, nextStatus: OrderStatus) => {
    setSavingId(order.id);
    setError('');
    try {
      await updateOrderAsAdmin(order.id, {
        status: nextStatus,
        adminNote: draftNotes[order.id] ?? order.adminNote ?? '',
      });
      setOrders((prev) =>
        prev.map((row) =>
          row.id === order.id
            ? {
                ...row,
                status: nextStatus,
                adminNote: (draftNotes[order.id] ?? row.adminNote ?? '').trim(),
                updatedAtMs: Date.now(),
              }
            : row
        )
      );
      setSavedNoticeId(order.id);
      window.setTimeout(() => setSavedNoticeId(null), 1600);
    } catch {
      setError('Failed to update order status. Please try again.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNote = async (order: OrderRecord) => {
    const note = (draftNotes[order.id] ?? '').trim().slice(0, ORDER_CONSTRAINTS.adminNoteMax);
    setSavingId(order.id);
    setError('');
    try {
      await updateOrderAsAdmin(order.id, { status: order.status, adminNote: note });
      setOrders((prev) =>
        prev.map((row) =>
          row.id === order.id ? { ...row, adminNote: note, updatedAtMs: Date.now() } : row
        )
      );
      setSavedNoticeId(order.id);
      window.setTimeout(() => setSavedNoticeId(null), 1600);
    } catch {
      setError('Failed to save note. Please try again.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setSavingId(orderId);
    setError('');
    try {
      await deleteOrderAsAdmin(orderId);
      setOrders((prev) => prev.filter((row) => row.id !== orderId));
      setConfirmDeleteId(null);
    } catch {
      setError('Failed to delete order. Please try again.');
    } finally {
      setSavingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-[1080px] max-h-[90vh] overflow-hidden rounded-2xl border border-[#334155] bg-[#0F131B] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <SnowCap variant="wide" className="absolute top-0 left-0 right-0 z-10" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#141821] px-5 sm:px-7 pt-8 pb-5">
          <div>
            <div className="flex items-center gap-2">
              {isAdminMode ? (
                <Lock className="w-4 h-4 text-[#E0A92E] shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#60BB46] shrink-0" />
              )}
              <h2 id="orders-modal-title" className="font-display text-xl sm:text-2xl font-bold text-white">
                {isAdminMode ? 'Owner Orders Dashboard (Private)' : 'My Orders'}
              </h2>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#E2E8F0]">
              {isAdminMode
                ? `Locked exclusively to ${OWNER_ADMIN_EMAIL}. View, verify, and deliver GTA V Offline orders.`
                : 'Track the verification and delivery status of your GTA V Offline orders.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadOrders()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] hover:bg-[#273549] disabled:opacity-60 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close orders dialog"
              className="rounded-lg p-2 text-[#E2E8F0] hover:bg-[#1E293B] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
          {isAdminMode && (
            <div className="flex items-center gap-2 border-b border-white/10 pb-4">
              <button
                type="button"
                onClick={() => setAdminTab('orders')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  adminTab === 'orders'
                    ? 'bg-[#60BB46] text-white'
                    : 'bg-[#141821] border border-white/10 text-[#E2E8F0] hover:bg-[#1E293B]'
                }`}
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span>Orders ({orders.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('codes')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  adminTab === 'codes'
                    ? 'bg-[#E0A92E] text-[#0B0D12]'
                    : 'bg-[#141821] border border-white/10 text-[#E2E8F0] hover:bg-[#1E293B]'
                }`}
              >
                <Tag className="w-4 h-4 shrink-0" />
                <span>Redeem Codes</span>
              </button>
            </div>
          )}

          {isAdminMode && adminTab === 'codes' ? (
            <AdminRedeemCodesPanel orders={orders} />
          ) : (
            <>
          {isAdminMode && (
            <>
              {/* Stats row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl border border-white/10 bg-[#141821] px-4 py-3.5">
                  <div className="text-xs text-[#94A3B8]">Total Orders</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                    {stats.total}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#141821] px-4 py-3.5">
                  <div className="text-xs text-[#94A3B8]">Pending Verification</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#E0A92E] tabular-nums">
                    {stats.pending}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#141821] px-4 py-3.5">
                  <div className="text-xs text-[#94A3B8]">Delivered</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#60BB46] tabular-nums">
                    {stats.delivered}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#141821] px-4 py-3.5">
                  <div className="text-xs text-[#94A3B8]">Verified Revenue</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                    Rs. {stats.revenue.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Search & Filter */}
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search order #, name, phone, or email…"
                    className="w-full rounded-xl border border-[#334155] bg-[#1E293B] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#60BB46] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5 rounded-xl bg-[#141821] border border-white/10 p-1 overflow-x-auto">
                  {(['all', 'pending', 'verified', 'delivered'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize whitespace-nowrap transition-colors cursor-pointer ${
                        statusFilter === status
                          ? 'bg-[#60BB46] text-white'
                          : 'text-[#E2E8F0] hover:bg-[#1E293B]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="rounded-xl border border-[#D32F2F]/60 bg-[#D32F2F]/15 px-4 py-3 text-sm text-[#FCA5A5]">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#E2E8F0] gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#60BB46]" />
              <span className="text-sm">Loading orders…</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#141821] px-6 py-12 text-center">
              <p className="font-display text-lg font-bold text-white">No orders found</p>
              <p className="mt-1.5 text-sm text-[#E2E8F0]">
                {orders.length === 0
                  ? isAdminMode
                    ? 'When customers confirm a GTA V Offline order, their details will appear here automatically.'
                    : 'You have not confirmed any orders yet.'
                  : 'Try clearing your search or changing the status filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => {
                const statusMeta = getStatusMeta(order.status);
                const isBusy = savingId === order.id;
                const customerWaHref = `https://wa.me/${formatPhoneDigits(order.whatsapp)}?text=${encodeURIComponent(
                  `Hello ${order.fullName}! Regarding your Nepal Game Hub order ${order.orderRef} (${order.planName} — Rs. ${order.priceNpr}): `
                )}`;

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold text-white tabular-nums">
                            Order #{order.orderRef}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyOrderRef(order.orderRef)}
                            aria-label={`Copy order number ${order.orderRef}`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#334155] bg-[#1E293B] hover:bg-[#273549] px-2 py-0.5 text-[11px] font-semibold text-[#E2E8F0] hover:text-white transition-colors cursor-pointer"
                          >
                            {copiedOrderId === order.orderRef ? (
                              <>
                                <Check className="w-3 h-3 text-[#60BB46]" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <span className="text-xs text-[#94A3B8]">·</span>
                          <span className="text-sm font-semibold text-[#E0A92E] tabular-nums">
                            {order.planName} (Rs. {order.priceNpr})
                          </span>
                          {order.redeemCode && (
                            <span className="rounded-full border border-[#60BB46]/50 bg-[#12331E] px-2.5 py-0.5 text-[11px] font-semibold text-[#BBF7D0]">
                              Code: {order.redeemCode} (-Rs. {order.discountNpr ?? 0})
                            </span>
                          )}
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${statusMeta.style}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <div className="text-sm text-white font-medium">{order.fullName}</div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#E2E8F0]">
                          <span className="break-all">{order.email}</span>
                          <span className="text-[#94A3B8]">·</span>
                          <span className="tabular-nums">WhatsApp: {order.whatsapp}</span>
                          <span className="text-[#94A3B8]">·</span>
                          <span className="text-[#94A3B8]">{formatDateTime(order.createdAtMs)}</span>
                        </div>
                      </div>

                      {isAdminMode && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <a
                            href={customerWaHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#60BB46] hover:bg-[#52A33B] px-3 py-2 text-xs font-bold text-white whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          <select
                            aria-label={`Status for ${order.orderRef}`}
                            value={order.status}
                            disabled={isBusy}
                            onChange={(e) =>
                              void handleStatusChange(order, e.target.value as OrderStatus)
                            }
                            className="rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-2 text-xs font-semibold text-white focus:border-[#60BB46] focus:outline-none cursor-pointer"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value} className="bg-[#1E293B]">
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          {confirmDeleteId === order.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDeleteOrder(order.id)}
                                className="rounded-lg bg-[#D32F2F] hover:bg-[#B71C1C] px-2.5 py-2 text-xs font-bold text-white cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-2 text-xs font-semibold text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(order.id)}
                              aria-label={`Delete order ${order.orderRef}`}
                              className="rounded-lg border border-[#334155] bg-[#1E293B] hover:border-[#D32F2F] hover:text-[#FCA5A5] p-2 text-[#E2E8F0] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {isAdminMode ? (
                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/5">
                        <input
                          type="text"
                          maxLength={ORDER_CONSTRAINTS.adminNoteMax}
                          value={draftNotes[order.id] ?? ''}
                          onChange={(e) =>
                            setDraftNotes((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
                          placeholder="Private note (e.g. Sent ID #12, eSewa txn verified)"
                          className="flex-1 rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-2 text-xs text-white placeholder:text-[#94A3B8] focus:border-[#60BB46] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSaveNote(order)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] hover:bg-[#273549] disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                        >
                          {savedNoticeId === order.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#60BB46]" />
                              <span>Saved</span>
                            </>
                          ) : isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <span>Save Note</span>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 text-xs text-[#E2E8F0]">
                        <span>
                          {order.status === 'pending'
                            ? 'Waiting for eSewa screenshot verification.'
                            : order.status === 'verified'
                            ? 'Payment verified — preparing your game ID & Password.'
                            : 'Order delivered via WhatsApp!'}
                        </span>
                        <a
                          href={buildWhatsAppUrl(
                            `Hello Nepal Game Hub! Checking status of my order ${order.orderRef} (${order.planName}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#60BB46] hover:underline font-semibold"
                        >
                          Message Support on WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
