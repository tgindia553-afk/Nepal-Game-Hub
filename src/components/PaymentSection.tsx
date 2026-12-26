import { FormEvent, useState } from 'react';
import { Check, Copy, MessageCircle, CheckCircle2, QrCode, Loader2, Lock, Tag, X } from 'lucide-react';
import {
  buildWhatsAppUrl,
  CustomerOrderForm,
  OrderConfirmation,
  SETUP_PLANS,
  SetupPlanId,
  STORE_CONSTANTS,
} from '../types/store';
import { createOrder, ORDER_CONSTRAINTS } from '../lib/orders';
import {
  AppliedRedeemCode,
  REDEEM_CODE_CONSTRAINTS,
  validateRedeemCode,
} from '../lib/redeemCodes';
import { SnowCap } from './FestiveDecor';

interface PaymentSectionProps {
  isAuthenticated: boolean;
  form: CustomerOrderForm;
  onChangeForm: (updates: Partial<CustomerOrderForm>) => void;
  confirmation: OrderConfirmation | null;
  onConfirmOrder: (confirmation: OrderConfirmation) => void;
  onResetConfirmation: () => void;
  onRequireLogin: (reason: string) => void;
}

export function PaymentSection({
  isAuthenticated,
  form,
  onChangeForm,
  confirmation,
  onConfirmOrder,
  onResetConfirmation,
  onRequireLogin,
}: PaymentSectionProps) {
  const [copied, setCopied] = useState(false);
  const [copiedOrderNo, setCopiedOrderNo] = useState(false);
  const [qrError, setQrError] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [codeInput, setCodeInput] = useState('');
  const [applyingCode, setApplyingCode] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [appliedCode, setAppliedCode] = useState<AppliedRedeemCode | null>(null);

  const selectedPlan =
    SETUP_PLANS.find((plan) => plan.id === form.planId) ?? SETUP_PLANS[0];
  const discountNpr = appliedCode ? Math.min(appliedCode.discountNpr, selectedPlan.priceNpr - 1) : 0;
  const finalPriceNpr = selectedPlan.priceNpr - discountNpr;

  const handleApplyCode = async () => {
    if (!isAuthenticated) {
      onRequireLogin('Please sign in with Google to apply a redeem code.');
      return;
    }
    setCodeError('');
    setApplyingCode(true);
    try {
      const valid = await validateRedeemCode(codeInput);
      setAppliedCode(valid);
      setCodeInput(valid.code);
    } catch (err) {
      setAppliedCode(null);
      const raw = err instanceof Error ? err.message : '';
      setCodeError(
        raw.startsWith('{')
          ? 'Could not verify code right now. Please sign in and try again.'
          : raw || 'Invalid redeem code.'
      );
    } finally {
      setApplyingCode(false);
    }
  };

  const handleRemoveCode = () => {
    setAppliedCode(null);
    setCodeInput('');
    setCodeError('');
  };

  const copyToClipboard = async (value: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        return document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleCopyPhone = async () => {
    const ok = await copyToClipboard(STORE_CONSTANTS.esewaPhone);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleCopyOrderNumber = async (orderNumber: string) => {
    const ok = await copyToClipboard(orderNumber);
    if (ok) {
      setCopiedOrderNo(true);
      window.setTimeout(() => setCopiedOrderNo(false), 2200);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      onRequireLogin('Please sign in with Google to save and confirm your GTA V Offline order.');
      return;
    }

    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const whatsapp = form.whatsapp.trim();

    if (!fullName || fullName.length > ORDER_CONSTRAINTS.fullNameMax) {
      setFormError('Please enter your Full Name.');
      return;
    }
    if (!ORDER_CONSTRAINTS.emailPattern.test(email)) {
      setFormError('Please enter a valid Email Address.');
      return;
    }
    if (
      whatsapp.length < ORDER_CONSTRAINTS.whatsappMin ||
      whatsapp.length > ORDER_CONSTRAINTS.whatsappMax ||
      !ORDER_CONSTRAINTS.whatsappPattern.test(whatsapp)
    ) {
      setFormError('Please enter a valid WhatsApp Number.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      const saved = await createOrder({
        fullName,
        email,
        whatsapp,
        planId: form.planId,
        redeemCode: appliedCode?.code,
        discountNpr: appliedCode?.discountNpr,
      });

      onConfirmOrder({
        referenceId: saved.orderRef,
        fullName: saved.fullName,
        email: saved.email,
        whatsapp: saved.whatsapp,
        plan: selectedPlan,
        finalPriceNpr: saved.priceNpr,
        redeemCode: saved.redeemCode,
        discountNpr: saved.discountNpr,
        confirmedAt: new Date(saved.createdAtMs).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      if (raw.startsWith('{')) {
        setFormError(
          'Could not save your order. If you used a redeem code, it may have been paused or changed.'
        );
      } else {
        setFormError(raw || 'Could not save your order. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const waPriceText = confirmation
    ? `Rs. ${confirmation.finalPriceNpr}`
    : `Rs. ${finalPriceNpr}`;

  const waCodeLine = confirmation?.redeemCode
    ? `Redeem Code: ${confirmation.redeemCode} (-Rs. ${confirmation.discountNpr ?? 0})`
    : appliedCode
    ? `Redeem Code: ${appliedCode.code} (-Rs. ${discountNpr})`
    : null;

  const waProofMessage = [
    'Hello Nepal Game Hub! I have paid via eSewa for GTA V Offline (PC Story Mode).',
    confirmation ? `Order Number: ${confirmation.referenceId}` : null,
    `Selected Setup: ${selectedPlan.name} (${waPriceText})`,
    waCodeLine,
    form.fullName.trim() ? `Name: ${form.fullName.trim()}` : 'Name: (Please enter)',
    form.whatsapp.trim() ? `WhatsApp: ${form.whatsapp.trim()}` : null,
    form.email.trim() ? `Email: ${form.email.trim()}` : null,
    'Sending my payment screenshot now for verification.',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsAppProofUrl = buildWhatsAppUrl(waProofMessage);

  return (
    <section
      id="payment"
      className="relative z-10 mx-auto max-w-[1140px] px-4 sm:px-8 py-12 md:py-16"
    >
      <h2
        className="text-center font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-9"
        style={{ textWrap: 'balance' }}
      >
        🎄 PAY VIA eSewa (RAGHUNATH PRASAD SINGH) 🎄
      </h2>

      {/* Frosted snow-capped outer container */}
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#141821]/85 backdrop-blur-md p-5 sm:p-8 pt-9 sm:pt-11 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        <SnowCap variant="wide" className="absolute top-0 left-0 right-0" />

        <div className="grid grid-cols-1 min-[900px]:grid-cols-2 gap-[32px] items-stretch">
          {/* Left column: Dark green eSewa QR box with gold border */}
          <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-[#E0A92E] bg-gradient-to-b from-[#1A4D2B] via-[#133A21] to-[#0E2918] p-6 sm:p-7 text-center shadow-inner">
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-3 left-3 text-lg"
            >
              🎄
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-3 right-3 text-lg"
            >
              🎁
            </span>

            {/* Clean square QR slot */}
            <div className="w-full max-w-[248px] aspect-square rounded-[14px] border-2 border-[#60BB46] bg-[#FFFFFF] p-[14px] shadow-[0_12px_28px_rgba(0,0,0,0.35)] flex items-center justify-center">
              {!qrError ? (
                <img
                  src={STORE_CONSTANTS.qrImageSrc}
                  alt={`eSewa QR code for ${STORE_CONSTANTS.esewaName} (${STORE_CONSTANTS.esewaPhone})`}
                  referrerPolicy="no-referrer"
                  onError={() => setQrError(true)}
                  className="h-full w-full object-contain block"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#0B0D12] p-4">
                  <QrCode className="w-16 h-16 text-[#60BB46]" />
                  <span className="mt-2 text-xs font-bold text-[#0B0D12]">
                    eSewa: {STORE_CONSTANTS.esewaPhone}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-1">
              <p className="font-display text-xl font-bold text-white">
                {STORE_CONSTANTS.esewaName}
              </p>
              <p className="text-sm font-medium text-[#E2E8F0]">
                eSewa ID / Phone:{' '}
                <span className="font-bold text-[#E0A92E] tabular-nums">
                  {STORE_CONSTANTS.esewaPhone}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyPhone}
              className={`mt-4 inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E] ${
                copied
                  ? 'border-[#60BB46] bg-[#60BB46] text-white'
                  : 'border-[#60BB46]/60 bg-[#0B2214] text-white hover:bg-[#164226]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>Copy: {STORE_CONSTANTS.esewaPhone}</span>
                </>
              )}
            </button>

            {confirmation && (
              <div className="mt-4 w-full max-w-[268px] rounded-xl border border-[#E0A92E]/60 bg-[#0B2214]/90 px-3.5 py-2.5">
                <div className="text-[11px] font-medium uppercase tracking-wide text-[#E2E8F0]">
                  Your Order Number
                </div>
                <div className="mt-0.5 font-display text-base font-extrabold text-[#E0A92E] tabular-nums">
                  {confirmation.referenceId}
                </div>
              </div>
            )}

            <p className="mt-4 max-w-[34ch] text-xs sm:text-[13px] leading-relaxed text-[#E2E8F0]">
              Scan QR or send payment to {STORE_CONSTANTS.esewaPhone}. Include your Order Number,
              Name &amp; WhatsApp number in remarks.
            </p>
          </div>

          {/* Right column: Order & Proof Form */}
          <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-[#141821] p-6 sm:p-7">
            {confirmation ? (
              <div className="space-y-5">
                <div className="flex items-start gap-3 rounded-xl border border-[#60BB46]/60 bg-[#12331E]/75 p-4">
                  <CheckCircle2 className="w-6 h-6 text-[#60BB46] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      Order Confirmed!
                    </h3>
                    <p className="mt-1 text-sm text-[#E2E8F0]">
                      Your order has been securely recorded. Send your eSewa screenshot of{' '}
                      <strong className="text-white">Rs. {confirmation.finalPriceNpr}</strong> on
                      WhatsApp to receive your ID &amp; Password (5–30 minutes).
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#E0A92E]/70 bg-[#0B0D12]/80 px-4 py-3.5">
                  <div>
                    <div className="text-xs font-medium text-[#94A3B8]">Order Number</div>
                    <div className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold tracking-wide text-[#E0A92E] tabular-nums">
                      {confirmation.referenceId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyOrderNumber(confirmation.referenceId)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      copiedOrderNo
                        ? 'border-[#60BB46] bg-[#60BB46] text-white'
                        : 'border-[#334155] bg-[#1E293B] text-white hover:bg-[#273549]'
                    }`}
                  >
                    {copiedOrderNo ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" />
                        <span>Copy Order #</span>
                      </>
                    )}
                  </button>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm rounded-xl border border-[#334155] bg-[#1E293B]/60 p-4">
                  <div>
                    <dt className="text-[#94A3B8] text-xs">Customer Name</dt>
                    <dd className="text-white font-semibold mt-0.5">{confirmation.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-[#94A3B8] text-xs">WhatsApp Number</dt>
                    <dd className="text-white font-semibold mt-0.5 tabular-nums">
                      {confirmation.whatsapp}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#94A3B8] text-xs">Email Address</dt>
                    <dd className="text-white font-semibold mt-0.5 break-all">
                      {confirmation.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#94A3B8] text-xs">Selected Setup</dt>
                    <dd className="text-[#E0A92E] font-bold mt-0.5 tabular-nums">
                      {confirmation.plan.name} — Rs. {confirmation.finalPriceNpr}
                    </dd>
                    {confirmation.redeemCode && (
                      <dd className="text-xs font-semibold text-[#60BB46] mt-0.5">
                        Code {confirmation.redeemCode} applied (-Rs. {confirmation.discountNpr ?? 0})
                      </dd>
                    )}
                  </div>
                </dl>

                <div className="space-y-3 pt-1">
                  <a
                    href={whatsAppProofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#60BB46] hover:bg-[#52A33B] px-5 py-3.5 text-sm sm:text-base font-bold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E]"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" />
                    <span>I Have Paid — Send Proof on WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={onResetConfirmation}
                    className="w-full rounded-xl border border-[#334155] bg-[#1E293B] hover:bg-[#273549] px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    Place Another Order
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
                {!isAuthenticated && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E0A92E]/40 bg-[#E0A92E]/10 px-4 py-3 text-xs sm:text-sm text-[#FDE68A]">
                    <span className="flex items-center gap-2">
                      <Lock className="w-4 h-4 shrink-0 text-[#E0A92E]" />
                      <span>Sign in with Google to save your order securely.</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onRequireLogin(
                          'Sign in with Google so your order is securely saved for verification.'
                        )
                      }
                      className="shrink-0 rounded-lg bg-[#E0A92E] hover:bg-[#C99622] px-3 py-1.5 text-xs font-extrabold text-[#0B0D12] cursor-pointer whitespace-nowrap"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="order-full-name"
                      className="block text-sm font-medium text-white mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="order-full-name"
                      name="fullName"
                      type="text"
                      maxLength={ORDER_CONSTRAINTS.fullNameMax}
                      value={form.fullName}
                      onChange={(e) => onChangeForm({ fullName: e.target.value })}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-3 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#60BB46] focus:outline-none focus:ring-1 focus:ring-[#60BB46]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-email"
                      className="block text-sm font-medium text-white mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="order-email"
                      name="email"
                      type="email"
                      maxLength={ORDER_CONSTRAINTS.emailMax}
                      value={form.email}
                      onChange={(e) => onChangeForm({ email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-3 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#60BB46] focus:outline-none focus:ring-1 focus:ring-[#60BB46]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-whatsapp"
                    className="block text-sm font-medium text-white mb-1.5"
                  >
                    WhatsApp Number
                  </label>
                  <input
                    id="order-whatsapp"
                    name="whatsapp"
                    type="tel"
                    maxLength={ORDER_CONSTRAINTS.whatsappMax}
                    value={form.whatsapp}
                    onChange={(e) => onChangeForm({ whatsapp: e.target.value })}
                    placeholder="98XXXXXXXX"
                    className="w-full rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-3 text-sm text-white placeholder:text-[#94A3B8] tabular-nums focus:border-[#60BB46] focus:outline-none focus:ring-1 focus:ring-[#60BB46]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-setup"
                    className="block text-sm font-medium text-white mb-1.5"
                  >
                    Selected Setup
                  </label>
                  <select
                    id="order-setup"
                    name="selectedSetup"
                    value={form.planId}
                    onChange={(e) => onChangeForm({ planId: e.target.value as SetupPlanId })}
                    className="w-full rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-3 text-sm font-semibold text-white focus:border-[#60BB46] focus:outline-none focus:ring-1 focus:ring-[#60BB46]"
                  >
                    {SETUP_PLANS.map((plan) => (
                      <option key={plan.id} value={plan.id} className="bg-[#1E293B] text-white">
                        {plan.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Optional Secret Redeem Code */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="order-redeem-code"
                    className="flex items-center gap-1.5 text-sm font-medium text-white"
                  >
                    <Tag className="w-3.5 h-3.5 text-[#E0A92E]" />
                    <span>Have a Redeem Code?</span>
                  </label>

                  {appliedCode ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#60BB46]/70 bg-[#12331E]/80 px-4 py-2.5 text-sm">
                      <span className="text-[#BBF7D0] font-semibold">
                        Code <strong className="text-white">{appliedCode.code}</strong> applied —{' '}
                        <span className="tabular-nums">Rs. {discountNpr} off</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveCode}
                        aria-label="Remove redeem code"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#E2E8F0] hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        id="order-redeem-code"
                        type="text"
                        maxLength={REDEEM_CODE_CONSTRAINTS.maxLen}
                        value={codeInput}
                        onChange={(e) => {
                          setCodeInput(e.target.value.toUpperCase());
                          if (codeError) setCodeError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleApplyCode();
                          }
                        }}
                        placeholder="Enter secret code"
                        className="flex-1 rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-2.5 text-sm uppercase tracking-wide text-white placeholder:text-[#94A3B8] placeholder:normal-case focus:border-[#E0A92E] focus:outline-none focus:ring-1 focus:ring-[#E0A92E]"
                      />
                      <button
                        type="button"
                        disabled={applyingCode || !codeInput.trim()}
                        onClick={() => void handleApplyCode()}
                        className="rounded-xl border border-[#E0A92E]/60 bg-[#E0A92E]/15 hover:bg-[#E0A92E]/25 disabled:opacity-50 px-4 py-2.5 text-sm font-bold text-[#FDE68A] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {applyingCode ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          'Apply'
                        )}
                      </button>
                    </div>
                  )}

                  {codeError && (
                    <p className="text-xs font-medium text-[#FCA5A5]" role="alert">
                      {codeError}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[#334155]/70 bg-[#0B0D12]/60 px-4 py-3 space-y-1 text-sm">
                  {appliedCode && (
                    <div className="flex items-center justify-between text-xs text-[#E2E8F0]">
                      <span>Original Price</span>
                      <span className="line-through text-[#94A3B8] tabular-nums">
                        {selectedPlan.priceLabel}
                      </span>
                    </div>
                  )}
                  {appliedCode && (
                    <div className="flex items-center justify-between text-xs text-[#60BB46] font-semibold">
                      <span>Redeem Discount ({appliedCode.code})</span>
                      <span className="tabular-nums">-Rs. {discountNpr}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-[#E2E8F0]">Total Payable via eSewa:</span>
                    <span className="font-display text-lg font-extrabold text-[#E0A92E] tabular-nums">
                      Rs. {finalPriceNpr}
                    </span>
                  </div>
                </div>

                {formError && (
                  <p className="text-sm font-medium text-[#FCA5A5]" role="alert">
                    {formError}
                  </p>
                )}

                <div className="space-y-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] disabled:opacity-70 px-5 py-3.5 text-sm sm:text-base font-bold text-white transition-colors shadow-[0_8px_22px_rgba(211,47,47,0.28)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E]"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                        <span>Saving Order…</span>
                      </>
                    ) : (
                      <span>Confirm Order</span>
                    )}
                  </button>

                  <a
                    href={whatsAppProofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#60BB46] hover:bg-[#52A33B] px-5 py-3.5 text-sm sm:text-base font-bold text-white transition-colors shadow-[0_8px_22px_rgba(96,187,70,0.26)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E]"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" />
                    <span>I Have Paid — Send Proof on WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
