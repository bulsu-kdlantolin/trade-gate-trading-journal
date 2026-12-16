import { useState, useEffect, useCallback, useMemo } from 'react';
import { StrategyProfile } from '../types/strategy';
import { SEED_STRATEGIES } from '../data/seedData';
import { storage } from '../utils/storage';
import { importLocalRecords, loadCloudRecords, saveCloudRecords } from '../services/cloudRecords';

const STORAGE_KEY_STRATEGIES = 'tradegate_crypto_strategies';
const STORAGE_KEY_ACTIVE_STRATEGY_ID = 'tradegate_crypto_active_strategy_id';

export function useStrategies(userId?: string) {
  const [strategies, setStrategies] = useState<StrategyProfile[]>([]);
  const [activeStrategyId, setActiveStrategyIdState] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const localStorageKey = userId ? `${STORAGE_KEY_STRATEGIES}_${userId}` : STORAGE_KEY_STRATEGIES;
  const activeStorageKey = userId ? `${STORAGE_KEY_ACTIVE_STRATEGY_ID}_${userId}` : STORAGE_KEY_ACTIVE_STRATEGY_ID;

  // Load strategies from IndexedDB (empty by default until user creates one)
  const loadStrategies = useCallback(async () => {
    setIsLoading(true);
    try {
      let loaded = userId
        ? await loadCloudRecords<StrategyProfile>(userId, 'strategies')
        : (await storage.get<StrategyProfile[]>(localStorageKey)) ?? [];
      let activeId = await storage.get<string>(activeStorageKey);

      if (userId && loaded.length === 0) {
        const imported = await importLocalRecords<StrategyProfile>(userId, 'strategies');
        if (imported) loaded = await loadCloudRecords<StrategyProfile>(userId, 'strategies');
      }

        if (!loaded || !Array.isArray(loaded)) {
          loaded = [];
          activeId = '';
          if (!userId) await storage.set(localStorageKey, loaded);
          await storage.set(activeStorageKey, activeId);
        } else if (loaded.length === 0) {
          activeId = '';
          await storage.set(activeStorageKey, '');
        } else if (!activeId || !loaded.some((s) => s.id === activeId)) {
          activeId = loaded[0].id;
          await storage.set(activeStorageKey, activeId);
        }

        setStrategies(loaded);
        setActiveStrategyIdState(activeId);
        if (userId) await storage.set(localStorageKey, loaded);
        if (activeId) await storage.set(activeStorageKey, activeId);
      } catch (e) {
        console.error('Failed to load strategies:', e);
        setStrategies([]);
        setActiveStrategyIdState('');
      } finally {
        setIsLoading(false);
      }
    }, [userId, localStorageKey, activeStorageKey]);

  useEffect(() => {
    loadStrategies();
  }, [loadStrategies]);

  const activeStrategy = useMemo(() => {
    if (!strategies || strategies.length === 0) return null;
    return strategies.find((s) => s.id === activeStrategyId) || strategies[0] || null;
  }, [strategies, activeStrategyId]);

  const setActiveStrategyId = useCallback(async (id: string) => {
    setActiveStrategyIdState(id);
    await storage.set(activeStorageKey, id);
  }, [activeStorageKey]);

  const addStrategy = useCallback(
    async (newStratData: Omit<StrategyProfile, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newStrategy: StrategyProfile = {
        ...newStratData,
        id: `strat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const updated = [...strategies, newStrategy];
      setStrategies(updated);
      setActiveStrategyIdState(newStrategy.id);
      if (userId) await saveCloudRecords(userId, 'strategies', updated, strategies);
      await storage.set(localStorageKey, updated);
      await storage.set(activeStorageKey, newStrategy.id);
      return newStrategy;
    },
    [strategies, userId, localStorageKey, activeStorageKey]
  );

  const updateStrategy = useCallback(
    async (id: string, updates: Partial<StrategyProfile>) => {
      const updated = strategies.map((s) => (s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s));
      setStrategies(updated);
      if (userId) await saveCloudRecords(userId, 'strategies', updated, strategies);
      await storage.set(localStorageKey, updated);
    },
    [strategies, userId, localStorageKey]
  );

  const deleteStrategy = useCallback(
    async (id: string) => {
      const updated = strategies.filter((s) => s.id !== id);
      setStrategies(updated);
      const nextActiveId = updated.length > 0 ? (activeStrategyId === id ? updated[0].id : activeStrategyId) : '';
      setActiveStrategyIdState(nextActiveId);
      if (userId) await saveCloudRecords(userId, 'strategies', updated, strategies);
      await storage.set(localStorageKey, updated);
      await storage.set(activeStorageKey, nextActiveId);
      return true;
    },
    [strategies, activeStrategyId, userId, localStorageKey, activeStorageKey]
  );

  const resetToDefaultStrategies = useCallback(async () => {
    setStrategies(SEED_STRATEGIES);
    setActiveStrategyIdState(SEED_STRATEGIES[0].id);
    if (userId) await saveCloudRecords(userId, 'strategies', SEED_STRATEGIES, strategies);
    await storage.set(localStorageKey, SEED_STRATEGIES);
    await storage.set(activeStorageKey, SEED_STRATEGIES[0].id);
  }, [userId, localStorageKey, activeStorageKey]);

  const importBackupStrategies = useCallback(async (importedStrategies: StrategyProfile[]) => {
    if (!importedStrategies || importedStrategies.length === 0) return;
    setStrategies(importedStrategies);
    setActiveStrategyIdState(importedStrategies[0].id);
    if (userId) await saveCloudRecords(userId, 'strategies', importedStrategies, strategies);
    await storage.set(localStorageKey, importedStrategies);
    await storage.set(activeStorageKey, importedStrategies[0].id);
  }, [userId, localStorageKey, activeStorageKey]);

  return {
    strategies,
    activeStrategy,
    activeStrategyId,
    isLoading,
    setActiveStrategyId,
    addStrategy,
    updateStrategy,
    deleteStrategy,
    resetToDefaultStrategies,
    importBackupStrategies,
    reloadStrategies: loadStrategies,
  };
}

