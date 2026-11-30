import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';
import { PLANS, EWALLET_MAP, PlanId, Billing, PlanInfo, PaymentMethodInfo } from './plans';
import { PaymentMethodPicker, CardForm } from './PaymentMethodPicker';

interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number; // percent (0-100) or fixed USD amount
  label: string;
}

// Mock coupons (no backend yet)
const COUPONS: Coupon[] = [
  { code: 'MINUTEX20', type: 'percent', value: 20, label: '20% off' },
  { code: 'WELCOME10', type: 'percent', value: 10, label: '10% off' },
  { code: 'HEMAT50', type: 'fixed', value: 50, label: '$50 off' },
];

const money = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

interface UpgradePlanProps {
  onBack?: () => void;
  onSuccess?: (planId: PlanId, billing: Billing, payment: PaymentMethodInfo) => void;
  currentPlanId?: PlanId;
}

export function UpgradePlan({ onBack, onSuccess, currentPlanId = 'free' }: UpgradePlanProps) {
  const [billing, setBilling] = useState<Billing>('monthly');
  const [step, setStep] = useState<'plans' | 'payment' | 'success'>('plans');
  const [selectedPlan, setSelectedPlan] = useState<PlanInfo | null>(null);
  const [payMethod, setPayMethod] = useState<'card' | 'ewallet'>('card');
  const [ewallet, setEwallet] = useState('gopay');
  const [processing, setProcessing] = useState(false);

  // Number of users (Business plan is billed per user)
  const MIN_USERS = 1;
  const MAX_USERS = 1000;
  const [users, setUsers] = useState(5);
  const isPerUser = selectedPlan?.id === 'business';
  const seats = isPerUser ? users : 1;
  const clampUsers = (n: number) => Math.min(MAX_USERS, Math.max(MIN_USERS, Math.floor(n) || MIN_USERS));

  // Card form
  const [card, setCard] = useState<CardForm>({ number: '', name: '', expiry: '', cvc: '' });

  const priceFor = (plan: PlanInfo) => (billing === 'yearly' ? plan.yearly : plan.monthly);

  const buildPaymentInfo = (): PaymentMethodInfo =>
    payMethod === 'card'
      ? {
          type: 'card',
          cardLast4: card.number.replace(/\D/g, '').slice(-4) || '4242',
          cardName: card.name || 'Alex Morgan',
          cardExpiry: card.expiry || '12/28',
        }
      : { type: 'ewallet', ewalletId: ewallet };

  // Coupon code
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    const coupon = COUPONS.find((c) => c.code === code);
    if (!coupon) {
      setCouponError('This coupon code is invalid or has expired.');
      return;
    }
    setAppliedCoupon(coupon);
    setCouponInput('');
    setCouponError('');
    toast.success(`Coupon ${coupon.code} applied — ${coupon.label}`);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  const subtotal = () => {
    if (!selectedPlan) return 0;
    const per = priceFor(selectedPlan) * seats;
    return billing === 'yearly' ? per * 12 : per;
  };

  const couponDiscount = () => {
    if (!appliedCoupon) return 0;
    const base = subtotal();
    const off = appliedCoupon.type === 'percent' ? (base * appliedCoupon.value) / 100 : appliedCoupon.value;
    return Math.round(Math.min(off, base) * 100) / 100;
  };

  const chargeTotal = () => Math.round((subtotal() - couponDiscount()) * 100) / 100;

  const choosePlan = (plan: PlanInfo) => {
    if (plan.id === currentPlanId) {
      toast.info(`You're already on the ${plan.name} plan.`);
      return;
    }
    if (plan.id === 'free') {
      toast.info('Downgrade to Free from the manage plan settings.');
      return;
    }
    setSelectedPlan(plan);
    setStep('payment');
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handlePay = () => {
    if (payMethod === 'card') {
      if (!card.number || !card.name || !card.expiry || !card.cvc) {
        toast.error('Please complete your card details.');
        return;
      }
    }
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setStep('success');
      if (selectedPlan) onSuccess?.(selectedPlan.id, billing, buildPaymentInfo());
      toast.success(`Payment successful — welcome to ${selectedPlan?.name}!`);
    }, 1800);
  };

  const goBackTop = () => {
    if (step === 'payment') {
      setStep('plans');
    } else {
      onBack?.();
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header */}
      {step !== 'success' && (
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 mb-8">
          <button
            onClick={goBackTop}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors shrink-0"
          >
            <Icons.ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
              {step === 'plans' && 'Upgrade your plan'}
              {step === 'payment' && 'Payment details'}
            </h2>
            <p className="text-slate-500 text-sm truncate">
              {step === 'plans' && 'Choose the plan that fits your team.'}
              {step === 'payment' && selectedPlan && `${selectedPlan.name} plan · billed ${billing}`}
            </p>
          </div>
        </div>
      )}

      {/* ===== Step: Plans ===== */}
      {step === 'plans' && (
        <>
          {/* Billing toggle */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-full">
              <button
                onClick={() => setBilling('monthly')}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                  billing === 'monthly' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling('yearly')}
                className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-all ${
                  billing === 'yearly' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Yearly
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 text-[10px] font-bold">Save 20%</span>
              </button>
            </div>
          </div>

          {/* Plan cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {PLANS.map((plan) => {
              const isCurrent = plan.id === currentPlanId;
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-3xl p-6 sm:p-7 border backdrop-blur-xl transition-all ${
                    plan.popular
                      ? 'bg-blue-50/50 border-[#0061FF] shadow-lg shadow-[#0061FF]/15'
                      : 'bg-white/60 border-white/60 shadow-[0_2px_10px_rgb(0,0,0,0.02)]'
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute top-6 right-6 px-3 py-1 rounded-full bg-[#0061FF] text-white text-[10px] font-bold uppercase tracking-wider">
                      Most Popular
                    </span>
                  )}
                  <h4 className="text-lg font-bold text-slate-800">{plan.name}</h4>
                  <p className="text-sm text-slate-400 mb-5">{plan.tagline}</p>

                  <div className="flex items-end gap-2 mb-1 flex-wrap">
                    <span className="text-4xl font-bold text-slate-800">${priceFor(plan)}</span>
                    <span className="text-slate-400 text-sm font-medium pb-1.5">{plan.suffix}</span>
                    {billing === 'yearly' && plan.id !== 'free' && (
                      <span className="mb-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 text-[10px] font-bold">Save 20%</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mb-5 min-h-[16px]">
                    {billing === 'yearly' && plan.billedNote ? plan.billedNote : ''}
                  </p>

                  <div className="space-y-3 mb-6">
                    {plan.features.map((f) => (
                      <div key={f} className="flex items-center gap-2.5 text-sm text-slate-600">
                        <Icons.Check size={16} className="text-[#0061FF] shrink-0" />
                        {f}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => choosePlan(plan)}
                    disabled={isCurrent}
                    className={`w-full py-3 rounded-full text-sm font-bold transition-all ${
                      isCurrent
                        ? 'bg-slate-100 text-slate-400 cursor-default'
                        : plan.popular
                        ? 'bg-[#0061FF] text-white shadow-lg shadow-[#0061FF]/15 hover:-translate-y-0.5'
                        : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isCurrent ? 'Current Plan' : plan.id === 'free' ? 'Get started' : 'Buy Now'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Enterprise banner */}
          <div className="max-w-5xl mx-auto mt-5">
            <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-[#0b1e4d] p-6 sm:p-8 border border-slate-700/60 shadow-lg">
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white shrink-0">
                  <Icons.Sparkles size={22} />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xl font-bold text-white">Enterprise</h4>
                  <p className="text-sm text-slate-300">
                    Custom volume, security reviews, onboarding, and a dedicated success manager for large teams.
                  </p>
                </div>
              </div>
              <button
                onClick={() => toast.success('Our sales team will reach out shortly.')}
                className="shrink-0 px-6 py-3 rounded-full bg-white text-slate-900 text-sm font-bold hover:bg-slate-100 transition-all whitespace-nowrap"
              >
                Contact sales
              </button>
              {/* Decorative glow */}
              <div className="absolute -top-10 right-24 w-40 h-40 bg-[#0061FF]/20 rounded-full blur-3xl pointer-events-none"></div>
            </div>
          </div>
        </>
      )}

      {/* ===== Step: Payment ===== */}
      {step === 'payment' && selectedPlan && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 max-w-5xl mx-auto">
          {/* Payment form */}
          <div className="lg:col-span-3 bg-white/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/60 shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
            {isPerUser && (
              <div className="mb-6 pb-6 border-b border-slate-200">
                <label htmlFor="number-of-users" className="block text-sm font-bold text-slate-700 mb-1">
                  Number of users
                </label>
                <p className="text-xs text-slate-400 mb-3">
                  ${priceFor(selectedPlan)} per user / month. You can add more users later.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setUsers((u) => clampUsers(u - 1))}
                      disabled={users <= MIN_USERS}
                      aria-label="Decrease number of users"
                      className="w-11 h-11 flex items-center justify-center text-lg font-bold text-slate-600 hover:bg-slate-50 disabled:text-slate-300 disabled:hover:bg-transparent transition-colors"
                    >
                      −
                    </button>
                    <input
                      id="number-of-users"
                      type="number"
                      inputMode="numeric"
                      min={MIN_USERS}
                      max={MAX_USERS}
                      value={users}
                      onChange={(e) => setUsers(clampUsers(Number(e.target.value)))}
                      className="w-16 h-11 text-center text-sm font-bold text-slate-800 border-x border-slate-200 outline-none focus:bg-blue-50/50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => setUsers((u) => clampUsers(u + 1))}
                      disabled={users >= MAX_USERS}
                      aria-label="Increase number of users"
                      className="w-11 h-11 flex items-center justify-center text-lg font-bold text-slate-600 hover:bg-slate-50 disabled:text-slate-300 disabled:hover:bg-transparent transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                    <Icons.Users size={16} className="text-[#0061FF]" />
                    {users} {users === 1 ? 'user' : 'users'}
                  </span>
                </div>
              </div>
            )}

            <h4 className="text-sm font-bold text-slate-700 mb-3">Payment method</h4>
            <PaymentMethodPicker
              payMethod={payMethod}
              setPayMethod={setPayMethod}
              ewallet={ewallet}
              setEwallet={setEwallet}
              card={card}
              setCard={setCard}
            />

            <div className="flex items-center gap-2 mt-6 text-xs text-slate-400">
              <Icons.ShieldCheck size={15} className="text-emerald-500" />
              Payments are secured with 256-bit encryption.
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-white/60 bg-white/60 backdrop-blur-xl p-6 shadow-[0_2px_10px_rgb(0,0,0,0.02)] lg:sticky lg:top-8">
              <h4 className="text-sm font-bold text-slate-700 mb-4">Order summary</h4>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-500">{selectedPlan.name} plan</span>
                <span className="font-bold text-slate-700">${priceFor(selectedPlan)}{selectedPlan.suffix}</span>
              </div>
              {isPerUser && (
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-500">Number of users</span>
                  <span className="font-bold text-slate-700">× {users}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-500">Billing</span>
                <span className="font-bold text-slate-700 capitalize">{billing}</span>
              </div>
              {billing === 'yearly' && (
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-500">Discount</span>
                  <span className="font-bold text-emerald-600">-20%</span>
                </div>
              )}

              {/* Coupon code */}
              <div className="mt-4">
                <label htmlFor="coupon-code" className="block text-xs font-bold text-slate-500 mb-2">
                  Coupon code
                </label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                    <span className="flex items-center gap-2 min-w-0 text-sm">
                      <Icons.Check size={16} className="text-emerald-600 shrink-0" />
                      <span className="font-bold text-emerald-700 truncate">{appliedCoupon.code}</span>
                      <span className="text-emerald-600 text-xs whitespace-nowrap">{appliedCoupon.label}</span>
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      aria-label="Remove coupon"
                      className="p-1 rounded-md text-emerald-700 hover:bg-emerald-100 transition-colors shrink-0"
                    >
                      <Icons.X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input
                        id="coupon-code"
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          if (couponError) setCouponError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            applyCoupon();
                          }
                        }}
                        placeholder="Enter code"
                        aria-invalid={!!couponError}
                        className={`flex-1 min-w-0 h-10 px-3 rounded-xl border bg-white text-sm uppercase placeholder:normal-case placeholder:text-slate-400 outline-none transition-colors ${
                          couponError ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-[#0061FF]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={applyCoupon}
                        className="h-10 px-4 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-xs text-red-500 mt-1.5">{couponError}</p>}
                  </>
                )}
              </div>

              {appliedCoupon && (
                <>
                  <div className="flex items-center justify-between text-sm mt-4 mb-2">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-bold text-slate-700">{money(subtotal())}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-slate-500">Coupon ({appliedCoupon.code})</span>
                    <span className="font-bold text-emerald-600">-{money(couponDiscount())}</span>
                  </div>
                </>
              )}
              <div className="border-t border-slate-200 my-4"></div>
              <div className="flex items-end justify-between mb-1">
                <span className="text-sm font-bold text-slate-700">Total due today</span>
                <span className="text-2xl font-bold text-slate-800">{money(chargeTotal())}</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-5">
                {billing === 'yearly' ? 'Billed annually. ' : 'Billed monthly. '}
                Cancel anytime.
              </p>

              <button
                onClick={handlePay}
                disabled={processing}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {processing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                    Processing…
                  </>
                ) : (
                  `Pay ${money(chargeTotal())}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== Step: Success ===== */}
      {step === 'success' && selectedPlan && (
        <div className="max-w-2xl mx-auto mt-2">
          <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 backdrop-blur-xl shadow-[0_20px_60px_rgb(0,97,255,0.10)]">
            {/* Celebration hero */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#0061FF] via-[#2b6bff] to-indigo-600 px-8 pt-12 pb-16 text-center text-white">
              {/* Confetti dots */}
              <div className="pointer-events-none absolute inset-0">
                <span className="absolute left-[12%] top-8 w-2 h-2 rounded-full bg-amber-300 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="absolute left-[24%] top-16 w-1.5 h-1.5 rounded-full bg-emerald-300 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="absolute right-[18%] top-6 w-2.5 h-2.5 rounded-sm rotate-45 bg-pink-300 animate-bounce" style={{ animationDelay: '300ms' }} />
                <span className="absolute right-[30%] top-20 w-2 h-2 rounded-full bg-white/80 animate-bounce" style={{ animationDelay: '450ms' }} />
                <span className="absolute left-[44%] top-4 w-1.5 h-1.5 rounded-full bg-amber-200 animate-bounce" style={{ animationDelay: '600ms' }} />
                <span className="absolute right-[10%] top-24 w-2 h-2 rounded-sm rotate-12 bg-emerald-200 animate-bounce" style={{ animationDelay: '250ms' }} />
              </div>
              {/* Glow */}
              <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-72 h-72 bg-white/20 rounded-full blur-3xl" />

              <div className="relative z-10 flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-5 ring-8 ring-white/10">
                  <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-lg">
                    <Icons.Check size={30} />
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold uppercase tracking-wider">
                  <Icons.Sparkles size={13} className="text-amber-300" />
                  Plan activated
                </span>
                <h3 className="text-3xl font-bold mb-1.5">Welcome to {selectedPlan.name}! 🎉</h3>
                <p className="text-blue-100 text-sm max-w-sm">
                  Your upgrade is complete — all {selectedPlan.name} features are unlocked and ready to use.
                </p>
              </div>
            </div>

            {/* Receipt card (overlapping) */}
            <div className="px-6 sm:px-8 -mt-10 relative z-10">
              <div className="rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.06)] p-5 sm:p-6">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-dashed border-slate-200">
                  <div className="flex items-center gap-2 text-slate-700">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0061FF] flex items-center justify-center">
                      <Icons.FileText size={16} />
                    </div>
                    <span className="text-sm font-bold">Payment receipt</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100">
                    Paid
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                  <span className="text-slate-400">Plan</span>
                  <span className="font-bold text-slate-700 text-right">{selectedPlan.name}</span>
                  {isPerUser && (
                    <>
                      <span className="text-slate-400">Number of users</span>
                      <span className="font-bold text-slate-700 text-right">{users}</span>
                    </>
                  )}
                  <span className="text-slate-400">Billing cycle</span>
                  <span className="font-bold text-slate-700 text-right capitalize">{billing}</span>
                  {appliedCoupon && (
                    <>
                      <span className="text-slate-400">Coupon</span>
                      <span className="font-bold text-emerald-600 text-right">
                        {appliedCoupon.code} (-{money(couponDiscount())})
                      </span>
                    </>
                  )}
                  <span className="text-slate-400">Amount paid</span>
                  <span className="font-bold text-slate-700 text-right">{money(chargeTotal())}</span>
                  <span className="text-slate-400">Paid with</span>
                  <span className="font-bold text-slate-700 text-right">
                    {payMethod === 'card' ? 'Credit / Debit Card' : EWALLET_MAP[ewallet]?.name}
                  </span>
                </div>
              </div>
            </div>

            {/* Unlocked features */}
            <div className="px-6 sm:px-8 pt-6">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">What you just unlocked</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedPlan.features.map((f) => (
                  <div key={f} className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0061FF]/10 text-[#0061FF] flex items-center justify-center shrink-0">
                      <Icons.Check size={13} />
                    </span>
                    <span className="text-sm font-medium text-slate-700 truncate">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 sm:px-8 py-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={onBack}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] hover:-translate-y-0.5 transition-all"
              >
                Go to Subscription
                <Icons.ArrowRight size={16} />
              </button>
              <button
                onClick={() => toast.success('Receipt downloaded')}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-all"
              >
                <Icons.Download size={16} />
                Download receipt
              </button>
            </div>

            {/* Footer note */}
            <div className="px-6 sm:px-8 pb-6 -mt-1 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Icons.Mail size={14} />
              A copy of your receipt has been sent to your email.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
