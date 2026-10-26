import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getProfile } from '../db/repositories/profile';
import { Profile } from '../models/types';
import { getDb } from '../db/client';

interface AppContextValue {
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  profile: null,
  loading: true,
  refreshProfile: async () => {},
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const p = await getProfile();
    setProfile(p);
  }, []);

  useEffect(() => {
    (async () => {
      await getDb();
      await refreshProfile();
      setLoading(false);
    })();
  }, [refreshProfile]);

  return (
    <AppContext.Provider value={{ profile, loading, refreshProfile }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
