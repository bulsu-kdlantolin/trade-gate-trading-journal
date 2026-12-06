import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, BarChart3, BookOpen, ShieldCheck, Scale } from 'lucide-react';
import { DEFAULT_CRYPTO_STRATEGIES } from '../../types/strategy';
import { TradeGateLogo } from '../common/TradeGateLogo';
import './landing.css';

const sampleStrategy = DEFAULT_CRYPTO_STRATEGIES[0];
const ProductGatePreview = lazy(() =>
  import('../terminal/PreTradeGate').then((module) => ({ default: module.PreTradeGate }))
);

const LandingPage: React.FC = () => {
  const [showProductPreview, setShowProductPreview] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 901px)');
    const updatePreview = () => setShowProductPreview(query.matches);
    updatePreview();
    query.addEventListener('change', updatePreview);
    return () => query.removeEventListener('change', updatePreview);
  }, []);

  return (
    <div className="landing">
    <header className="landing-nav">
      <a className="landing-brand" href="/" aria-label="TradeGate home">
        <TradeGateLogo size="md" variant="full" showBadge={false} />
      </a>
      <nav aria-label="Main navigation" className="landing-links">
        <a href="#gate">The gate</a>
        <a href="#journal">The journal</a>
      </nav>
      <a className="landing-nav-action" href="/app">Open journal <ArrowUpRight aria-hidden="true" /></a>
    </header>

    <main>
    <section className="landing-hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">Every trade starts at the gate.</h1>
        <p>Set the rules. Size the risk. Log only when the setup passes.</p>
        <div className="hero-actions">
          <a className="landing-button" href="/app">Open the journal <ArrowUpRight aria-hidden="true" /></a>
          <a className="landing-text-link" href="#gate">See the gate <ArrowDown aria-hidden="true" /></a>
        </div>
      </div>

      <figure className="hero-product">
        <figcaption className="product-caption">
          <span>Pre-trade gate</span>
          <span className="caption-state">Gate locked until required rules pass</span>
        </figcaption>
        <div
          className="product-preview"
          aria-hidden="true"
          ref={(node) => { if (node) node.inert = true; }}
        >
          {showProductPreview && (
            <Suspense fallback={null}>
              <div className="preview-scale">
                <ProductGatePreview
                  strategy={sampleStrategy}
                  liveBalance={sampleStrategy.accountBalance}
                  onTradeLogged={async () => undefined}
                  onNavigateToProfiles={() => undefined}
                  isActive={false}
                />
              </div>
            </Suspense>
          )}
        </div>
        <div className="product-phone-summary">
          <p>Review the setup rules and risk before recording an entry.</p>
        </div>
        <p className="sr-only">The starter gate shows strategy rules and risk sizing before a journal entry is recorded.</p>
      </figure>
      <p className="hero-note">A sample view of the gate using TradeGate’s starter playbook.</p>
    </section>

    <section className="gate-section" id="gate" aria-labelledby="gate-title">
      <div className="section-intro">
        <h2 id="gate-title">An entry has to earn its place.</h2>
        <p>TradeGate puts your own checklist in front of the log, while the decision is still yours to make.</p>
      </div>
      <div className="gate-rows">
        <article className="gate-row">
          <ShieldCheck aria-hidden="true" />
          <h3>Check the setup</h3>
          <p>Keep required rules and confluence criteria beside the trade you are considering.</p>
        </article>
        <article className="gate-row">
          <Scale aria-hidden="true" />
          <h3>Know the risk</h3>
          <p>Use the entry, invalidation, account balance, and risk settings to size the position.</p>
        </article>
        <article className="gate-row">
          <BookOpen aria-hidden="true" />
          <h3>Keep the record</h3>
          <p>Save the setup, execution, result, and notes in the journal for that strategy.</p>
        </article>
      </div>
    </section>

    <section className="journal-section" id="journal" aria-labelledby="journal-title">
      <div className="journal-copy">
        <h2 id="journal-title">Read the record behind the result.</h2>
        <p>Review trades by strategy through the ledger and analytics. Your journal stays in your browser.</p>
        <a className="landing-text-link" href="/app">Go to your journal <ArrowUpRight aria-hidden="true" /></a>
      </div>
      <ul className="journal-views" aria-label="Journal areas">
        <li><BookOpen aria-hidden="true" /><span>Trade ledger</span><b>Entries, exits, notes</b></li>
        <li><BarChart3 aria-hidden="true" /><span>Performance</span><b>Results by playbook</b></li>
      </ul>
    </section>
    </main>

    <footer className="landing-footer">
      <a className="landing-brand" href="/" aria-label="TradeGate home">
        <TradeGateLogo size="sm" variant="full" showBadge={false} />
      </a>
      <p>Trade with a plan. Keep the record.</p>
      <a href="/app">Open the journal <ArrowUpRight aria-hidden="true" /></a>
    </footer>
    </div>
  );
};

export default LandingPage;
