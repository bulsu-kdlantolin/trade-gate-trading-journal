import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  CircleDollarSign,
  Database,
  Gauge,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  TrendingUp,
} from 'lucide-react';
import { TradeGateLogo } from '../common/TradeGateLogo';
import { AudioToggleButton } from '../layout/AudioToggleButton';
import { ThemeToggleButton } from '../layout/ThemeToggleButton';
import { PreTradeChecklistPanel } from '../terminal/PreTradeChecklistPanel';
import { DEFAULT_CRYPTO_STRATEGIES } from '../../types/strategy';
import type { MarginType } from '../../types/trade';
import { CryptoIcon } from '../common/CryptoIcon';
import { calculateFuturesMetrics } from '../../utils/cryptoMath';
import {
  playCheckboxTick,
  playDangerAction,
  playGateLockSound,
  playGateUnlockSound,
  playMicroTick,
  playTabSwitch,
} from '../../utils/audioTelemetry';
import './landing.css';

const demoStrategy = DEFAULT_CRYPTO_STRATEGIES[0];
const demoAccountBalance = 10000;
const formatMoney = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const steps = [
  {
    title: 'Pass the Gate',
    description: 'Clear mandatory rules and score optional confluences to earn an A+ to C setup grade.',
    icon: ShieldCheck,
  },
  {
    title: 'Size the Risk',
    description: 'Set entry, stop, target, and leverage. See margin, notional size, and liquidation estimates before you act.',
    icon: Gauge,
  },
  {
    title: 'Audit the Record',
    description: 'Tag the session and any discipline leaks so your journal shows what happened and why.',
    icon: BarChart3,
  },
];

const sampleTrades = [
  { asset: 'BTCUSDT.P', symbol: 'BTC', mode: 'PERP', leverage: '20x', direction: 'Long', grade: 'A+', r: '+2.65R', session: 'London', discipline: 'Disciplined' },
  { asset: 'SOLUSDT.P', symbol: 'SOL', mode: 'PERP', leverage: '10x', direction: 'Short', grade: 'A', r: '+2.10R', session: 'NY AM', discipline: 'Disciplined' },
  { asset: 'ETHUSDT', symbol: 'ETH', mode: 'SPOT', leverage: '1x', direction: 'Long', grade: 'C', r: '-1.00R', session: 'Asia', discipline: 'FOMO · Chased Price' },
];

const gradeRows = [
  { grade: 'A+', rate: 74, tone: 'positive' },
  { grade: 'A', rate: 61, tone: 'positive' },
  { grade: 'B', rate: 48, tone: 'grade-b-tone' },
  { grade: 'C', rate: 22, tone: 'negative' },
];

const sessionRows = [
  { session: 'London', result: '+14.2R', tone: 'positive' },
  { session: 'NY AM', result: '+9.8R', tone: 'positive' },
  { session: 'NY PM', result: '+2.1R', tone: 'positive' },
  { session: 'Asia', result: '-3.4R', tone: 'negative' },
];

const leaks = [
  { name: 'Moved SL', result: '-420.00 USDT', detail: '3 trades' },
  { name: 'FOMO / Chased Price', result: '-315.50 USDT', detail: '2 trades' },
  { name: 'Early Exit', result: '-180.00 USDT', detail: 'left on table' },
];

