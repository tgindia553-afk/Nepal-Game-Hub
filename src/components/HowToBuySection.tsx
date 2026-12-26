import { LogIn, QrCode, MessageCircle } from 'lucide-react';
import { STORE_CONSTANTS } from '../types/store';
import { SnowCap } from './FestiveDecor';

const STEPS = [
  {
    number: '1',
    title: 'Log In / Click Buy',
    description: 'Click Buy Now to view payment details.',
    icon: LogIn,
    iconColor: 'text-white',
  },
  {
    number: '2',
    title: 'Scan eSewa QR & Pay',
    description: `Pay via eSewa to ${STORE_CONSTANTS.esewaName} (${STORE_CONSTANTS.esewaPhone}).`,
    icon: QrCode,
    iconColor: 'text-[#60BB46]',
  },
  {
    number: '3',
    title: 'Send Proof on WhatsApp',
    description: `Send screenshot to ${STORE_CONSTANTS.esewaPhone} to receive your ID & Password after verification.`,
    icon: MessageCircle,
    iconColor: 'text-[#60BB46]',
  },
];

export function HowToBuySection() {
  return (
    <section
      id="how-it-works"
      className="relative z-10 mx-auto max-w-[1140px] px-4 sm:px-8 py-12 md:py-16"
    >
      <h2
        className="text-center font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-9"
        style={{ textWrap: 'balance' }}
      >
        🎄 HOW TO BUY IN 3 EASY STEPS 🎄
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[20px]">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <article
              key={step.number}
              className="relative box-border overflow-hidden rounded-2xl border border-white/10 bg-[#141821] shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
            >
              <SnowCap className="absolute top-0 left-0 right-0" />
              <div className="p-6 pt-8">
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-5 h-5 shrink-0 ${step.iconColor}`} />
                  <h3 className="font-display text-lg font-bold text-white">
                    {step.number}. {step.title}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0]">{step.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
