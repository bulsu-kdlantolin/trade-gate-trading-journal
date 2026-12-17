import React, { lazy, Suspense, useEffect } from 'react';
import { AuthScreen } from './components/auth/AuthScreen';
import { useAuth } from './context/AuthContext';

const LandingPage = lazy(() => import('./components/landing/LandingPage'));
const JournalApp = lazy(() => import('./App'));

const JournalRoute: React.FC = () => {
  const { user, isLoading, isCloudConfigured, isPasswordRecovery } = useAuth();
  if (isCloudConfigured && isLoading) return <main className="route-loading" role="status">Restoring your secure session…</main>;
  if (isCloudConfigured && isPasswordRecovery) return <AuthScreen isPasswordRecovery />;
  if (isCloudConfigured && !user) return <AuthScreen />;
  return <JournalApp />;
};

const RouteApp: React.FC = () => {
  const isLandingPage = window.location.pathname === '/';
  const Page = isLandingPage ? LandingPage : JournalRoute;

  useEffect(() => {
    document.title = isLandingPage
      ? 'TradeGate Crypto | Trade with a plan'
      : 'TradeGate Crypto | Trading Journal & Execution Terminal';
  }, [isLandingPage]);

  return (
    <Suspense fallback={<main className="route-loading" role="status">Loading TradeGate...</main>}>
      <Page />
    </Suspense>
  );
};

export default RouteApp;
