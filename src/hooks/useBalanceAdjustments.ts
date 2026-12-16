import { useState, useEffect, useCallback, useMemo } from 'react';
import { BalanceAdjustment } from '../types/strategy';
import { storage } from '../utils/storage';
import { importLocalRecords, loadCloudRecords, saveCloudRecords } from '../services/cloudRecords';

const STORAGE_KEY_ADJUSTMENTS = 'tradegate_crypto_balance_adjustments';

export function useBalanceAdjustments(strategyId?: string, userId?: string) {
  const [allAdjustments, setAllAdjustments] = useState<BalanceAdjustment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const localStorageKey = userId ? `${STORAGE_KEY_ADJUSTMENTS}_${userId}` : STORAGE_KEY_ADJUSTMENTS;

  const loadAdjustments = useCallback(async () => {
    setIsLoading(true);
    try {
      let loaded = userId
        ? await loadCloudRecords<BalanceAdjustment>(userId, 'balance_adjustments')
        : (await storage.get<BalanceAdjustment[]>(localStorageKey)) ?? [];
      if (userId && loaded.length === 0) {
        const imported = await importLocalRecords<BalanceAdjustment>(userId, 'balance_adjustments');
        if (imported) loaded = await loadCloudRecords<BalanceAdjustment>(userId, 'balance_adjustments');
      }
      setAllAdjustments(Array.isArray(loaded) ? loaded : []);
      if (userId) await storage.set(localStorageKey, loaded);
    } catch (e) {
      console.error('Failed to load balance adjustments:', e);
      setAllAdjustments([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId, localStorageKey]);

  useEffect(() => {
    loadAdjustments();
  }, [loadAdjustments]);

  const strategyAdjustments = useMemo(() => {
    if (!strategyId) return allAdjustments;
    return allAdjustments.filter((a) => a.strategyId === strategyId);
  }, [allAdjustments, strategyId]);

  const netAdjustments = useMemo(() => {
    return strategyAdjustments.reduce((acc, curr) => {
      return curr.type === 'deposit' ? acc + curr.amount : acc - curr.amount;
    }, 0);
  }, [strategyAdjustments]);

  const addAdjustment = useCallback(
    async (type: 'deposit' | 'withdraw', amount: number, note?: string) => {
      if (!strategyId || amount <= 0) return;
      const item: BalanceAdjustment = {
        id: `adj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        strategyId,
        type,
        amount,
        note,
        timestamp: Date.now(),
      };
      const updated = [item, ...allAdjustments];
      setAllAdjustments(updated);
      if (userId) await saveCloudRecords(userId, 'balance_adjustments', updated, allAdjustments);
      await storage.set(localStorageKey, updated);
      return item;
    },
    [allAdjustments, strategyId, userId, localStorageKey]
  );

  return {
    adjustments: strategyAdjustments,
    allAdjustments,
    netAdjustments,
    isLoading,
    addAdjustment,
    reloadAdjustments: loadAdjustments,
  };
}

