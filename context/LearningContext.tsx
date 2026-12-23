import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  completedChapters: '@chemlab/completed_chapters',
  recentChapters: '@chemlab/recent_chapters',
  recentFormulas: '@chemlab/recent_formulas',
  lastActiveChapter: '@chemlab/last_active_chapter',
} as const;

const MAX_RECENT_ITEMS = 8;

interface LearningContextValue {
  isHydrated: boolean;
  storageError: string | null;
  completedChapterIds: string[];
  recentChapterIds: string[];
  recentFormulaIds: string[];
  lastActiveChapterId: string | null;
  isChapterCompleted: (chapterId: string) => boolean;
  toggleChapterCompleted: (chapterId: string) => void;
  recordChapterView: (chapterId: string) => void;
  recordFormulaView: (formulaId: string) => void;
  retryHydration: () => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [completedChapterIds, setCompletedChapterIds] = useState<string[]>([]);
  const [recentChapterIds, setRecentChapterIds] = useState<string[]>([]);
  const [recentFormulaIds, setRecentFormulaIds] = useState<string[]>([]);
  const [lastActiveChapterId, setLastActiveChapterId] = useState<string | null>(
    'foundations-atomic-structure'
  );

  const hydrate = useCallback(async () => {
    setStorageError(null);
    try {
      const storagePromise = Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.completedChapters),
        AsyncStorage.getItem(STORAGE_KEYS.recentChapters),
        AsyncStorage.getItem(STORAGE_KEYS.recentFormulas),
        AsyncStorage.getItem(STORAGE_KEYS.lastActiveChapter),
      ]);
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Learning progress hydration timed out')), 1500);
      });
      const [completedRaw, recentChapRaw, recentFormRaw, lastActiveRaw] =
        await Promise.race([storagePromise, timeoutPromise]);

      if (completedRaw) {
        const parsed = JSON.parse(completedRaw);
        if (Array.isArray(parsed)) {
          setCompletedChapterIds(parsed.filter((x): x is string => typeof x === 'string'));
        }
      }
      if (recentChapRaw) {
        const parsed = JSON.parse(recentChapRaw);
        if (Array.isArray(parsed)) {
          setRecentChapterIds(parsed.filter((x): x is string => typeof x === 'string'));
        }
      }
      if (recentFormRaw) {
        const parsed = JSON.parse(recentFormRaw);
        if (Array.isArray(parsed)) {
          setRecentFormulaIds(parsed.filter((x): x is string => typeof x === 'string'));
        }
      }
      if (lastActiveRaw) {
        setLastActiveChapterId(lastActiveRaw);
      }
    } catch {
      setStorageError('Could not load local learning progress. Using session defaults.');
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const isChapterCompleted = useCallback(
    (chapterId: string) => completedChapterIds.includes(chapterId),
    [completedChapterIds]
  );

  const toggleChapterCompleted = useCallback((chapterId: string) => {
    setCompletedChapterIds((prev) => {
      const next = prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId];
      AsyncStorage.setItem(STORAGE_KEYS.completedChapters, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const recordChapterView = useCallback((chapterId: string) => {
    setLastActiveChapterId(chapterId);
    AsyncStorage.setItem(STORAGE_KEYS.lastActiveChapter, chapterId).catch(() => {});

    setRecentChapterIds((prev) => {
      const next = [chapterId, ...prev.filter((id) => id !== chapterId)].slice(
        0,
        MAX_RECENT_ITEMS
      );
      AsyncStorage.setItem(STORAGE_KEYS.recentChapters, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const recordFormulaView = useCallback((formulaId: string) => {
    setRecentFormulaIds((prev) => {
      const next = [formulaId, ...prev.filter((id) => id !== formulaId)].slice(
        0,
        MAX_RECENT_ITEMS
      );
      AsyncStorage.setItem(STORAGE_KEYS.recentFormulas, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      isHydrated,
      storageError,
      completedChapterIds,
      recentChapterIds,
      recentFormulaIds,
      lastActiveChapterId,
      isChapterCompleted,
      toggleChapterCompleted,
      recordChapterView,
      recordFormulaView,
      retryHydration: hydrate,
    }),
    [
      isHydrated,
      storageError,
      completedChapterIds,
      recentChapterIds,
      recentFormulaIds,
      lastActiveChapterId,
      isChapterCompleted,
      toggleChapterCompleted,
      recordChapterView,
      recordFormulaView,
      hydrate,
    ]
  );

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used within LearningProvider');
  }
  return ctx;
}
