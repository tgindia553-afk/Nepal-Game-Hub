import { useState } from 'react';
import { Lock, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONSTANTS } from '../types/store';
import { SnowCap } from './FestiveDecor';

interface HeroSectionProps {
  onBuyNow: () => void;
  onOpenLogin: () => void;
}

export function HeroSection({ onBuyNow, onOpenLogin }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="home"
      className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-8 pt-6 pb-14 md:pt-10 md:pb-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] items-center gap-[40px]">
        {/* Left column */}
        <div className="flex flex-col items-start">
          <div className="inline-flex items-center rounded-full border border-[#60BB46]/45 bg-[#12331E]/85 px-4 py-1.5 text-xs sm:text-[13px] font-semibold tracking-wide text-[#E8F8E3] shadow-sm">
            🎄 CHRISTMAS SALE • GTA V OFFLINE PC STORY MODE • INSTANT DELIVERY 🇳🇵
          </div>

          <h1
            className="mt-5 font-display text-[clamp(2.35rem,4.8vw,4rem)] font-extrabold leading-[1.06] tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            GET GTA V{' '}
            <span className="text-[#E0A92E]">OFFLINE</span>{' '}
            FOR PC
          </h1>

          <p className="mt-5 max-w-[58ch] text-base sm:text-lg leading-relaxed text-[#E2E8F0]">
            Play the complete Grand Theft Auto V Story Mode today. Pay easily in NPR using eSewa.
            No dollar card required! Log in, pay, send screenshot, and get your game ID &amp;
            Password on WhatsApp.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={onBuyNow}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-[#60BB46] hover:bg-[#52A33B] px-6 py-4 text-sm sm:text-base font-bold text-white transition-all duration-150 shadow-[0_8px_28px_rgba(96,187,70,0.3)] hover:-translate-y-0.5 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E]"
            >
              BUY NOW — Rs. 650 (Christmas Offer! 🎁)
            </button>

            <a
              href={buildWhatsAppUrl(
                'Hello Nepal Game Hub! I have a question about GTA V Offline PC Story Mode.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#334155] bg-[#141821] hover:bg-[#1E293B] hover:border-[#60BB46]/70 px-5 py-4 text-sm sm:text-base font-semibold text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E]"
            >
              <MessageCircle className="w-5 h-5 text-[#60BB46] shrink-0" />
              <span>WhatsApp Support ({STORE_CONSTANTS.esewaPhone})</span>
            </a>
          </div>
        </div>

        {/* Right column: Un-tilted rounded GTA V product card */}
        <div className="flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[360px] rounded-2xl border-2 border-[#2C6E3F]/80 bg-[#141821] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            {/* Festive snow-cap top frame */}
            <SnowCap className="absolute top-0 left-0 right-0 z-20" />

            {/* Subtle top-left & top-right holly accents */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-3 left-3 z-20 text-lg drop-shadow"
            >
              🎄
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-3 right-3 z-20 text-lg drop-shadow"
            >
              🎁
            </span>

            {/* Artwork */}
            <div className="relative aspect-[564/612] w-full bg-[#10151F]">
              {!imgError ? (
                <img
                  src={STORE_CONSTANTS.gtaCoverSrc}
                  alt="Grand Theft Auto V Offline PC Story Mode cover artwork"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-center block"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1B4D2E] via-[#141821] to-[#2B161A] p-6 text-center">
                  <span className="font-display text-3xl font-extrabold text-white">GTA V</span>
                  <span className="mt-2 text-sm font-semibold text-[#E0A92E]">
                    PC Offline Story Mode
                  </span>
                </div>
              )}

              {/* Bottom gradient scrim for crisp badge legibility */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B0D12]/90 via-[#0B0D12]/35 to-transparent" />

              {/* Crisp gold banner covering the partial bottom-right ribbon in the cropped cover art */}
              <div className="absolute bottom-[58px] right-0 z-10 rounded-l-lg border-y border-l border-[#92630E] bg-[#E0A92E] px-4 py-2 text-right shadow-lg">
                <div className="text-[11px] font-extrabold uppercase leading-tight tracking-wider text-[#0B0D12]">
                  PC OFFLINE
                </div>
                <div className="text-[11px] font-extrabold uppercase leading-tight tracking-wider text-[#0B0D12]">
                  STORY MODE
                </div>
              </div>

              {/* Google Login Required Badge */}
              <button
                type="button"
                onClick={onOpenLogin}
                className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0B0D12]/90 backdrop-blur-md px-4 py-2 text-xs font-semibold text-white whitespace-nowrap hover:border-[#E0A92E] transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#E0A92E] shrink-0" />
                <span>Google Login Required</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
