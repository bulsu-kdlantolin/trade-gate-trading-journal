import React, { lazy, Suspense, useEffect } from 'react';

const LandingPage = lazy(() => import('./components/landing/LandingPage'));
const JournalApp = lazy(() => import('./App'));

const RouteApp: React.FC = () => {
  const isLandingPage = window.location.pathname === '/';
  const Page = isLandingPage ? LandingPage : JournalApp;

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
