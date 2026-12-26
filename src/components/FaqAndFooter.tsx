import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONSTANTS } from '../types/store';

const FAQ_ITEMS = [
  {
    id: 'pay',
    question: 'How do I pay?',
    answer: `Scan the eSewa QR or send payment to ${STORE_CONSTANTS.esewaPhone}.`,
  },
  {
    id: 'offline',
    question: 'Is this Story Mode offline?',
    answer: 'Yes, this is an offline PC Story Mode setup.',
  },
  {
    id: 'delivery',
    question: 'When is delivery?',
    answer: 'After payment verification, your ID & Password arrive in 5–30 minutes.',
  },
  {
    id: 'support',
    question: 'Need support?',
    answer: `Message us on WhatsApp (${STORE_CONSTANTS.esewaPhone}) and we'll help with setup.`,
  },
];

export function FaqSection() {
  const [openIds, setOpenIds] = useState<string[]>(FAQ_ITEMS.map((item) => item.id));

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="faq"
      className="relative z-10 mx-auto max-w-[800px] px-4 sm:px-8 py-12 md:py-16"
    >
      <h2
        className="text-center font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-8"
        style={{ textWrap: 'balance' }}
      >
        Frequently Asked Questions
      </h2>

      <div className="space-y-4">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openIds.includes(item.id);
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#141821] overflow-hidden shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E0A92E]"
              >
                <span className="font-display text-base sm:text-lg font-bold text-white">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-[#E0A92E] transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-white/5 px-6 pb-5 pt-3 text-sm sm:text-base leading-relaxed text-[#E2E8F0]">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer
      id="support"
      className="relative z-10 mt-8 border-t border-white/10 bg-[#090B10] px-4 sm:px-8 py-8"
    >
      <div className="mx-auto max-w-[1200px] text-center text-sm leading-relaxed text-[#E2E8F0]">
        <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5">
          <span>
            Email:{' '}
            <a
              href={`mailto:${STORE_CONSTANTS.supportEmail}`}
              className="text-white hover:text-[#E0A92E] underline-offset-4 hover:underline transition-colors"
            >
              {STORE_CONSTANTS.supportEmail}
            </a>
          </span>
          <span className="text-[#94A3B8]" aria-hidden="true">
            |
          </span>
          <span>
            WhatsApp:{' '}
            <a
              href={buildWhatsAppUrl('Hello Nepal Game Hub! I need support.')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-[#60BB46] underline-offset-4 hover:underline transition-colors tabular-nums"
            >
              {STORE_CONSTANTS.whatsappDisplay}
            </a>
          </span>
          <span className="text-[#94A3B8]" aria-hidden="true">
            |
          </span>
          <span>Support Hours: {STORE_CONSTANTS.supportHours}</span>
          <span className="text-[#94A3B8]" aria-hidden="true">
            |
          </span>
          <span className="text-[#60BB46] font-semibold">eSewa accepted</span>
          <span className="text-[#94A3B8]" aria-hidden="true">
            |
          </span>
          <span>Merry Christmas &amp; Happy Gaming 🎅</span>
        </p>
      </div>
    </footer>
  );
}
