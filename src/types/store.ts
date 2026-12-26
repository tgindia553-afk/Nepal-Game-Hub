export type SetupPlanId = 'standard' | 'complete';

export interface SetupPlan {
  id: SetupPlanId;
  name: string;
  shortLabel: string;
  priceNpr: number;
  priceLabel: string;
  badge?: string;
  description: string;
  features: string[];
}

export interface CustomerOrderForm {
  fullName: string;
  email: string;
  whatsapp: string;
  planId: SetupPlanId;
}

export interface OrderConfirmation {
  referenceId: string;
  fullName: string;
  email: string;
  whatsapp: string;
  plan: SetupPlan;
  finalPriceNpr: number;
  redeemCode?: string;
  discountNpr?: number;
  confirmedAt: string;
}

export interface LocalUser {
  name: string;
  email: string;
}

export const STORE_CONSTANTS = {
  brandName: 'NEPAL GAME HUB',
  tagline: "Nepal's #1 Offline PC Game Store",
  esewaName: 'Raghunath Prasad Singh',
  esewaPhone: '9849754453',
  whatsappDisplay: '+977 9849754453',
  whatsappDigits: '9779849754453',
  supportEmail: 'tgindia553@gmail.com',
  supportHours: '10 AM – 10 PM NPT',
  qrImageSrc: '/assets/esewa-qr.png',
  gtaCoverSrc: '/assets/gta-v-cover.jpg',
} as const;

export const SETUP_PLANS: SetupPlan[] = [
  {
    id: 'standard',
    name: 'Standard Offline Setup',
    shortLabel: 'Standard Offline Setup — Rs. 650',
    priceNpr: 650,
    priceLabel: 'Rs. 650',
    description: 'Everything you need to install and enjoy the complete GTA V PC Story Mode offline.',
    features: [
      'Full GTA V Story Mode offline download link',
      'Step-by-step installation guide',
      'ID & Password delivery via WhatsApp (5–30 min)',
      'No dollar card needed — pay in NPR via eSewa',
    ],
  },
  {
    id: 'complete',
    name: 'Complete Offline + Support',
    shortLabel: 'Complete Offline + Support — Rs. 700',
    priceNpr: 700,
    priceLabel: 'Rs. 700',
    badge: 'Most Popular',
    description: 'Best value for a worry-free setup with update patches and hands-on remote help.',
    features: [
      'Full GTA V Story Mode offline download link',
      'Included update patches & stability fixes',
      'Priority WhatsApp & AnyDesk remote setup help',
      'ID & Password delivery via WhatsApp (5–30 min)',
    ],
  },
];

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${STORE_CONSTANTS.whatsappDigits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