const LandingPage: React.FC = () => {
  const [checkedRules, setCheckedRules] = useState<Record<string, boolean>>({});
  const [activeStep, setActiveStep] = useState(0);
  const [activeNavSection, setActiveNavSection] = useState('gate');
  const [direction, setDirection] = useState<'Long' | 'Short'>('Long');
  const [marginType, setMarginType] = useState<MarginType>('Cross');
  const [entryPrice, setEntryPrice] = useState('46100');
  const [stopLossPrice, setStopLossPrice] = useState('45640');
  const [takeProfitPrice, setTakeProfitPrice] = useState('47250');
  const [riskPercentage, setRiskPercentage] = useState('1');
  const [leverage, setLeverage] = useState('20');

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.landing');
    const revealTargets = root?.querySelectorAll<HTMLElement>('[data-reveal]');

    if (
      !root ||
      !revealTargets?.length ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -6% 0px',
    });

    revealTargets.forEach((target) => observer.observe(target));
    root.classList.add('landing-reveal-ready');

    return () => {
      observer.disconnect();
      root.classList.remove('landing-reveal-ready');
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>('.landing');
    const nav = root?.querySelector<HTMLElement>('.landing-nav');
    const indicator = nav?.querySelector<HTMLElement>('.landing-nav-indicator');
    const activeLink = nav?.querySelector<HTMLAnchorElement>(`a[href="#${activeNavSection}"]`);
    if (!nav || !indicator || !activeLink) return;

    const updateIndicator = () => {
      const navBounds = nav.getBoundingClientRect();
      const textNode = Array.from(activeLink.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
      const textRange = textNode ? document.createRange() : null;
      if (textNode && textRange) textRange.selectNodeContents(textNode);
      const labelBounds = textRange?.getBoundingClientRect() ?? activeLink.getBoundingClientRect();

      indicator.style.width = `${labelBounds.width}px`;
      indicator.style.top = `${labelBounds.bottom - navBounds.top + 7}px`;
      indicator.style.transform = `translateX(${labelBounds.left - navBounds.left}px)`;
    };

    updateIndicator();
    let isMounted = true;
    document.fonts?.ready.then(() => {
      if (isMounted) updateIndicator();
    });
    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(nav);
    requestAnimationFrame(() => indicator.classList.add('is-positioned'));
    window.addEventListener('resize', updateIndicator);
    return () => {
      isMounted = false;
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeNavSection]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.landing');
    const nav = root?.querySelector<HTMLElement>('.landing-nav');
    if (!root || !nav) return;

    const sectionIds = ['gate', 'risk-engine', 'analytics', 'local-first'];
    let frame = 0;

    const updateActiveSection = () => {
      frame = 0;
      const activationLine = nav.getBoundingClientRect().bottom + 36;
      let currentSection = sectionIds[0];

      sectionIds.forEach((id) => {
        const section = root.querySelector<HTMLElement>(`#${id}`);
        if (section && section.getBoundingClientRect().top <= activationLine) {
          currentSection = id;
        }
      });

      setActiveNavSection((previousSection) => previousSection === currentSection ? previousSection : currentSection);
    };

    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateActiveSection);
    };

    root.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    updateActiveSection();

    return () => {
      root.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const riskMetrics = calculateFuturesMetrics({
    accountBalance: demoAccountBalance,
    riskPercentage: Number(riskPercentage) || 0,
    entryPrice: Number(entryPrice) || 0,
    stopLossPrice: Number(stopLossPrice) || 0,
    takeProfitPrice: Number(takeProfitPrice) || 0,
    leverage: Number(leverage) || 1,
    direction,
    marginType,
  });
  const entryValue = Number(entryPrice) || 0;
  const targetValue = Number(takeProfitPrice) || 0;
  const targetIsAligned = direction === 'Long' ? targetValue > entryValue : targetValue < entryValue;
  const isSizingValid = riskMetrics.isValid && targetIsAligned;
  const sizingError = riskMetrics.isValid
    ? `Take profit must be ${direction === 'Long' ? 'above' : 'below'} entry for a ${direction.toLowerCase()} setup.`
    : riskMetrics.errorMessage;

  const mandatoryRules = demoStrategy.rules.filter((rule) => rule.type === 'Mandatory');
  const uncheckedMandatoryRules = mandatoryRules.filter((rule) => !checkedRules[rule.id]).map((rule) => rule.label);
  const mandatoryTotal = mandatoryRules.length;
  const mandatoryCleared = mandatoryTotal - uncheckedMandatoryRules.length;
  const isGateOpen = uncheckedMandatoryRules.length === 0;
  const confluenceScore = demoStrategy.rules
    .filter((rule) => rule.type === 'Confluence' && checkedRules[rule.id])
    .reduce((score, rule) => score + rule.weight, 0);
  const maxConfluenceScore = demoStrategy.rules
    .filter((rule) => rule.type === 'Confluence')
    .reduce((score, rule) => score + rule.weight, 0);
  const grade = !isGateOpen
    ? 'C'
    : confluenceScore >= demoStrategy.minConfluenceForGradeA
      ? 'A+'
      : confluenceScore >= demoStrategy.minConfluenceForGradeB
        ? 'A'
        : 'B';
  const allRulesChecked = demoStrategy.rules.every((rule) => !!checkedRules[rule.id]);

  const activeStepDescription = steps[activeStep].description;

  const toggleRule = (id: string) => {
    const wasChecked = !!checkedRules[id];
    const nextCheckedRules = { ...checkedRules, [id]: !wasChecked };
    const wasGateOpen = mandatoryRules.every((rule) => !!checkedRules[rule.id]);
    const willGateOpen = mandatoryRules.every((rule) => !!nextCheckedRules[rule.id]);

    playCheckboxTick();
    if (!wasGateOpen && willGateOpen) playGateUnlockSound();
    if (wasGateOpen && !willGateOpen) playGateLockSound();
    setCheckedRules(nextCheckedRules);
  };

  const toggleAllRules = () => {
    if (allRulesChecked) {
      playDangerAction();
      setCheckedRules({});
      return;
    }

    playGateUnlockSound();
    setCheckedRules(Object.fromEntries(demoStrategy.rules.map((rule) => [rule.id, true])));
  };

  const goToSizing = () => {
    playTabSwitch();
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    document.getElementById('risk-engine')?.scrollIntoView({ behavior, block: 'start' });
    setActiveStep(1);
  };

  const toggleDirection = () => {
    const entry = entryValue;
    const stopDistance = Math.abs(entry - (Number(stopLossPrice) || 0)) || 460;
    const targetDistance = Math.abs((Number(takeProfitPrice) || 0) - entry) || 1150;
    const nextDirection = direction === 'Long' ? 'Short' : 'Long';

    setDirection(nextDirection);
    setStopLossPrice((entry + (nextDirection === 'Long' ? -stopDistance : stopDistance)).toFixed(2));
    setTakeProfitPrice((entry + (nextDirection === 'Long' ? targetDistance : -targetDistance)).toFixed(2));
    playTabSwitch();
  };

  return (
    <div className="landing" role="region" aria-label="TradeGate landing page" tabIndex={0}>
      <header className="landing-nav">
        <a className="landing-brand" href="/" aria-label="TradeGate home">
          <TradeGateLogo size="md" variant="full" showBadge />
        </a>
        <nav aria-label="Main navigation" className="landing-links">
          <a href="#gate" onClick={playMicroTick} aria-current={activeNavSection === 'gate' ? 'location' : undefined}>The Gate</a>
          <a href="#risk-engine" onClick={playMicroTick} aria-current={activeNavSection === 'risk-engine' ? 'location' : undefined}>Risk Engine</a>
          <a href="#analytics" onClick={playMicroTick} aria-current={activeNavSection === 'analytics' ? 'location' : undefined}>Analytics</a>
          <a href="#local-first" onClick={playMicroTick} aria-current={activeNavSection === 'local-first' ? 'location' : undefined}>Cloud Sync</a>
        </nav>
        <span className="landing-nav-indicator" aria-hidden="true" />
        <div className="landing-nav-controls" role="group" aria-label="Display and sound settings">
          <AudioToggleButton />
          <ThemeToggleButton />
        </div>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="hero-title">
          <div className="hero-copy" data-reveal="rise">
            <h1 id="hero-title">Every trade starts at the gate.</h1>
            <p className="hero-subtitle">Enforce your strategy rules before you risk capital. Size positions with precision, grade every setup, and keep your journal synced securely to your account.</p>
            <div className="hero-actions">
              <a className="landing-button" href="/app" onClick={playMicroTick}>Open the journal <ArrowUpRight aria-hidden="true" /></a>
            </div>
            <div className="trust-line" role="list" aria-label="Privacy and export features">
              <span role="listitem">Private account data</span><i aria-hidden="true" />
              <span role="listitem">Sync across devices</span><i aria-hidden="true" />
              <span role="listitem">Export JSON / CSV</span>
            </div>
          </div>

          <section className="gate-demo" id="gate" aria-label="Interactive sample pre-trade discipline gate" data-reveal="rise" data-reveal-delay="1">
            <PreTradeChecklistPanel
              strategy={demoStrategy}
              checkedRules={checkedRules}
              mandatoryPassed={isGateOpen}
              totalMandatoryCount={mandatoryTotal}
              checkedMandatoryCount={mandatoryCleared}
              uncheckedMandatoryRules={uncheckedMandatoryRules}
              confluenceScore={confluenceScore}
              maxConfluenceScore={maxConfluenceScore}
              setupGrade={grade}
              allRulesChecked={allRulesChecked}
              onToggleRule={toggleRule}
              onToggleAllRules={toggleAllRules}
              onUnlock={goToSizing}
              preview
            />
            <p className="demo-disclaimer">Interactive sample · your actual rules are yours to configure</p>
          </section>
        </section>

        <section className="workflow-section section-shell" id="risk-engine" aria-labelledby="workflow-title">
          <div className="section-heading split-heading" data-reveal="rise">
            <h2 id="workflow-title">An entry has to earn its place.</h2>
            <p>TradeGate puts your own invalidation checklist in front of the order log, then calculates position sizing before you execute.</p>
          </div>
          <div className="workflow-grid">
            <div className="step-list" role="group" aria-label="TradeGate workflow">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <button
                    type="button"
                    className={`workflow-step ${activeStep === index ? 'active' : ''}`}
                    key={step.title}
                    aria-pressed={activeStep === index}
                    onClick={() => {
                      if (activeStep !== index) playTabSwitch();
                      setActiveStep(index);
                    }}
                  >
                    <span className="step-number">0{index + 1}</span>
                    <span className="step-icon"><Icon aria-hidden="true" /></span>
                    <span className="step-copy"><strong>{step.title}</strong><small>{step.description}</small></span>
                    <ChevronRight className="step-arrow" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <section className="sizing-card panel" aria-labelledby="sizing-title" data-reveal="rise" data-reveal-delay="2">
              <div className="sizing-topline">
                <div>
                  <span className="sample-tag">Sample</span>
                  <h3 id="sizing-title">Position sizing</h3>
                </div>
                <span className="mode-chip">PERP</span>
              </div>
              <p className="sizing-context">{activeStepDescription}</p>
              <div className="pair-line">
                <CryptoIcon symbol="BTC" size="lg" className="shrink-0" />
                <div className="pair-name"><strong>BTCUSDT.P</strong><span>Bitcoin / Tether</span></div>
                <strong className="pair-price">${formatMoney.format(Number(entryPrice) || 0)}</strong>
              </div>
              <div className="position-controls">
                <button
                  className={`direction-chip ${direction === 'Long' ? 'is-long' : 'is-short'}`}
                  type="button"
                  onClick={toggleDirection}
                  aria-pressed={direction === 'Long'}
                  aria-label={`Switch to ${direction === 'Long' ? 'Short' : 'Long'}`}
                >
                  {direction === 'Long' ? <TrendingUp aria-hidden="true" /> : <ArrowDownRight aria-hidden="true" />}
                  {direction}
                </button>
                <button
                  className="control-chip margin-chip"
                  type="button"
                  aria-label={`Margin mode: ${marginType}`}
                  aria-pressed={marginType === 'Isolated'}
                  title={`Switch to ${marginType === 'Cross' ? 'Isolated' : 'Cross'} Margin`}
                  onClick={() => {
                    setMarginType((current) => current === 'Cross' ? 'Isolated' : 'Cross');
                    playMicroTick();
                  }}
                >
                  {marginType} Margin
                </button>
                <label className="control-chip leverage-chip">
                  <span className="sr-only">Leverage</span>
                  <input
                    aria-label="Leverage multiplier"
                    type="number"
                    min="1"
                    max="125"
                    step="1"
                    value={leverage}
                    onChange={(event) => {
                      if (event.target.value === '') {
                        setLeverage('');
                        return;
                      }
                      const nextLeverage = Number.parseInt(event.target.value, 10);
                      setLeverage(String(Number.isFinite(nextLeverage) ? Math.min(125, Math.max(1, nextLeverage)) : 1));
                    }}
                    onBlur={() => {
                      const currentLeverage = Number.parseInt(leverage, 10);
                      setLeverage(String(Number.isFinite(currentLeverage) ? Math.min(125, Math.max(1, currentLeverage)) : 1));
                    }}
                  />
                  <span aria-hidden="true">×</span>
                  <SlidersHorizontal aria-hidden="true" />
                </label>
              </div>
              <div className="input-grid">
                <label className="sample-input">
                  <span>Entry · USDT</span>
                  <input aria-label="Entry price in USDT" type="number" min="0" step="any" value={entryPrice} onChange={(event) => setEntryPrice(event.target.value)} />
                </label>
                <label className="sample-input">
                  <span>Stop loss · USDT</span>
                  <input aria-label="Stop loss price in USDT" type="number" min="0" step="any" value={stopLossPrice} onChange={(event) => setStopLossPrice(event.target.value)} />
                </label>
                <label className="sample-input">
                  <span>Take profit · USDT</span>
                  <input aria-label="Take profit price in USDT" type="number" min="0" step="any" value={takeProfitPrice} onChange={(event) => setTakeProfitPrice(event.target.value)} />
                </label>
                <label className="sample-input">
                  <span>Risk · %</span>
                  <input aria-label="Risk percentage" type="number" min="0" max="100" step="0.1" value={riskPercentage} onChange={(event) => setRiskPercentage(event.target.value)} />
                </label>
              </div>
              <div className="telemetry-grid">
                <div><span>Margin required</span><strong>{isSizingValid ? formatMoney.format(riskMetrics.marginRequiredDollar) : '—'} <i>USDT</i></strong></div>
                <div><span>Risk amount</span><strong>{isSizingValid ? formatMoney.format(riskMetrics.riskAmountDollar) : '—'} <i>USDT</i></strong></div>
                <div><span>Target R:R</span><strong className={isSizingValid ? 'positive' : ''}>{isSizingValid ? `${riskMetrics.targetRiskReward.toFixed(2)}R` : '—'}</strong></div>
                <div><span>Est. liquidation</span><strong>{isSizingValid ? formatMoney.format(riskMetrics.estLiquidationPrice) : '—'} <i>USDT</i></strong></div>
                <div className="notional-row"><span>Notional size</span><strong>{isSizingValid ? <>{formatMoney.format(riskMetrics.notionalPositionDollar)} <i>USDT · {riskMetrics.positionSizeTokens.toFixed(4)} BTC</i></> : '—'}</strong></div>
              </div>
              <p className={`sample-note ${isSizingValid ? '' : 'negative'}`} role="status" aria-live="polite">
                {isSizingValid ? 'Illustrative sizing on a $10,000 balance · values update as you adjust the plan.' : sizingError}
              </p>
            </section>
          </div>
        </section>

        <section className="analytics-section section-shell" id="analytics" aria-labelledby="analytics-title">
          <div className="section-heading analytics-heading" data-reveal="rise">
            <div><h2 id="analytics-title">Read the record behind the result.</h2></div>
            <p>Filter performance by strategy profile, setup grade, session killzone, and discipline errors.</p>
          </div>

          <div className="analytics-grid">
            <section className="ledger-card panel" aria-labelledby="ledger-title" data-reveal="rise">
              <div className="card-heading">
                <h3 id="ledger-title">Execution ledger</h3>
                <span className="sample-tag">Illustrative sample</span>
              </div>
              <div className="ledger-table-wrap">
                <table className="ledger-table">
                  <thead><tr><th>Asset</th><th>Mode</th><th>Lev</th><th>Dir</th><th>Grade</th><th>R-multiple</th><th>Session</th><th>Discipline</th></tr></thead>
                  <tbody>
                    {sampleTrades.map((trade) => (
                      <tr key={trade.asset}>
                        <td className="mono asset-cell">
                          <span className="asset-cell-content">
                            <CryptoIcon symbol={trade.symbol} size="xs" />
                            <span>{trade.asset}</span>
                          </span>
                        </td>
                        <td><span className="table-mode">{trade.mode}</span></td>
                        <td className="mono">{trade.leverage}</td>
                        <td className={trade.direction === 'Long' ? 'positive' : 'negative'}>{trade.direction === 'Long' ? <TrendingUp className="table-direction-icon" aria-hidden="true" /> : <ArrowDownRight className="table-direction-icon" aria-hidden="true" />} {trade.direction}</td>
                        <td><span className={`table-grade grade-${trade.grade.toLowerCase().replace('+', 'plus')}`}>{trade.grade}</span></td>
                        <td className={`mono ${trade.r.startsWith('+') ? 'positive' : 'negative'}`}>{trade.r}</td>
                        <td>{trade.session}</td>
                        <td className={trade.discipline === 'Disciplined' ? 'positive' : 'negative'}>{trade.discipline === 'Disciplined' ? <Check className="table-state-icon" aria-hidden="true" /> : <AlertTriangle className="table-state-icon" aria-hidden="true" />} {trade.discipline}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="grade-session-card panel" aria-label="Sample setup grade and session performance" data-reveal="rise" data-reveal-delay="1">
              <div className="mini-analytics">
                <div className="card-heading compact-heading"><h3>Setup grade win rates</h3></div>
                <div className="grade-bars">
                  {gradeRows.map((row) => <div className="grade-bar-row" key={row.grade}>
                    <strong className={`grade-text ${row.tone}`}>{row.grade}</strong><span className="bar-track"><i className={row.tone} style={{ width: `${row.rate}%` }} /></span><b className="mono">{row.rate}%</b>
                  </div>)}
                </div>
              </div>
              <div className="mini-analytics session-performance">
                <div className="card-heading compact-heading"><h3>Session performance</h3></div>
                <div className="session-list">
                  {sessionRows.map((row) => <div key={row.session}><span>{row.session}</span><strong className={`mono ${row.tone}`}>{row.result}</strong></div>)}
                </div>
              </div>
              <p className="sample-note">Example figures · your results come from your own journal.</p>
            </section>

            <section className="leak-card panel" aria-labelledby="leak-title" data-reveal="rise" data-reveal-delay="2">
              <div className="card-heading">
                <h3 id="leak-title">Where the plan broke</h3>
                <span className="leak-mark"><ArrowDownRight aria-hidden="true" /></span>
              </div>
              <p className="leak-intro">Make the cost of unforced errors visible.</p>
              <div className="leak-list">
                {leaks.map((leak) => <div className="leak-row" key={leak.name}>
                  <div><strong>{leak.name}</strong><span>{leak.detail}</span></div><b className="mono negative">{leak.result}</b>
                </div>)}
              </div>
              <span className="sample-note">Illustrative sample · not account performance</span>
            </section>
          </div>
        </section>

        <section className="local-section section-shell" id="local-first" aria-label="Strategy profiles and local-first features">
          <div className="local-intro" data-reveal="rise"><h2>One workspace.<br />Your rules.</h2></div>
          <div className="local-pillar" data-reveal="rise" data-reveal-delay="1">
            <Target aria-hidden="true" />
            <h3>Isolated strategy profiles</h3>
            <p>Keep PERPS and SPOT balances, checklists, and risk rules separate for each playbook.</p>
          </div>
          <div className="local-pillar" data-reveal="rise" data-reveal-delay="2">
            <CircleDollarSign aria-hidden="true" />
            <h3>Multi-currency &amp; killzones</h3>
            <p>Work in USDT, BTC, ETH, SOL, USD, or PHP with session windows that match your schedule.</p>
          </div>
          <div className="local-pillar" data-reveal="rise" data-reveal-delay="3">
            <Database aria-hidden="true" />
            <h3>Your journal, wherever you trade</h3>
            <p>Your private account keeps strategies and records in sync across devices. Export a JSON backup or CSV ledger whenever you need a portable copy.</p>
          </div>
        </section>

        <section className="closing-section section-shell" aria-labelledby="closing-title">
          <div className="closing-banner" data-reveal="rise">
            <h2 id="closing-title">Trade with a plan.<br />Keep the record.</h2>
            <p className="closing-copy">Open your workspace in the browser with the starter ICT playbook ready to explore.</p>
            <a className="landing-button" href="/app" onClick={playMicroTick}>Open the journal <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </section>
      </main>

      <footer className="landing-footer" data-reveal="rise">
        <a className="footer-brand" href="/" aria-label="TradeGate home"><TradeGateLogo size="sm" variant="mark-only" /><strong>TG <span>TradeGate</span> <i>CRYPTO</i></strong></a>
        <p>Local-first trading discipline &amp; ledger.</p>
        <a href="/app" onClick={playMicroTick}>Open journal <ArrowUpRight aria-hidden="true" /></a>
      </footer>
    </div>
  );
};

export default LandingPage;
