import { useState } from 'react';
import { Menu, X, LogOut, ClipboardList, Lock } from 'lucide-react';
import { LocalUser, STORE_CONSTANTS } from '../types/store';
import { SantaHatLogo } from './FestiveDecor';

interface NavbarProps {
  user: LocalUser | null;
  isAdmin: boolean;
  onOpenLogin: () => void;
  onOpenOrders: () => void;
  onLogout: () => void;
  onBuyNow: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'GTA V Offline', href: '#packages' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'eSewa Payment', href: '#payment' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Support', href: '#support' },
];

export function Navbar({
  user,
  isAdmin,
  onOpenLogin,
  onOpenOrders,
  onLogout,
  onBuyNow,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0D12]/95 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-8 py-4">
        {/* Left: Santa-hat logo + Brand + Subtext */}
        <a
          href="#home"
          className="flex items-center gap-3 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E] rounded-lg"
        >
          <SantaHatLogo className="w-10 h-10 shrink-0" />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap">
              {STORE_CONSTANTS.brandName}
            </span>
            <span className="text-[11px] text-[#E2E8F0]/85 whitespace-nowrap">
              {STORE_CONSTANTS.tagline}
            </span>
          </div>
        </a>

        {/* Center Links (Desktop) */}
        <nav
          aria-label="Primary"
          className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#E2E8F0]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 text-[#E2E8F0] hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={onOpenOrders}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isAdmin
                    ? 'border-[#E0A92E]/70 bg-[#E0A92E]/15 text-[#FDE68A] hover:bg-[#E0A92E]/25'
                    : 'border-[#334155] bg-[#141821] text-white hover:bg-[#1E293B]'
                }`}
              >
                {isAdmin ? (
                  <Lock className="w-4 h-4 text-[#E0A92E] shrink-0" />
                ) : (
                  <ClipboardList className="w-4 h-4 text-[#60BB46] shrink-0" />
                )}
                <span>{isAdmin ? 'Admin Orders' : 'My Orders'}</span>
              </button>

              <div className="flex items-center gap-2 rounded-lg border border-[#334155] bg-[#141821] px-3 py-2 text-sm text-white whitespace-nowrap shrink-0">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#60BB46] text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate font-medium">{user.name}</span>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="ml-0.5 text-[#E2E8F0] hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex items-center gap-2 rounded-lg border border-[#334155] bg-[#141821] hover:bg-[#1E293B] px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E]"
            >
              <GoogleGlyph />
              <span>Continue with Google</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBuyNow}
            className="rounded-lg bg-[#D32F2F] hover:bg-[#B71C1C] px-5 py-2.5 text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0 shadow-[0_0_20px_rgba(211,47,47,0.3)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A92E]"
          >
            Buy Now
          </button>
        </div>

        {/* Mobile / Tablet Menu Toggle */}
        <div className="flex xl:hidden items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBuyNow}
            className="lg:hidden rounded-lg bg-[#D32F2F] hover:bg-[#B71C1C] px-4 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buy Now
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#334155] bg-[#141821] text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Dropdown Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-white/10 bg-[#0B0D12] px-4 sm:px-8 py-4 space-y-3">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#E2E8F0] hover:bg-[#141821] hover:text-white transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenOrders();
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold cursor-pointer ${
                    isAdmin
                      ? 'border-[#E0A92E]/70 bg-[#E0A92E]/15 text-[#FDE68A]'
                      : 'border-[#334155] bg-[#141821] text-white'
                  }`}
                >
                  {isAdmin ? (
                    <Lock className="w-4 h-4 text-[#E0A92E]" />
                  ) : (
                    <ClipboardList className="w-4 h-4 text-[#60BB46]" />
                  )}
                  <span>{isAdmin ? 'Admin Orders' : 'My Orders'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#334155] bg-[#141821] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out ({user.name})</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenLogin();
                }}
                className="flex items-center justify-center gap-2 rounded-lg border border-[#334155] bg-[#141821] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                <GoogleGlyph />
                <span>Continue with Google</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.5 7.4l3.2 2.3C7.6 7.5 9.6 6 12 6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4c-3.7 0-6.9 2.1-8.5 5z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.6c2.6 0 4.9-.9 6.5-2.4l-3-2.5c-.8.6-1.9 1-3.5 1-2.6 0-4.9-1.8-5.7-4.2l-3.2 2.5c1.6 3.3 5 5.6 8.9 5.6z"
      />
      <path
        fill="#4285F4"
        d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2 2.9l3 2.5c1.8-1.6 2.7-4 2.7-7.7z"
      />
    </svg>
  );
}
