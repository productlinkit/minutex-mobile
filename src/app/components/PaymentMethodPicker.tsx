import React from 'react';
import { Icons } from './Icons';
import { EWALLETS } from './plans';

export interface CardForm {
  number: string;
  name: string;
  expiry: string;
  cvc: string;
}

interface PaymentMethodPickerProps {
  payMethod: 'card' | 'ewallet';
  setPayMethod: (m: 'card' | 'ewallet') => void;
  ewallet: string;
  setEwallet: (id: string) => void;
  card: CardForm;
  setCard: (c: CardForm) => void;
}

export const formatCard = (v: string) =>
  v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

export const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export function PaymentMethodPicker({
  payMethod,
  setPayMethod,
  ewallet,
  setEwallet,
  card,
  setCard,
}: PaymentMethodPickerProps) {
  return (
    <>
      {/* Method tabs */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={() => setPayMethod('card')}
          className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
            payMethod === 'card' ? 'border-[#0061FF] bg-blue-50/50 ring-1 ring-[#0061FF]/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${payMethod === 'card' ? 'bg-[#0061FF] text-white' : 'bg-slate-100 text-slate-500'}`}>
            <Icons.CreditCard size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-700 truncate">Credit / Debit Card</p>
            <p className="text-[11px] text-slate-400 truncate">Visa, Mastercard</p>
          </div>
        </button>
        <button
          onClick={() => setPayMethod('ewallet')}
          className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
            payMethod === 'ewallet' ? 'border-[#0061FF] bg-blue-50/50 ring-1 ring-[#0061FF]/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${payMethod === 'ewallet' ? 'bg-[#0061FF] text-white' : 'bg-slate-100 text-slate-500'}`}>
            <Icons.Wallet size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-700 truncate">E-Wallet</p>
            <p className="text-[11px] text-slate-400 truncate">GoPay, OVO, DANA…</p>
          </div>
        </button>
      </div>

      {/* Card form */}
      {payMethod === 'card' && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">Card number</label>
            <input
              value={card.number}
              onChange={(e) => setCard({ ...card, number: formatCard(e.target.value) })}
              placeholder="1234 5678 9012 3456"
              inputMode="numeric"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-sm font-medium text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0061FF]/30 focus:border-[#0061FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">Cardholder name</label>
            <input
              value={card.name}
              onChange={(e) => setCard({ ...card, name: e.target.value })}
              placeholder="Alex Morgan"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-sm font-medium text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0061FF]/30 focus:border-[#0061FF]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">Expiry</label>
              <input
                value={card.expiry}
                onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                placeholder="MM/YY"
                inputMode="numeric"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-sm font-medium text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0061FF]/30 focus:border-[#0061FF]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">CVC</label>
              <input
                value={card.cvc}
                onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                placeholder="123"
                inputMode="numeric"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-sm font-medium text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0061FF]/30 focus:border-[#0061FF]"
              />
            </div>
          </div>
        </div>
      )}

      {/* E-wallet options */}
      {payMethod === 'ewallet' && (
        <div className="grid grid-cols-2 gap-3">
          {EWALLETS.map((w) => (
            <button
              key={w.id}
              onClick={() => setEwallet(w.id)}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
                ewallet === w.id ? 'border-[#0061FF] bg-blue-50/50 ring-1 ring-[#0061FF]/30' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 overflow-hidden border border-slate-100 bg-white">
                <img src={w.logo} alt={w.name} className="w-full h-full object-contain" />
              </div>
              <span className="text-sm font-bold text-slate-700 truncate">{w.name}</span>
              {ewallet === w.id && <Icons.Check size={16} className="text-[#0061FF] ml-auto shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

/** Renders the saved payment method as a branded card. */
export function SavedPaymentCard({ method }: { method: import('./plans').PaymentMethodInfo }) {
  if (method.type === 'ewallet') {
    const w = EWALLETS.find((e) => e.id === method.ewalletId) ?? EWALLETS[0];
    return (
      <div className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${w.card} ${w.text} shadow-lg`}>
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs font-medium uppercase tracking-wider opacity-90">E-Wallet</span>
          <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center overflow-hidden shadow-sm">
            <img src={w.logo} alt={w.name} className="w-full h-full object-contain" />
          </div>
        </div>
        <p className="text-lg font-bold mb-4">{w.name}</p>
        <div className="flex items-center justify-between text-xs opacity-90">
          <span>Alex Morgan</span>
          <span className="flex items-center gap-1">
            <Icons.Check size={13} /> Connected
          </span>
        </div>
        <div className="absolute -bottom-8 -right-6 w-28 h-28 bg-white/15 rounded-full blur-2xl" />
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-slate-800 to-slate-900 text-white shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <span className="text-xs font-medium text-slate-300 uppercase tracking-wider">Mastercard</span>
        <div className="flex -space-x-2">
          <div className="w-6 h-6 rounded-full bg-red-500/90"></div>
          <div className="w-6 h-6 rounded-full bg-orange-400/90"></div>
        </div>
      </div>
      <p className="text-lg font-bold tracking-[0.2em] mb-4">•••• •••• •••• {method.cardLast4 ?? '4242'}</p>
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>{method.cardName || 'Alex Morgan'}</span>
        <span>Expires {method.cardExpiry || '12/28'}</span>
      </div>
    </div>
  );
}
