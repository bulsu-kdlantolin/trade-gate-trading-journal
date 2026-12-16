import React, { useState, useEffect, useRef } from 'react';
import { StrategyProfile } from '../../types/strategy';
import { getCurrentActiveSession, formatDeviceClock } from '../../utils/sessionClock';
import { SessionStatus } from '../../types/session';
import { getCurrencySymbol, isCryptoCurrency, formatCurrencyAmount, formatNumberOnly } from '../../utils/currency';
import { CryptoIcon } from '../common/CryptoIcon';
import { ThemeToggleButton } from './ThemeToggleButton';
import { AudioToggleButton } from './AudioToggleButton';
import { playMicroTick, playSuccessChime, playModalOpen } from '../../utils/audioTelemetry';
import {
  ChevronDown,
  Wallet,
  Plus,
  Clock,
  Check,
} from 'lucide-react';
import { TradeGateLogo } from '../common/TradeGateLogo';
import { StrategyLogo } from '../common/StrategyLogo';
import { useAuth } from '../../context/AuthContext';
import { LogOut } from 'lucide-react';

interface TopHeaderProps {
  strategies: StrategyProfile[];
  activeStrategy: StrategyProfile | null;
  onSelectStrategy: (id: string) => void;
  onOpenDepositModal: () => void;
  onNavigateToStrategies?: () => void;
  liveBalance: number;
}

