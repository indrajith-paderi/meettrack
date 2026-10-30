import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getProfile } from '../db/repositories/profile';
import { Profile } from '../models/types';
import { getDb } from '../db/client';

interface AppContextValue {
  profile: Profile | null;
  loading: boolean;
  error: Error | null;
  refreshProfile: () => Promise<void>;
  retryInit: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  profile: null,
  loading: true,
  error: null,
  refreshProfile: async () => {},
  retryInit: async () => {},
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refreshProfile = useCallback(async () => {
    const p = await getProfile();
    setProfile(p);
  }, []);

  const load = useCallback(async () => {
    try {
      await getDb();
      await refreshProfile();
      setError(null);
    } catch (e) {
      console.error('AppProvider: failed to initialize database', e);
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setLoading(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, [load]);

  const retryInit = useCallback(async () => {
    setLoading(true);
    setError(null);
    await load();
  }, [load]);

  return (
    <AppContext.Provider value={{ profile, loading, error, refreshProfile, retryInit }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
