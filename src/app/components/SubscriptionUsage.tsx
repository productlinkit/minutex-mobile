import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';
import { PLAN_MAP, PlanId, Billing, PaymentMethodInfo, EWALLET_MAP } from './plans';
import { PaymentMethodPicker, SavedPaymentCard, CardForm } from './PaymentMethodPicker';

interface SubscriptionUsageProps {
  onUpgrade?: () => void;
  planId?: PlanId;
  billing?: Billing;
  paymentMethod?: PaymentMethodInfo | null;
  onChangePayment?: (payment: PaymentMethodInfo) => void;
  onCancelPlan?: () => void;
}

const MINUTES_USED = 180;
const STORAGE_USED = 3.2;

export function SubscriptionUsage({
  onUpgrade,
  planId = 'free',
  billing = 'monthly',
  paymentMethod = null,
  onChangePayment,
  onCancelPlan,
}: SubscriptionUsageProps) {
  const plan = PLAN_MAP[planId];
  const isPaid = planId !== 'free';
  const price = billing === 'yearly' ? plan.yearly : plan.monthly;

  const [showManage, setShowManage] = useState(false);
  const [showUpdatePay, setShowUpdatePay] = useState(false);

  // Update payment form state
  const initialType = paymentMethod?.type ?? 'card';
  const [payMethod, setPayMethod] = useState<'card' | 'ewallet'>(initialType);
  const [ewallet, setEwallet] = useState(paymentMethod?.ewalletId ?? 'gopay');
  const [card, setCard] = useState<CardForm>({ number: '', name: '', expiry: '', cvc: '' });

  const openUpdatePay = () => {
    setPayMethod(paymentMethod?.type ?? 'card');
    setEwallet(paymentMethod?.ewalletId ?? 'gopay');
    setCard({ number: '', name: '', expiry: '', cvc: '' });
    setShowManage(false);
    setShowUpdatePay(true);
  };

  const savePayment = () => {
    if (payMethod === 'card' && (!card.number || !card.name || !card.expiry || !card.cvc)) {
      toast.error('Please complete your card details.');
      return;
    }
    const info: PaymentMethodInfo =
      payMethod === 'card'
        ? {
            type: 'card',
            cardLast4: card.number.replace(/\D/g, '').slice(-4) || '4242',
            cardName: card.name || 'Alex Morgan',
            cardExpiry: card.expiry || '12/28',
          }
        : { type: 'ewallet', ewalletId: ewallet };
    onChangePayment?.(info);
    setShowUpdatePay(false);
    toast.success('Payment method updated');
  };

  const method: PaymentMethodInfo = paymentMethod ?? { type: 'card', cardLast4: '4242' };

  const handleUpgrade = () => {
    if (onUpgrade) {
      onUpgrade();
    } else {
      toast.info('Opening plans & pricing...');
    }
  };

  const usageCards = [
    {
      id: 'minutes',
      label: 'Meeting Minutes',
      used: MINUTES_USED,
      total: plan.unlimitedMinutes ? null : 300,
      unit: 'min',
      Icon: Icons.Mic,
      color: 'bg-blue-500',
      soft: 'bg-blue-50 text-blue-600',
    },
    {
      id: 'storage',
      label: 'Storage',
      used: STORAGE_USED,
      total: plan.storageGB,
      unit: 'GB',
      Icon: Icons.HardDrive,
      color: 'bg-purple-500',
      soft: 'bg-purple-50 text-purple-600',
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="min-w-0 mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">Subscription & Usage</h2>
        <p className="text-slate-500 text-sm">Manage your plan, billing, and monitor your usage.</p>
      </div>

      {/* Current Plan Hero */}
      {isPaid ? (
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0061FF] to-indigo-600 rounded-3xl p-6 sm:p-8 shadow-xl shadow-blue-200/60 text-white mb-8">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-[11px] font-bold uppercase tracking-wider">
                  Current Plan
                </span>
                <span className="flex items-center gap-1 text-[11px] font-bold text-blue-50">
                  <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full"></span>
                  Active
                </span>
              </div>

              <div className="flex items-end gap-3 mb-1 flex-wrap">
                <h3 className="text-3xl font-bold">{plan.name}</h3>
                <div className="flex items-end gap-1 pb-1">
                  <span className="text-2xl font-bold">${price}</span>
                  <span className="text-blue-100 text-sm font-medium pb-0.5">{plan.suffix}</span>
                </div>
              </div>
              <p className="text-blue-100 text-sm">{plan.tagline}</p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-1.5 text-sm text-blue-50">
                    <Icons.Check size={15} className="text-emerald-300 shrink-0" />
                    {f}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 mt-5 text-xs text-blue-100">
                <Icons.Calendar size={14} />
                Billed {billing} · renews automatically
              </div>
            </div>

            <div className="flex flex-row lg:flex-col gap-3 shrink-0">
              <button
                onClick={handleUpgrade}
                className="flex items-center justify-center gap-2 px-5 py-3 bg-white text-[#0061FF] rounded-xl text-sm font-bold shadow-lg hover:bg-blue-50 transition-all whitespace-nowrap"
              >
                <Icons.Zap size={16} />
                Change Plan
              </button>
              <button
                onClick={() => setShowManage(true)}
                className="px-5 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-xl text-sm font-bold hover:bg-white/20 transition-all whitespace-nowrap"
              >
                Manage
              </button>
            </div>
          </div>

          {/* Decorative */}
          <div className="absolute -bottom-10 -right-10 w-56 h-56 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -top-12 right-24 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        </div>
      ) : (
        <div className="relative overflow-hidden bg-white/70 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 mb-8">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-[11px] font-bold uppercase tracking-wider">
                  Current Plan
                </span>
                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Active
                </span>
              </div>

              <div className="flex items-end gap-3 mb-1 flex-wrap">
                <h3 className="text-3xl font-bold text-slate-800">{plan.name}</h3>
                <div className="flex items-end gap-1 pb-1">
                  <span className="text-2xl font-bold text-slate-800">${plan.monthly}</span>
                  <span className="text-slate-400 text-sm font-medium pb-0.5">{plan.suffix}</span>
                </div>
              </div>
              <p className="text-slate-500 text-sm">{plan.tagline}</p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-1.5 text-sm text-slate-600">
                    <Icons.Check size={15} className="text-emerald-500 shrink-0" />
                    {f}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 mt-5 text-xs text-slate-400">
                <Icons.Sparkles size={14} />
                Upgrade anytime to unlock unlimited minutes & all AI features.
              </div>
            </div>

            <div className="flex flex-row lg:flex-col gap-3 shrink-0">
              <button
                onClick={handleUpgrade}
                className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-[#0061FF] to-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200/60 hover:shadow-xl hover:-translate-y-0.5 transition-all whitespace-nowrap"
              >
                <Icons.Zap size={16} />
                Upgrade Plan
              </button>
              <button
                onClick={handleUpgrade}
                className="px-5 py-3 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all whitespace-nowrap"
              >
                Compare Plans
              </button>
            </div>
          </div>

          {/* Decorative */}
          <div className="absolute -bottom-10 -right-10 w-56 h-56 bg-blue-100/40 rounded-full blur-3xl"></div>
          <div className="absolute -top-12 right-24 w-32 h-32 bg-indigo-100/40 rounded-full blur-2xl"></div>
        </div>
      )}

      {/* Usage Section */}
      <div className="mb-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Icons.BarChart2 size={20} className="text-slate-400" />
          Usage This Month
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {usageCards.map((metric) => {
            const Icon = metric.Icon;
            const isUnlimited = metric.total === null;
            const percentage = isUnlimited ? 35 : Math.min((metric.used / (metric.total as number)) * 100, 100);
            const nearLimit = !isUnlimited && percentage >= 75;

            return (
              <div key={metric.id} className="bg-white/60 backdrop-blur-xl p-6 rounded-2xl border border-white/60 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 transition-all">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md ${metric.color}`}>
                      <Icon size={20} />
                    </div>
                    <h4 className="text-slate-700 font-bold">{metric.label}</h4>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${nearLimit ? 'bg-amber-50 text-amber-600' : metric.soft}`}>
                    {isUnlimited ? 'Unlimited' : `${Math.round(percentage)}% used`}
                  </span>
                </div>

                <div className="flex items-end gap-1.5">
                  <span className="text-3xl font-bold text-slate-800">{metric.used}</span>
                  <span className="text-sm text-slate-400 font-medium mb-1">
                    {isUnlimited ? `${metric.unit} used` : `/ ${metric.total} ${metric.unit}`}
                  </span>
                </div>

                <div className="mt-4 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${nearLimit ? 'bg-amber-400' : metric.color}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  {isUnlimited
                    ? 'No limits on your current plan'
                    : `${Math.round(((metric.total as number) - metric.used) * 10) / 10} ${metric.unit} left this month`}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment & Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Payment Method */}
        <div className="lg:col-span-2 bg-white/60 backdrop-blur-xl p-6 rounded-2xl border border-white/60 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-5">
            <Icons.CreditCard size={18} className="text-slate-400" />
            Payment Method
          </h3>
          {isPaid ? (
            <>
              <div className="mb-4">
                <SavedPaymentCard method={method} />
              </div>
              <button
                onClick={openUpdatePay}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-[#0061FF] bg-blue-50 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
              >
                <Icons.Edit size={15} />
                Update Payment Method
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                <Icons.CreditCard size={22} />
              </div>
              <p className="text-sm font-bold text-slate-600">No payment method</p>
              <p className="text-xs text-slate-400 mt-1 mb-4 max-w-[220px]">Add a card or e-wallet when you upgrade to a paid plan.</p>
              <button
                onClick={handleUpgrade}
                className="py-2.5 px-4 rounded-xl text-sm font-bold text-[#0061FF] bg-blue-50 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
              >
                <Icons.Plus size={15} />
                Add Payment Method
              </button>
            </div>
          )}
        </div>

        {/* Invoice History */}
        <div className="lg:col-span-3 bg-white/60 backdrop-blur-xl p-6 rounded-2xl border border-white/60 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-5">
            <Icons.FileText size={18} className="text-slate-400" />
            Invoice History
          </h3>
          {isPaid ? (
            <div className="divide-y divide-slate-100">
              {[
                { id: 'INV-2026-09', date: 'Sep 1, 2026' },
                { id: 'INV-2026-08', date: 'Aug 1, 2026' },
              ].map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between py-3 first:pt-0 group">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-[#0061FF] transition-colors shrink-0">
                      <Icons.FileText size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-700 truncate">{invoice.date}</p>
                      <p className="text-[11px] text-slate-400 font-mono truncate">{invoice.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold rounded border bg-emerald-50 text-emerald-600 border-emerald-100">
                      Paid
                    </span>
                    <span className="text-sm font-bold text-slate-800 w-16 text-right">${price}</span>
                    <button
                      onClick={() => toast.success(`Downloading ${invoice.id}.pdf`)}
                      className="p-2 text-slate-400 hover:text-[#0061FF] hover:bg-blue-50 rounded-lg transition-colors"
                      title="Download invoice"
                    >
                      <Icons.Download size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-12 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                <Icons.FileText size={22} />
              </div>
              <p className="text-sm font-bold text-slate-600">No invoices yet</p>
              <p className="text-xs text-slate-400 mt-1">You're on the Free plan — invoices will appear here after you upgrade.</p>
            </div>
          )}
        </div>
      </div>

      {/* ===== Manage Subscription Modal ===== */}
      {showManage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowManage(false)} />
          <div className="relative w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl border border-white/60 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Manage subscription</h3>
              <button onClick={() => setShowManage(false)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                <Icons.X size={20} />
              </button>
            </div>

            <div className="p-6">
              {/* Plan summary */}
              <div className="flex items-center justify-between rounded-2xl bg-blue-50/60 border border-blue-100 p-4 mb-5">
                <div>
                  <p className="text-sm font-bold text-slate-800">{plan.name} plan</p>
                  <p className="text-xs text-slate-500 capitalize">${price}{plan.suffix} · billed {billing}</p>
                </div>
                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Active
                </span>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <button
                  onClick={() => { setShowManage(false); onUpgrade?.(); }}
                  className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-left"
                >
                  <span className="w-9 h-9 rounded-lg bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0"><Icons.Zap size={16} /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-700">Change plan</span>
                    <span className="block text-xs text-slate-400">Upgrade or switch billing cycle</span>
                  </span>
                  <Icons.ChevronRight size={16} className="text-slate-300 ml-auto shrink-0" />
                </button>
                <button
                  onClick={openUpdatePay}
                  className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-left"
                >
                  <span className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0"><Icons.CreditCard size={16} /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-700">Update payment method</span>
                    <span className="block text-xs text-slate-400 truncate">
                      {method.type === 'ewallet' ? EWALLET_MAP[method.ewalletId ?? '']?.name : `Card ending ${method.cardLast4}`}
                    </span>
                  </span>
                  <Icons.ChevronRight size={16} className="text-slate-300 ml-auto shrink-0" />
                </button>
                <button
                  onClick={() => {
                    setShowManage(false);
                    onCancelPlan?.();
                    toast.success('Subscription cancelled. You are now on the Free plan.');
                  }}
                  className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-red-100 hover:bg-red-50 transition-colors text-left"
                >
                  <span className="w-9 h-9 rounded-lg bg-red-50 text-red-500 flex items-center justify-center shrink-0"><Icons.X size={16} /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-red-600">Cancel subscription</span>
                    <span className="block text-xs text-slate-400">Downgrade to the Free plan</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== Update Payment Method Modal ===== */}
      {showUpdatePay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowUpdatePay(false)} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white/80 backdrop-blur-xl rounded-3xl border border-white/60 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-white/80 backdrop-blur-xl">
              <h3 className="text-lg font-bold text-slate-800">Update payment method</h3>
              <button onClick={() => setShowUpdatePay(false)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                <Icons.X size={20} />
              </button>
            </div>

            <div className="p-6">
              <PaymentMethodPicker
                payMethod={payMethod}
                setPayMethod={setPayMethod}
                ewallet={ewallet}
                setEwallet={setEwallet}
                card={card}
                setCard={setCard}
              />

              <div className="flex items-center gap-2 mt-6 mb-6 text-xs text-slate-400">
                <Icons.ShieldCheck size={15} className="text-emerald-500" />
                Your payment details are encrypted and stored securely.
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowUpdatePay(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={savePayment}
                  className="flex-1 py-3 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-blue-200/60 hover:bg-[#0052d6] transition-all"
                >
                  Save changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
