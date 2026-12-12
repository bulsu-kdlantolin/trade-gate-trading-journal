import React from 'react';
import { StrategyProfile } from '../../types/strategy';
import { TradeGrade } from '../../types/trade';
import { getRuleCategoryStyle } from '../../utils/badgeStyles';
import { StrategyLogo } from '../common/StrategyLogo';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCheck,
  CheckSquare,
  Key,
  Lock,
  Square,
  Unlock,
  X,
} from 'lucide-react';

interface PreTradeChecklistPanelProps {
  strategy: StrategyProfile;
  checkedRules: Record<string, boolean>;
  mandatoryPassed: boolean;
  totalMandatoryCount: number;
  checkedMandatoryCount: number;
  uncheckedMandatoryRules: string[];
  confluenceScore: number;
  maxConfluenceScore: number;
  setupGrade: TradeGrade;
  allRulesChecked: boolean;
  onToggleRule: (ruleId: string) => void;
  onToggleAllRules: () => void;
  onUnlock: () => void;
  onConfigureRules?: () => void;
  onOverride?: () => void;
  onClose?: () => void;
  canClose?: boolean;
  preview?: boolean;
}

export const PreTradeChecklistPanel: React.FC<PreTradeChecklistPanelProps> = ({
  strategy,
  checkedRules,
  mandatoryPassed,
  totalMandatoryCount,
  checkedMandatoryCount,
  uncheckedMandatoryRules,
  confluenceScore,
  maxConfluenceScore,
  setupGrade,
  allRulesChecked,
  onToggleRule,
  onToggleAllRules,
  onUnlock,
  onConfigureRules,
  onOverride,
  onClose,
  canClose = false,
  preview = false,
}) => {
  const checkedCount = strategy.rules.filter((rule) => !!checkedRules[rule.id]).length;
  const totalCount = strategy.rules.length;
  const progress = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
  const progressColor = progress === 100 ? 'bg-emerald-500' : progress >= 50 ? 'bg-orange-500' : 'bg-red-500';

  return (
    <div
      className={`card-glass rounded-2xl sm:rounded-3xl p-5 sm:p-6 w-full ${preview ? 'max-w-none' : 'max-w-2xl'} border-2 shadow-2xl relative max-h-[85vh] flex flex-col transition-colors duration-200 outline-hidden ${mandatoryPassed
        ? 'border-emerald-500/50 shadow-emerald-500/10'
        : 'border-brand/40 shadow-brand/10'
        }`}
    >
      <div className="flex items-center justify-between pb-3.5 border-b border-border shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`flex items-center justify-center shrink-0 ${mandatoryPassed
            ? 'text-trade-green-content dark:text-emerald-400'
            : 'text-brand-content'
            }`}>
            {mandatoryPassed ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5 animate-pulse" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <StrategyLogo strategy={strategy} size="xs" className="shrink-0" />
              <h3 className="text-sm font-bold text-text-primary truncate">{strategy.name}</h3>
            </div>
            <p className="text-[11px] text-text-muted mt-0.5">
              Pre-Trade Discipline Gate • Mandatory Invalidation Checklist
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {preview && (
            <span className="hidden sm:inline-flex rounded-md bg-brand/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-content">
              Sample
            </span>
          )}
          <span
            key={setupGrade}
            className={`font-mono text-xs font-black tracking-wider ${mandatoryPassed
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-text-muted'
              }`}
          >
            {setupGrade} Setup
          </span>

          {canClose && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close checklist"
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-card border border-transparent hover:border-border transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="py-3 shrink-0 space-y-2">
        <div
          className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${mandatoryPassed
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
            : 'bg-canvas border-border text-text-primary'
            }`}
        >
          <div className="flex items-center gap-2 text-xs min-w-0">
            {mandatoryPassed ? (
              <span className="flex items-center gap-1.5 font-bold text-trade-green-content">
                <Unlock className="w-4 h-4 shrink-0" /> Gate Cleared &amp; Unlocked
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-bold text-trade-red-content">
                <Lock className="w-4 h-4 shrink-0" /> Gate Locked — Verification Required
              </span>
            )}
            <span className="text-[11px] text-text-muted hidden sm:inline">
              ({checkedMandatoryCount}/{totalMandatoryCount} Mandatory Cleared)
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono text-text-muted whitespace-nowrap">
              Confluence: <strong className="text-text-primary">{confluenceScore}</strong>/{maxConfluenceScore} pts
            </span>
            <button
              type="button"
              onClick={onToggleAllRules}
              title={allRulesChecked ? 'Uncheck All Rules' : 'Check All Rules'}
              aria-label={allRulesChecked ? 'Uncheck All Rules' : 'Check All Rules'}
              className={`p-1 rounded-md transition-colors ${allRulesChecked
                ? 'text-trade-green-content hover:bg-trade-green/10'
                : 'text-text-muted hover:text-text-primary hover:bg-card'
                }`}
            >
              {allRulesChecked ? <CheckCheck className="w-4 h-4 text-trade-green-content" /> : <Check className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {totalCount > 0 && (
          <div className="w-full bg-card-hover h-2 rounded-full overflow-hidden" aria-label={`${progress}% checklist complete`}>
            <div
              className={`h-full transition-all duration-300 rounded-full ${progressColor}`}
              style={{ width: `${Math.max(checkedCount > 0 ? 4 : 0, progress)}%` }}
            />
          </div>
        )}
      </div>

      <div className="space-y-2 overflow-y-auto pr-1 flex-1 min-h-0">
        {strategy.rules.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-xl bg-canvas border border-border space-y-2">
            <p className="text-xs font-semibold text-text-primary">No Discipline Rules Configured</p>
            <p className="text-[11px] text-text-muted leading-relaxed">
              This strategy profile has no checklist rules. You can enter the journal directly or add mandatory rules in profiles.
            </p>
            {onConfigureRules && (
              <button
                type="button"
                onClick={onConfigureRules}
                className="mt-1 px-3 py-1.5 rounded-xl bg-card border border-border hover:border-brand/40 text-xs font-semibold text-text-primary dark:text-brand-content hover:text-brand-content transition-colors"
              >
                Configure Strategy Rules
              </button>
            )}
          </div>
        ) : strategy.rules.map((rule) => {
          const isChecked = !!checkedRules[rule.id];
          const isMandatory = rule.type === 'Mandatory';

          return (
            <div
              key={rule.id}
              role="checkbox"
              aria-checked={isChecked}
              tabIndex={0}
              onClick={() => onToggleRule(rule.id)}
              onKeyDown={(event) => {
                if (event.key === ' ' || event.key === 'Enter') {
                  event.preventDefault();
                  onToggleRule(rule.id);
                }
              }}
              className={`p-3 rounded-xl border cursor-pointer select-none transition-all flex items-start gap-2.5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card ${isChecked
                ? 'bg-emerald-500/10 border-emerald-500/40 text-text-primary shadow-xs'
                : 'bg-canvas border-border text-text-secondary hover:border-border-muted hover:bg-card-hover'
                }`}
            >
              <span aria-hidden="true" className="mt-0.5 shrink-0 transition-colors pointer-events-none">
                {isChecked
                  ? <CheckSquare className="w-4 h-4 text-trade-green-content animate-check-pop" />
                  : <Square className="w-4 h-4 text-text-muted" />}
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded ${getRuleCategoryStyle(rule.category)}`}>
                    {rule.category}
                  </span>
                  {isMandatory ? (
                    <span className={`inline-flex items-center justify-center text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase font-mono tracking-wider min-h-[22px] ${isChecked
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                      : 'bg-rose-500/15 text-trade-red-content'
                      }`}>
                      REQUIRED
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold font-mono text-text-muted">
                      +{rule.weight} {rule.weight === 1 ? 'pt' : 'pts'}
                    </span>
                  )}
                </div>

                <p className={`text-xs font-semibold leading-snug text-pretty ${isChecked ? 'text-text-primary' : 'text-text-secondary'}`}>
                  {rule.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-3 border-t border-border shrink-0 space-y-2">
        {!mandatoryPassed && uncheckedMandatoryRules.length > 0 && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-trade-red-content text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[11px] uppercase tracking-wider">Required Invalidation Incomplete</p>
              <p className="text-[11px] text-text-secondary mt-0.5">
                Missing: {uncheckedMandatoryRules.slice(0, 2).join(', ')}
                {uncheckedMandatoryRules.length > 2 && ` +${uncheckedMandatoryRules.length - 2} more`}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onUnlock}
          disabled={!mandatoryPassed && strategy.rules.length > 0}
          className={`w-full py-3 px-4 rounded-xl font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all duration-200 ${mandatoryPassed || strategy.rules.length === 0
            ? 'bg-brand text-black hover:bg-brand-hover cursor-pointer active:scale-[0.99] ring-2 ring-brand/30 shadow-lg'
            : 'bg-card border border-border text-text-muted opacity-50 cursor-not-allowed'
            }`}
        >
          {mandatoryPassed || strategy.rules.length === 0 ? (
            <>
              <Key className="w-4 h-4 text-black" />
              <span>Unlock Gate &amp; Enter Journal Form</span>
              <ArrowRight className="w-4 h-4 text-black" />
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>Complete {uncheckedMandatoryRules.length} Required Rule{uncheckedMandatoryRules.length > 1 ? 's' : ''} to Unlock Gate</span>
            </>
          )}
        </button>

        {onOverride && !mandatoryPassed && strategy.rules.length > 0 && (
          <div className="text-center pt-0.5">
            <button
              type="button"
              onClick={onOverride}
              className="text-[11px] font-mono text-text-muted hover:text-trade-red-content underline decoration-rose-500/30 hover:decoration-rose-500 transition-colors"
            >
              Override Gate as Discipline Violation (Logs as Grade C Violation)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
