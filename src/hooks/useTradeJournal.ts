import { useState, useEffect, useCallback, useMemo } from 'react';
import { TradeRecord } from '../types/trade';
import { SEED_TRADES } from '../data/seedData';
import { calculateTradeMetrics } from '../utils/metricsCalc';
import { storage } from '../utils/storage';
import { importLocalRecords, loadCloudRecords, saveCloudRecords } from '../services/cloudRecords';

const STORAGE_KEY_TRADES = 'tradegate_crypto_trades';

export function useTradeJournal(activeStrategyId?: string, userId?: string) {
  const [allTrades, setAllTrades] = useState<TradeRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const localStorageKey = userId ? `${STORAGE_KEY_TRADES}_${userId}` : STORAGE_KEY_TRADES;

  // Load trades from IndexedDB
  const loadTrades = useCallback(async () => {
    setIsLoading(true);
    try {
      let loaded = userId
        ? await loadCloudRecords<TradeRecord>(userId, 'trades')
        : (await storage.get<TradeRecord[]>(localStorageKey)) ?? [];
      if (userId && loaded.length === 0) {
        const imported = await importLocalRecords<TradeRecord>(userId, 'trades');
        if (imported) loaded = await loadCloudRecords<TradeRecord>(userId, 'trades');
      }
        if (!loaded || !Array.isArray(loaded)) {
          loaded = [];
          if (!userId) await storage.set(localStorageKey, loaded);
        }
        setAllTrades(loaded);
        if (userId) await storage.set(localStorageKey, loaded);
      } catch (e) {
        console.error('Failed to load trade records:', e);
        setAllTrades([]);
      } finally {
        setIsLoading(false);
      }
    }, [userId, localStorageKey]);

  useEffect(() => {
    loadTrades();
  }, [loadTrades]);

  // Sync updated trades list to IndexedDB
  const syncToStorage = useCallback(async (updated: TradeRecord[]) => {
    if (userId) await saveCloudRecords(userId, 'trades', updated, allTrades);
    setAllTrades(updated);
    await storage.set(localStorageKey, updated);
  }, [userId, localStorageKey, allTrades]);

  // Filtered trades by active strategy
  const trades = useMemo(() => {
    if (!activeStrategyId) return allTrades;
    return allTrades.filter((t) => t.strategyId === activeStrategyId);
  }, [allTrades, activeStrategyId]);

  // Derived metrics with React best practices (memoized)
  const metrics = useMemo(() => {
    return calculateTradeMetrics(trades);
  }, [trades]);

  const allMetrics = useMemo(() => {
    return calculateTradeMetrics(allTrades);
  }, [allTrades]);

  // Log a new trade
  const logTrade = useCallback(
    async (tradeData: TradeRecord) => {
      const updated = [tradeData, ...allTrades];
      await syncToStorage(updated);
      return tradeData;
    },
    [allTrades, syncToStorage]
  );

  // Update existing trade
  const updateTrade = useCallback(
    async (id: string, updates: Partial<TradeRecord>) => {
      const updated = allTrades.map((t) => (t.id === id ? ({ ...t, ...updates } as TradeRecord) : t));
      await syncToStorage(updated);
    },
    [allTrades, syncToStorage]
  );

  // Delete trade
  const deleteTrade = useCallback(
    async (id: string) => {
      const updated = allTrades.filter((t) => t.id !== id);
      await syncToStorage(updated);
    },
    [allTrades, syncToStorage]
  );

  // Clear all trades
  const clearAllTrades = useCallback(async () => {
    await syncToStorage([]);
  }, [syncToStorage]);

  // Reset to default seed trades
  const resetToDefaultTrades = useCallback(async () => {
    await syncToStorage(SEED_TRADES);
  }, [syncToStorage]);

  // Import trades from backup
  const importTrades = useCallback(
    async (importedTrades: TradeRecord[]) => {
      if (!Array.isArray(importedTrades)) return;
      await syncToStorage(importedTrades);
    },
    [syncToStorage]
  );

  return {
    trades,
    allTrades,
    metrics,
    allMetrics,
    isLoading,
    logTrade,
    updateTrade,
    deleteTrade,
    clearAllTrades,
    resetToDefaultTrades,
    importTrades,
    reloadTrades: loadTrades,
  };
}

