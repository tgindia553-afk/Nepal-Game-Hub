import { useEffect, useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { X, ShieldCheck, Loader2 } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { SnowCap } from './FestiveDecor';

interface GoogleLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignedIn: () => void;
  reasonMessage?: string;
}

export function GoogleLoginModal({
  isOpen,
  onClose,
  onSignedIn,
  reasonMessage,
}: GoogleLoginModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
      onSignedIn();
      onClose();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing login.');
      } else if (code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setError('Could not complete Google Sign-In. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#334155] bg-[#141821] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <SnowCap className="absolute top-0 left-0 right-0" />
        <div className="p-6 pt-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="google-modal-title" className="text-xl font-bold text-white">
                Continue with Google
              </h2>
              <p className="mt-1.5 text-sm text-[#E2E8F0]">
                {reasonMessage ??
                  'Sign in securely with your Google account to place your GTA V Offline order and track delivery status.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close login modal"
              className="rounded-lg p-1.5 text-[#E2E8F0] hover:bg-[#1E293B] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-6 space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 rounded-xl border border-[#334155] bg-white hover:bg-[#F1F5F9] disabled:opacity-70 px-5 py-3.5 text-sm font-bold text-[#0B0D12] transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#0B0D12]" />
                  <span>Signing in with Google…</span>
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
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
                  <span>Sign in with Google</span>
                </>
              )}
            </button>

            {error && (
              <p className="text-sm font-medium text-[#FCA5A5] text-center" role="alert">
                {error}
              </p>
            )}
          </div>

          <p className="mt-5 flex items-start gap-2 text-xs text-[#E2E8F0]/80 leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#60BB46] mt-0.5" />
            <span>
              Your orders are protected with private database rules. Only you and the store owner
              can view your order details.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
