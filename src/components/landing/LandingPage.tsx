import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  CircleDollarSign,
  Database,
  Gauge,
  LockKeyhole,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { TradeGateLogo } from '../common/TradeGateLogo';
import { AudioToggleButton } from '../layout/AudioToggleButton';
import {
  playCheckboxTick,
  playGateLockSound,
  playGateUnlockSound,
  playMicroTick,
  playTabSwitch,
} from '../../utils/audioTelemetry';
import './landing.css';

const gateRules = [
  { id: 'bias', category: 'HTF Bias', label: 'HTF Liquidity Swept (Daily / 4H)', required: true, points: 0 },
  { id: 'mss', category: 'Execution', label: '15m MSS with Displacement', required: true, points: 0 },
  { id: 'fvg', category: 'Execution', label: '5m FVG / OTE 0.62–0.79 Fib Retest', required: false, points: 2 },
  { id: 'cvd', category: 'Market Context', label: 'CVD / Funding Rate Alignment', required: false, points: 2 },
  { id: 'target', category: 'Risk', label: 'Minimum 2.0R Target Cleared', required: false, points: 2 },
];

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
  { asset: 'BTCUSDT.P', mode: 'PERP', leverage: '20x', direction: 'Long', grade: 'A+', r: '+2.65R', session: 'London', discipline: 'Disciplined' },
  { asset: 'SOLUSDT.P', mode: 'PERP', leverage: '10x', direction: 'Short', grade: 'A', r: '+2.10R', session: 'NY AM', discipline: 'Disciplined' },
  { asset: 'ETHUSDT', mode: 'SPOT', leverage: '1x', direction: 'Long', grade: 'C', r: '-1.00R', session: 'Asia', discipline: 'FOMO · Chased Price' },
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
  const [checkedRules, setCheckedRules] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState(1);

  const mandatoryTotal = gateRules.filter((rule) => rule.required).length;
  const mandatoryCleared = gateRules.filter((rule) => rule.required && checkedRules.includes(rule.id)).length;
  const confluenceScore = gateRules
    .filter((rule) => !rule.required && checkedRules.includes(rule.id))
    .reduce((score, rule) => score + rule.points, 0);
  const isGateOpen = mandatoryCleared === mandatoryTotal;
  const grade = confluenceScore >= 6 ? 'A+' : confluenceScore >= 4 ? 'A' : confluenceScore >= 2 ? 'B' : 'C';

  const activeStepDescription = steps[activeStep].description;

  const toggleRule = (id: string) => {
    const wasChecked = checkedRules.includes(id);
    const nextCheckedRules = wasChecked
      ? checkedRules.filter((ruleId) => ruleId !== id)
      : [...checkedRules, id];
    const wasGateOpen = gateRules.every((rule) => !rule.required || checkedRules.includes(rule.id));
    const isGateOpen = gateRules.every((rule) => !rule.required || nextCheckedRules.includes(rule.id));

    playCheckboxTick(!wasChecked);
    if (!wasGateOpen && isGateOpen) playGateUnlockSound();
    if (wasGateOpen && !isGateOpen) playGateLockSound();
    setCheckedRules(nextCheckedRules);
  };

  const goToSizing = () => {
    playTabSwitch();
    document.getElementById('risk-engine')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveStep(1);
  };

  return (
    <div className="landing">
      <header className="landing-nav">
        <a className="landing-brand" href="/" aria-label="TradeGate home">
          <TradeGateLogo size="md" variant="full" showBadge />
        </a>
        <nav aria-label="Main navigation" className="landing-links">
          <a href="#gate">The Gate</a>
          <a href="#risk-engine">Risk Engine</a>
          <a href="#analytics">Analytics</a>
          <a href="#local-first">Local-First</a>
        </nav>
        <a className="landing-nav-action" href="/app" onClick={playMicroTick}>Open Journal <ArrowUpRight aria-hidden="true" /></a>
      </header>

      <main>
        <section className="landing-hero animate-view-fade" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-eyebrow"><span />Pre-trade discipline <b>·</b> Perps &amp; spot</p>
            <h1 id="hero-title">Every trade starts at the gate.</h1>
            <p className="hero-subtitle">Enforce your strategy rules before you risk capital. Size positions with precision, grade every setup, and audit the exact cost of breaking discipline—100% local in your browser.</p>
            <div className="hero-actions">
              <a className="landing-button" href="/app" onClick={playMicroTick}>Open the journal <ArrowUpRight aria-hidden="true" /></a>
              <a className="landing-ghost-button" href="#gate" onClick={playMicroTick}>Test the gate <ArrowDown aria-hidden="true" /></a>
            </div>
            <div className="trust-line" aria-label="No account required. Stored locally in your browser. Export JSON and CSV anytime.">
              <span>No account required</span><i />
              <span>Stored locally</span><i />
              <span>Export JSON / CSV</span>
            </div>
          </div>

          <section className="gate-demo panel" id="gate" aria-labelledby="gate-demo-title">
            <header className="demo-header">
              <div className="demo-title-wrap">
                <span className="demo-symbol" aria-hidden="true">ICT</span>
                <div>
                  <h2 id="gate-demo-title">ICT Silver Bullet &amp; Session Liquidity</h2>
                  <span className="demo-subline">Pre-trade discipline gate <b>·</b> <strong>PERPS</strong></span>
                </div>
              </div>
              <div key={grade} className={`grade-pill grade-${grade.toLowerCase().replace('+', 'plus')} animate-badge-pop`} aria-live="polite">
                <span>{grade}</span><small>Setup</small>
              </div>
            </header>

            <div className={`gate-status ${isGateOpen ? 'is-open animate-gate-unlock' : 'is-locked'}`} role="status" aria-live="polite">
              <span className="status-icon">{isGateOpen ? <Check aria-hidden="true" /> : <LockKeyhole aria-hidden="true" />}</span>
              <div className="status-copy">
                <strong>{isGateOpen ? 'Gate Cleared & Unlocked' : 'Gate Locked — Verification Required'}</strong>
                <span>{mandatoryCleared}/{mandatoryTotal} mandatory cleared</span>
              </div>
              <div className="confluence-readout"><small>Confluence</small><strong>{confluenceScore}<i>/6 pts</i></strong></div>
            </div>

            <div className="rule-list" aria-label="Interactive sample checklist">
              {gateRules.map((rule) => {
                const checked = checkedRules.includes(rule.id);
                return (
                  <button
                    className={`rule-row ${checked ? 'is-checked' : ''}`}
                    type="button"
                    key={rule.id}
                    aria-pressed={checked}
                    onClick={() => toggleRule(rule.id)}
                  >
                    <span className={`rule-check ${checked ? 'checked' : ''}`} aria-hidden="true">{checked && <Check className="animate-check-pop" />}</span>
                    <span className="rule-main"><small>{rule.category}</small><strong>{rule.label}</strong></span>
                    <span className={`rule-weight ${rule.required ? 'required' : 'points'}`}>{rule.required ? 'Required' : `+${rule.points} pts`}</span>
                  </button>
                );
              })}
            </div>

            <button className="gate-proceed" type="button" disabled={!isGateOpen} onClick={goToSizing}>
              <span>{isGateOpen ? 'Proceed to Execution Sizing' : 'Complete required checks to proceed'}</span>
              <ArrowRight aria-hidden="true" />
            </button>
            <p className="demo-disclaimer">Interactive sample · your actual rules are yours to configure</p>
          </section>
        </section>

        <section className="workflow-section section-shell" id="risk-engine" aria-labelledby="workflow-title">
          <div className="section-heading split-heading">
            <h2 id="workflow-title">An entry has to earn its place.</h2>
            <p>TradeGate puts your own invalidation checklist in front of the order log, then calculates position sizing before you execute.</p>
          </div>
          <div className="workflow-grid">
            <div className="step-list" aria-label="TradeGate workflow">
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

            <section className="sizing-card panel" aria-labelledby="sizing-title">
              <div className="sizing-topline">
                <div>
                  <span className="eyebrow">Execution sizing <b>·</b> Sample</span>
                  <h3 id="sizing-title">Position sizing</h3>
                </div>
                <span className="mode-chip">PERP</span>
              </div>
              <p className="sizing-context">{activeStepDescription}</p>
              <div className="pair-line">
                <div className="coin-mark">BTC</div>
                <div className="pair-name"><strong>BTCUSDT.P</strong><span>Bitcoin / Tether</span></div>
                <strong className="pair-price">$46,100.00</strong>
              </div>
              <div className="position-controls">
                <span className="direction-chip"><TrendingUp aria-hidden="true" /> Long</span>
                <span className="control-chip">Cross <ChevronRight aria-hidden="true" /></span>
                <span className="control-chip">20× <SlidersHorizontal aria-hidden="true" /></span>
              </div>
              <div className="input-grid">
                <div className="sample-input"><label>Entry</label><strong>46,100.00</strong></div>
                <div className="sample-input"><label>Stop loss</label><strong>45,640.00</strong></div>
                <div className="sample-input"><label>Take profit</label><strong>47,250.00</strong></div>
                <div className="sample-input"><label>Risk</label><strong>1.00%</strong></div>
              </div>
              <div className="telemetry-grid">
                <div><span>Margin required</span><strong>204.47 <i>USDT</i></strong></div>
                <div><span>Risk amount</span><strong>100.00 <i>USDT (1%)</i></strong></div>
                <div><span>Target R:R</span><strong className="positive">2.50R</strong></div>
                <div><span>Est. liquidation</span><strong>43,912.50 <i>USDT</i></strong></div>
                <div className="notional-row"><span>Notional size</span><strong>4,089.36 <i>USDT · 0.0887 BTC</i></strong></div>
              </div>
              <p className="sample-note">Illustrative sizing values for this preview.</p>
            </section>
          </div>
        </section>

        <section className="analytics-section section-shell" id="analytics" aria-labelledby="analytics-title">
          <div className="section-heading analytics-heading">
            <div><span className="eyebrow">Performance &amp; leak audit</span><h2 id="analytics-title">Read the record behind the result.</h2></div>
            <p>Filter performance by strategy profile, setup grade, session killzone, and discipline errors.</p>
          </div>

          <div className="analytics-grid">
            <section className="ledger-card panel" aria-labelledby="ledger-title">
              <div className="card-heading">
                <div><span className="eyebrow">Trade history</span><h3 id="ledger-title">Execution ledger</h3></div>
                <span className="sample-tag">Illustrative sample</span>
              </div>
              <div className="ledger-table-wrap">
                <table className="ledger-table">
                  <thead><tr><th>Asset</th><th>Mode</th><th>Lev</th><th>Dir</th><th>Grade</th><th>R-multiple</th><th>Session</th><th>Discipline</th></tr></thead>
                  <tbody>
                    {sampleTrades.map((trade) => (
                      <tr key={trade.asset}>
                        <td className="mono asset-cell">{trade.asset}</td>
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

            <section className="grade-session-card panel" aria-label="Sample setup grade and session performance">
              <div className="mini-analytics">
                <div className="card-heading compact-heading"><div><span className="eyebrow">Confidence tiers</span><h3>Setup grade win rates</h3></div></div>
                <div className="grade-bars">
                  {gradeRows.map((row) => <div className="grade-bar-row" key={row.grade}>
                    <strong className={`grade-text ${row.tone}`}>{row.grade}</strong><span className="bar-track"><i className={row.tone} style={{ width: `${row.rate}%` }} /></span><b className="mono">{row.rate}%</b>
                  </div>)}
                </div>
              </div>
              <div className="mini-analytics session-performance">
                <div className="card-heading compact-heading"><div><span className="eyebrow">Liquidity windows</span><h3>Session performance</h3></div></div>
                <div className="session-list">
                  {sessionRows.map((row) => <div key={row.session}><span>{row.session}</span><strong className={`mono ${row.tone}`}>{row.result}</strong></div>)}
                </div>
              </div>
              <p className="sample-note">Example figures · your results come from your own journal.</p>
            </section>

            <section className="leak-card panel" aria-labelledby="leak-title">
              <div className="card-heading">
                <div><span className="eyebrow">Discipline audit</span><h3 id="leak-title">Where the plan broke</h3></div>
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
          <div className="local-intro"><span className="eyebrow">Built around your process</span><h2>One workspace.<br />Your rules.</h2></div>
          <div className="local-pillar">
            <Target aria-hidden="true" />
            <h3>Isolated strategy profiles</h3>
            <p>Keep PERPS and SPOT balances, checklists, and risk rules separate for each playbook.</p>
          </div>
          <div className="local-pillar">
            <CircleDollarSign aria-hidden="true" />
            <h3>Multi-currency &amp; killzones</h3>
            <p>Work in USDT, BTC, ETH, SOL, USD, or PHP with session windows that match your schedule.</p>
          </div>
          <div className="local-pillar">
            <Database aria-hidden="true" />
            <h3>Local-first by design</h3>
            <p>No accounts, servers, tracking, or subscriptions. Your workspace stays in this browser; export a JSON backup or CSV ledger whenever you need it.</p>
          </div>
        </section>

        <section className="closing-section section-shell" aria-labelledby="closing-title">
          <div className="closing-banner">
            <span className="closing-mark"><Wallet aria-hidden="true" /></span>
            <p className="eyebrow">TradeGate Crypto</p>
            <h2 id="closing-title">Trade with a plan.<br />Keep the record.</h2>
            <p className="closing-copy">Open your workspace in the browser with the starter ICT playbook ready to explore.</p>
            <a className="landing-button" href="/app" onClick={playMicroTick}>Open the journal <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <a className="footer-brand" href="/" aria-label="TradeGate home"><TradeGateLogo size="sm" variant="mark-only" /><strong>TG <span>TradeGate</span> <i>CRYPTO</i></strong></a>
        <p>Local-first trading discipline &amp; ledger.</p>
        <span className="landing-audio-control"><AudioToggleButton /></span>
        <a href="/app" onClick={playMicroTick}>Open journal <ArrowUpRight aria-hidden="true" /></a>
      </footer>
    </div>
  );
};

export default LandingPage;
