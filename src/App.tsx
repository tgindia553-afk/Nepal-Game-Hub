import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth, isVerifiedOwnerAdmin } from './lib/firebase';
import { CustomerOrderForm, LocalUser, OrderConfirmation, SetupPlanId } from './types/store';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { Navbar } from './components/Navbar';
import { PineGarland } from './components/FestiveDecor';
import { HeroSection } from './components/HeroSection';
import { PricingSection } from './components/PricingSection';
import { HowToBuySection } from './components/HowToBuySection';
import { PaymentSection } from './components/PaymentSection';
import { FaqSection, Footer } from './components/FaqAndFooter';
import { GoogleLoginModal } from './components/GoogleLoginModal';
import { OrdersDashboardModal } from './components/AdminOrdersModal';

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginReason, setLoginReason] = useState<string | undefined>(undefined);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  const [orderForm, setOrderForm] = useState<CustomerOrderForm>({
    fullName: '',
    email: '',
    whatsapp: '',
    planId: 'standard',
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setFirebaseUser(nextUser);
      if (nextUser) {
        setOrderForm((prev) => ({
          ...prev,
          fullName: prev.fullName || nextUser.displayName || '',
          email: prev.email || nextUser.email || '',
        }));
      }
    });
    return unsubscribe;
  }, []);

  const isAdmin = isVerifiedOwnerAdmin(firebaseUser);

  const localUser: LocalUser | null = firebaseUser
    ? {
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Account',
        email: firebaseUser.email || '',
      }
    : null;

  const scrollToPayment = () => {
    const el = document.getElementById('payment');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenLogin = (reason?: string) => {
    setLoginReason(reason);
    setLoginModalOpen(true);
  };

  const handleSelectPlan = (planId: SetupPlanId) => {
    setOrderForm((prev) => ({ ...prev, planId }));
    setConfirmation(null);
    scrollToPayment();
  };

  const handleUpdateForm = (updates: Partial<CustomerOrderForm>) => {
    setOrderForm((prev) => ({ ...prev, ...updates }));
  };

  const handleLogout = async () => {
    setOrdersModalOpen(false);
    await signOut(auth);
  };

  return (
    <div className="min-h-screen winter-bg text-[#E2E8F0] overflow-x-hidden relative">
      {/* Full-screen gentle canvas snowfall (pointer-events: none; z-index: 5) */}
      <SnowfallCanvas />

      {/* Sticky top navigation bar */}
      <Navbar
        user={localUser}
        isAdmin={isAdmin}
        onOpenLogin={() => handleOpenLogin()}
        onOpenOrders={() => setOrdersModalOpen(true)}
        onLogout={() => void handleLogout()}
        onBuyNow={scrollToPayment}
      />

      {/* Evergreen pine garland directly under sticky navbar */}
      <PineGarland />

      <main className="relative z-10">
        <HeroSection
          onBuyNow={scrollToPayment}
          onOpenLogin={() => handleOpenLogin()}
        />

        <PricingSection
          selectedPlanId={orderForm.planId}
          onSelectPlan={handleSelectPlan}
        />

        <HowToBuySection />

        <PaymentSection
          isAuthenticated={Boolean(firebaseUser)}
          form={orderForm}
          onChangeForm={handleUpdateForm}
          confirmation={confirmation}
          onConfirmOrder={setConfirmation}
          onResetConfirmation={() => setConfirmation(null)}
          onRequireLogin={handleOpenLogin}
        />

        <FaqSection />
      </main>

      <Footer />

      <GoogleLoginModal
        isOpen={loginModalOpen}
        reasonMessage={loginReason}
        onClose={() => setLoginModalOpen(false)}
        onSignedIn={() => {
          setLoginReason(undefined);
        }}
      />

      <OrdersDashboardModal
        isOpen={ordersModalOpen}
        mode={isAdmin ? 'admin' : 'customer'}
        userUid={firebaseUser?.uid ?? null}
        onClose={() => setOrdersModalOpen(false)}
      />
    </div>
  );
}
