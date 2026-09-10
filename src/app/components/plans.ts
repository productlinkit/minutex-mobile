import gopayLogo from '../../imports/GoPay_Logogram_Blue.png';
import ovoLogo from '../../imports/image-3.png';
import shopeepayLogo from '../../imports/image-4.png';
import danaLogo from '../../imports/image-5.png';

export type PlanId = 'free' | 'pro' | 'business';
export type Billing = 'monthly' | 'yearly';

export interface EWallet {
  id: string;
  name: string;
  logo: string;
  // gradient used for the saved-method card background
  card: string;
  // text color on top of the card
  text: string;
}

export const EWALLETS: EWallet[] = [
  { id: 'gopay', name: 'GoPay', logo: gopayLogo, card: 'from-sky-400 to-sky-600', text: 'text-white' },
  { id: 'ovo', name: 'OVO', logo: ovoLogo, card: 'from-purple-500 to-purple-700', text: 'text-white' },
  { id: 'dana', name: 'DANA', logo: danaLogo, card: 'from-blue-400 to-blue-600', text: 'text-white' },
  { id: 'shopeepay', name: 'ShopeePay', logo: shopeepayLogo, card: 'from-orange-400 to-orange-600', text: 'text-white' },
];

export const EWALLET_MAP: Record<string, EWallet> = EWALLETS.reduce(
  (acc, w) => ({ ...acc, [w.id]: w }),
  {} as Record<string, EWallet>
);

export interface PaymentMethodInfo {
  type: 'card' | 'ewallet';
  cardLast4?: string;
  cardName?: string;
  cardExpiry?: string;
  ewalletId?: string;
}

export interface PlanInfo {
  id: PlanId;
  name: string;
  tagline: string;
  monthly: number;
  yearly: number; // effective per-month price when billed yearly
  suffix: string;
  billedNote?: string;
  features: string[];
  popular?: boolean;
  unlimitedMinutes?: boolean;
  storageGB: number; // storage cap
}

export const PLANS: PlanInfo[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'For trying things out',
    monthly: 0,
    yearly: 0,
    suffix: 'forever',
    features: ['300 minutes / month', 'Web + Mobile apps', 'Basic AI summary'],
    storageGB: 5,
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For power users',
    monthly: 15,
    yearly: 12,
    suffix: '/month',
    billedNote: 'per month, billed yearly',
    features: ['Unlimited minutes', 'All AI features', 'Integrations', 'Priority support'],
    popular: true,
    unlimitedMinutes: true,
    storageGB: 100,
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'For growing teams',
    monthly: 30,
    yearly: 24,
    suffix: '/user/month',
    billedNote: 'per user, billed yearly',
    features: ['Everything in Pro', 'Admin console', 'SSO / SAML', 'Custom retention'],
    unlimitedMinutes: true,
    storageGB: 500,
  },
];

export const PLAN_MAP: Record<PlanId, PlanInfo> = PLANS.reduce(
  (acc, p) => ({ ...acc, [p.id]: p }),
  {} as Record<PlanId, PlanInfo>
);
