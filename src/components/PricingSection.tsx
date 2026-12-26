import { Check } from 'lucide-react';
import { SETUP_PLANS, SetupPlanId } from '../types/store';
import { SnowCap } from './FestiveDecor';

interface PricingSectionProps {
  selectedPlanId: SetupPlanId;
  onSelectPlan: (planId: SetupPlanId) => void;
}

export function PricingSection({ selectedPlanId, onSelectPlan }: PricingSectionProps) {
  return (
    <section
      id="packages"
      className="relative z-10 mx-auto max-w-[1000px] px-4 sm:px-8 py-12 md:py-16"
    >
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2
          className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
          style={{ textWrap: 'balance' }}
        >
          Choose Your Setup
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#E2E8F0]">
          Select your preferred GTA V Offline PC package below. Pay securely in NPR via eSewa.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {SETUP_PLANS.map((plan) => {
          const isSelected = selectedPlanId === plan.id;
          const isPopular = Boolean(plan.badge);

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#141821] transition-transform duration-150 hover:-translate-y-0.5 ${
                isSelected
                  ? 'border-2 border-[#60BB46] shadow-[0_14px_40px_rgba(96,187,70,0.2)]'
                  : isPopular
                  ? 'border border-[#E0A92E]/70 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
                  : 'border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
              }`}
            >
              <SnowCap
                variant={isSelected ? 'green' : 'default'}
                className="absolute top-0 left-0 right-0"
              />

              <div className="p-6 sm:p-7 pt-9 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                    <p className="mt-1.5 text-sm text-[#E2E8F0]">{plan.description}</p>
                  </div>
                  {plan.badge && (
                    <span className="shrink-0 rounded-full bg-[#E0A92E] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#0B0D12] whitespace-nowrap">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-6 flex items-baseline gap-2 border-b border-white/10 pb-5">
                  <span className="font-display text-4xl font-extrabold text-white tabular-nums">
                    {plan.priceLabel}
                  </span>
                  <span className="text-sm text-[#E2E8F0]/80">One-time NPR payment</span>
                </div>

                <ul className="mt-5 space-y-3 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-[#E2E8F0]">
                      <Check className="w-4 h-4 text-[#60BB46] shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.id)}
                  className={`mt-7 w-full rounded-xl px-5 py-3.5 text-sm font-bold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E] ${
                    isSelected
                      ? 'bg-[#60BB46] hover:bg-[#52A33B]'
                      : isPopular
                      ? 'bg-[#D32F2F] hover:bg-[#B71C1C]'
                      : 'bg-[#1E293B] border border-[#334155] hover:bg-[#273549]'
                  }`}
                >
                  {isSelected
                    ? `Selected: ${plan.priceLabel} — Go to Payment`
                    : `Select ${plan.priceLabel} Setup`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
