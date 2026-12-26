import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Loader2,
  Plus,
  Tag,
  Trash2,
  Power,
  Lock,
} from 'lucide-react';
import {
  createRedeemCodeAsAdmin,
  deleteRedeemCodeAsAdmin,
  fetchAllRedeemCodesForAdmin,
  REDEEM_CODE_CONSTRAINTS,
  RedeemCodeRecord,
  toggleRedeemCodeActiveAsAdmin,
} from '../lib/redeemCodes';
import { OrderRecord } from '../lib/orders';

interface AdminRedeemCodesPanelProps {
  orders: OrderRecord[];
}

export function AdminRedeemCodesPanel({ orders }: AdminRedeemCodesPanelProps) {
  const [codes, setCodes] = useState<RedeemCodeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null);

  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState('100');
  const [newNote, setNewNote] = useState('');

  const loadCodes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchAllRedeemCodesForAdmin();
      setCodes(list);
    } catch {
      setError('Could not load redeem codes right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCodes();
  }, [loadCodes]);

  const usageByCode = useMemo(() => {
    const map: Record<string, number> = {};
    for (const order of orders) {
      if (order.redeemCode) {
        map[order.redeemCode] = (map[order.redeemCode] ?? 0) + 1;
      }
    }
    return map;
  }, [orders]);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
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
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const created = await createRedeemCodeAsAdmin({
        code: newCode,
        discountNpr: Number(newDiscount),
        note: newNote,
      });
      setCodes((prev) => [created, ...prev]);
      setNewCode('');
      setNewDiscount('100');
      setNewNote('');
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      setError(
        raw.startsWith('{')
          ? 'Permission error while creating redeem code. Check your admin sign-in.'
          : raw || 'Could not create redeem code.'
      );
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (record: RedeemCodeRecord) => {
    setBusyCode(record.code);
    setError('');
    try {
      const next = !record.active;
      await toggleRedeemCodeActiveAsAdmin(record.code, next);
      setCodes((prev) =>
        prev.map((item) =>
          item.code === record.code ? { ...item, active: next, updatedAtMs: Date.now() } : item
        )
      );
    } catch {
      setError('Failed to update redeem code status.');
    } finally {
      setBusyCode(null);
    }
  };

  const handleDelete = async (code: string) => {
    setBusyCode(code);
    setError('');
    try {
      await deleteRedeemCodeAsAdmin(code);
      setCodes((prev) => prev.filter((item) => item.code !== code));
      setConfirmDeleteCode(null);
    } catch {
      setError('Failed to delete redeem code.');
    } finally {
      setBusyCode(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Privacy reminder */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#E0A92E]/40 bg-[#E0A92E]/10 px-4 py-3 text-xs sm:text-sm text-[#FDE68A]">
        <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#E0A92E]" />
        <span>
          <strong>Private to you only:</strong> Customers cannot browse or list these codes. Only
          people you personally share the exact code with can redeem the discount at checkout.
        </span>
      </div>

      {/* Create form */}
      <form
        onSubmit={(e) => void handleCreate(e)}
        className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-white font-display text-base font-bold">
          <Tag className="w-4 h-4 text-[#60BB46]" />
          <span>Create Secret Redeem Code</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="rc-code" className="block text-xs font-medium text-[#E2E8F0] mb-1">
              Code Name (A–Z, 0–9)
            </label>
            <input
              id="rc-code"
              type="text"
              maxLength={REDEEM_CODE_CONSTRAINTS.maxLen}
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              placeholder="e.g. XMAS100"
              className="w-full rounded-xl border border-[#334155] bg-[#1E293B] px-3.5 py-2.5 text-sm font-semibold uppercase tracking-wide text-white placeholder:text-[#94A3B8] placeholder:normal-case placeholder:font-normal focus:border-[#60BB46] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="rc-discount" className="block text-xs font-medium text-[#E2E8F0] mb-1">
              Discount (Rs. Off)
            </label>
            <input
              id="rc-discount"
              type="number"
              min={REDEEM_CODE_CONSTRAINTS.minDiscountNpr}
              max={REDEEM_CODE_CONSTRAINTS.maxDiscountNpr}
              step={1}
              value={newDiscount}
              onChange={(e) => setNewDiscount(e.target.value)}
              placeholder="100"
              className="w-full rounded-xl border border-[#334155] bg-[#1E293B] px-3.5 py-2.5 text-sm font-semibold text-white tabular-nums placeholder:text-[#94A3B8] focus:border-[#60BB46] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="rc-note" className="block text-xs font-medium text-[#E2E8F0] mb-1">
              Private Note (optional)
            </label>
            <input
              id="rc-note"
              type="text"
              maxLength={REDEEM_CODE_CONSTRAINTS.noteMax}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="e.g. For close friends"
              className="w-full rounded-xl border border-[#334155] bg-[#1E293B] px-3.5 py-2.5 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#60BB46] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-[#E2E8F0] tabular-nums">
            Preview: Rs. 650 →{' '}
            <strong className="text-[#60BB46]">
              Rs. {Math.max(1, 650 - (Number(newDiscount) || 0))}
            </strong>{' '}
            · Rs. 700 →{' '}
            <strong className="text-[#60BB46]">
              Rs. {Math.max(1, 700 - (Number(newDiscount) || 0))}
            </strong>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#60BB46] hover:bg-[#52A33B] disabled:opacity-60 px-4 py-2.5 text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {creating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating…</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Create Code</span>
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-[#D32F2F]/60 bg-[#D32F2F]/15 px-4 py-3 text-sm text-[#FCA5A5]">
          {error}
        </div>
      )}

      {/* Existing codes list */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 text-[#E2E8F0] gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#60BB46]" />
          <span className="text-sm">Loading redeem codes…</span>
        </div>
      ) : codes.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141821] px-6 py-10 text-center">
          <p className="font-display text-lg font-bold text-white">No redeem codes yet</p>
          <p className="mt-1 text-sm text-[#E2E8F0]">
            Create your first secret code above and share it with anyone you want to give a
            discount to.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {codes.map((item) => {
            const isBusy = busyCode === item.code;
            const usedCount = usageByCode[item.code] ?? 0;

            return (
              <div
                key={item.code}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#141821] p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-extrabold tracking-wide text-[#E0A92E]">
                      {item.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(item.code)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#334155] bg-[#1E293B] hover:bg-[#273549] px-2 py-0.5 text-[11px] font-semibold text-[#E2E8F0] hover:text-white cursor-pointer"
                    >
                      {copiedCode === item.code ? (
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
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        item.active
                          ? 'border-[#60BB46]/60 bg-[#60BB46]/20 text-[#BBF7D0]'
                          : 'border-[#94A3B8]/40 bg-[#334155]/40 text-[#E2E8F0]'
                      }`}
                    >
                      {item.active ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#E2E8F0]">
                    <span className="font-semibold text-white tabular-nums">
                      Rs. {item.discountNpr} off
                    </span>
                    <span className="text-[#94A3B8]">·</span>
                    <span className="tabular-nums">
                      Used {usedCount} {usedCount === 1 ? 'time' : 'times'}
                    </span>
                    {item.note && (
                      <>
                        <span className="text-[#94A3B8]">·</span>
                        <span className="text-[#94A3B8]">{item.note}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleActive(item)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                      item.active
                        ? 'border-[#E0A92E]/60 bg-[#E0A92E]/15 text-[#FDE68A] hover:bg-[#E0A92E]/25'
                        : 'border-[#60BB46]/60 bg-[#60BB46]/20 text-[#BBF7D0] hover:bg-[#60BB46]/30'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{item.active ? 'Pause' : 'Activate'}</span>
                  </button>

                  {confirmDeleteCode === item.code ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(item.code)}
                        className="rounded-lg bg-[#D32F2F] hover:bg-[#B71C1C] px-2.5 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCode(null)}
                        className="rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCode(item.code)}
                      aria-label={`Delete redeem code ${item.code}`}
                      className="rounded-lg border border-[#334155] bg-[#1E293B] hover:border-[#D32F2F] hover:text-[#FCA5A5] p-2 text-[#E2E8F0] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