const MarketClockSessionStatus: React.FC = React.memo(() => {
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
  const [activeSession, setActiveSession] = useState<SessionStatus | null>(() => getCurrentActiveSession());

  useEffect(() => {
    const update = () => {
      setCurrentTime(new Date());
      setActiveSession(getCurrentActiveSession());
    };
    const timer = setInterval(update, 1000);
    window.addEventListener('tradegate_sessions_updated', update);
    return () => {
      clearInterval(timer);
      window.removeEventListener('tradegate_sessions_updated', update);
    };
  }, []);

  return (
    <>
      {/* Trading Session (Beside time) */}
      <div
        title={activeSession ? `Active Trading Session: ${activeSession.name} (${activeSession.localRangeStr})` : 'All trading sessions are currently closed'}
        className="flex items-center gap-1 font-mono text-xs select-none"
      >
        <span className="text-[11px] text-text-muted font-sans hidden sm:inline">
          Trading Session:
        </span>
        <div className="flex items-center gap-1">
          <span className="relative flex h-2 w-2 shrink-0">
            {activeSession ? (
              <>
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ backgroundColor: activeSession.color }}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${activeSession.color === '#FFFFFF' ? 'border border-slate-400/60' : ''}`}
                  style={{ backgroundColor: activeSession.color }}
                />
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-2 w-2 bg-text-muted/40" />
            )}
          </span>
          <span className={`font-bold text-[11px] max-w-[72px] xs:max-w-none truncate ${activeSession ? 'text-text-primary' : 'text-trade-red-content'}`}>
            {activeSession ? activeSession.name : 'Closed'}
          </span>
        </div>
      </div>

      {/* Device Local Time (Containerless) */}
      <div
        title="Auto-detected device local time"
        className="hidden sm:flex items-center gap-1.5 text-xs font-mono tabular-nums text-text-secondary select-none px-1"
      >
        <Clock className="w-3.5 h-3.5 text-text-muted shrink-0" />
        <span className="font-semibold text-text-primary text-[11px]">{formatDeviceClock(currentTime)}</span>
      </div>
    </>
  );
});

export const TopHeader: React.FC<TopHeaderProps> = React.memo(({
  strategies,
  activeStrategy,
  onSelectStrategy,
  onOpenDepositModal,
  onNavigateToStrategies,
  liveBalance,
}) => {
  const { user, isCloudConfigured, signOut } = useAuth();
  const [isStratOpen, setIsStratOpen] = useState(false);
  const stratRef = useRef<HTMLDivElement>(null);
  const strategyOptionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusStrategyOption = (index: number) => {
    const option = strategyOptionRefs.current[index];
    if (option) option.focus();
  };

  const openStrategyList = (startIndex = 0) => {
    setIsStratOpen(true);
    window.requestAnimationFrame(() => focusStrategyOption(startIndex));
  };

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (stratRef.current && !stratRef.current.contains(e.target as Node)) {
        setIsStratOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsStratOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const currencySymbol = getCurrencySymbol(activeStrategy?.baseCurrency);

  const getModeBadge = (mode?: string) => {
    if (mode === 'futures') {
      return (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase bg-blue-500/15 text-blue-700 dark:text-blue-400">
          PERPS
        </span>
      );
    }
    if (mode === 'spot') {
      return (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
          SPOT
        </span>
      );
    }
    return null;
  };

  return (
    <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-md px-3 sm:px-4 lg:px-6 h-16 flex items-center transition-colors">
      <div className="w-full flex items-center justify-between gap-2 sm:gap-3">
        {/* Left Side: Brand Mark (mobile) + Strategy Selector & Balance */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <div className="md:hidden shrink-0" title="TradeGate Crypto">
            <TradeGateLogo size="sm" variant="mark-only" />
          </div>

          {/* Strategy Profile Selector */}
          <div className="relative" ref={stratRef}>
            <button
              id="strategy-trigger-btn"
              onClick={() => {
                playMicroTick();
                if (isStratOpen) {
                  setIsStratOpen(false);
                } else {
                  const selectedIndex = strategies.findIndex((strategy) => strategy.id === activeStrategy?.id);
                  openStrategyList(selectedIndex >= 0 ? selectedIndex : 0);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  const selectedIndex = strategies.findIndex((strategy) => strategy.id === activeStrategy?.id);
                  const firstIndex = selectedIndex >= 0 ? selectedIndex : 0;
                  openStrategyList(event.key === 'ArrowUp' ? Math.max(firstIndex, strategies.length - 1) : firstIndex);
                }
              }}
              aria-haspopup="listbox"
              aria-expanded={isStratOpen}
              aria-controls="strategy-listbox"
              aria-label={`Active strategy: ${activeStrategy?.name || 'Select Strategy'}`}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-canvas border border-border hover:border-brand/40 text-left transition-all duration-150 ${isStratOpen ? 'border-brand' : ''
                }`}
            >
              <StrategyLogo strategy={activeStrategy} size="xs" />
              <span className="text-xs font-bold text-text-primary max-w-[100px] xs:max-w-[140px] sm:max-w-[200px] truncate">
                {activeStrategy?.name || 'Select Strategy'}
              </span>
              {getModeBadge(activeStrategy?.executionMode)}
              <ChevronDown
                className={`w-3.5 h-3.5 text-text-muted shrink-0 transition-transform duration-200 ${isStratOpen ? 'rotate-180 text-brand-content' : ''
                  }`}
              />
            </button>

            {/* Strategy Popover Menu */}
            {isStratOpen && (
              <div className="absolute top-full left-0 mt-1.5 w-72 max-w-[calc(100vw-24px)] bg-card border border-border rounded-2xl shadow-2xl p-1.5 z-50 animate-dropdown backdrop-blur-md">
                <div className="px-3 py-1.5 border-b border-border mb-1 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
                    Strategies
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playMicroTick();
                      setIsStratOpen(false);
                      onNavigateToStrategies?.();
                    }}
                    title="Add Strategy"
                    aria-label="Add Strategy"
                    className="min-w-[28px] min-h-[28px] relative after:absolute after:-inset-1.5 p-1 rounded-lg text-text-muted hover:text-brand-content hover:bg-card-hover transition-colors flex items-center justify-center touch-manipulation"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div
                  id="strategy-listbox"
                  role="listbox"
                  aria-label="Strategy profiles"
                  aria-labelledby="strategy-trigger-btn"
                  className="space-y-1 max-h-64 overflow-y-auto"
                >
                  {
                    strategies.length === 0 ? (
                      <div className="p-3 text-center space-y-2">
                        <p className="text-xs text-text-muted">No strategies created yet.</p>
                        <button
                          type="button"
                          onClick={() => {
                            playMicroTick();
                            setIsStratOpen(false);
                            onNavigateToStrategies?.();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-brand text-black text-[11px] font-bold hover:bg-brand-hover transition-colors"
                        >
                          <Plus className="w-3 h-3 stroke-[3]" />
                          <span>Create Strategy</span>
                        </button>
                      </div>
                    ) : (
                      strategies.map((strat, index) => {
                        const isSelected = strat.id === activeStrategy?.id;
                        return (
                          <button
                            key={strat.id}
                            role="option"
                            aria-selected={isSelected}
                            tabIndex={isSelected || (!activeStrategy && index === 0) ? 0 : -1}
                            ref={(element) => {
                              strategyOptionRefs.current[index] = element;
                            }}
                            onKeyDown={(event) => {
                              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                                event.preventDefault();
                                const direction = event.key === 'ArrowDown' ? 1 : -1;
                                const nextIndex = (index + direction + strategies.length) % strategies.length;
                                focusStrategyOption(nextIndex);
                              } else if (event.key === 'Home' || event.key === 'End') {
                                event.preventDefault();
                                focusStrategyOption(event.key === 'Home' ? 0 : strategies.length - 1);
                              } else if (event.key === 'Escape') {
                                event.preventDefault();
                                setIsStratOpen(false);
                                document.getElementById('strategy-trigger-btn')?.focus();
                              } else if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                playSuccessChime();
                                onSelectStrategy(strat.id);
                                setIsStratOpen(false);
                                document.getElementById('strategy-trigger-btn')?.focus();
                              }
                            }}
                            onClick={() => {
                              playSuccessChime();
                              onSelectStrategy(strat.id);
                              setIsStratOpen(false);
                            }}
                            className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${isSelected
                              ? 'bg-brand/15 border border-brand/40 text-text-primary dark:text-brand-content font-bold'
                              : 'hover:bg-card-hover text-text-secondary hover:text-text-primary'
                              }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <StrategyLogo strategy={strat} size="sm" className="shrink-0" />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold truncate">{strat.name}</span>
                                  {getModeBadge(strat.executionMode)}
                                </div>
                                <span className="text-[10px] text-text-muted font-mono block mt-0.5">
                                  {formatCurrencyAmount(strat.accountBalance, strat.baseCurrency)} • {strat.defaultRiskValue}% Risk
                                </span>
                              </div>
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-brand-content shrink-0 ml-2" />}
                          </button>
                        );
                      })
                    )
                  }
                </div>
              </div>
            )
            }
          </div>

          {/* Capital Balance & Add Funds (Containerless) */}
          {activeStrategy && (
            <div className="flex items-center gap-1 sm:gap-1.5">
              <div className="flex items-center gap-1.5 font-mono text-xs">
                <Wallet className="w-3.5 h-3.5 text-text-muted shrink-0" />
                <span className="text-[11px] text-text-muted font-sans hidden sm:inline">Balance:</span>
                <span className="font-bold tabular-nums text-text-primary inline-flex items-center gap-1.5">
                  {isCryptoCurrency(activeStrategy.baseCurrency) ? (
                    <>
                      <CryptoIcon symbol={activeStrategy.baseCurrency} size="xs" />
                      <span>{formatNumberOnly(liveBalance, activeStrategy.baseCurrency)}</span>
                    </>
                  ) : (
                    <span>{formatCurrencyAmount(liveBalance, activeStrategy.baseCurrency || 'USD')}</span>
                  )}
                </span>
              </div>
              <button
                onClick={() => {
                  playModalOpen();
                  onOpenDepositModal();
                }}
                title="Deposit or adjust capital"
                aria-label="Deposit or adjust capital"
                className="relative after:absolute after:-inset-2 p-1 rounded-lg text-brand-content hover:text-brand-hover hover:bg-card-hover transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Trading Session, Market Clock, Theme Toggle */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0 ml-auto">
          {/* Memoized Market Clock & Session Status (Isolates 1-sec re-renders) */}
          <MarketClockSessionStatus />

          {/* Audio Feedback Toggle */}
          <AudioToggleButton />

          {/* Theme Toggle Button with Scattering & Spread Effect */}
          <ThemeToggleButton />
          {isCloudConfigured && user && (
            <button
              type="button"
              onClick={() => void signOut()}
              title={`Sign out ${user.email ?? ''}`}
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-card-hover hover:text-text-primary"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header >
  );
});

