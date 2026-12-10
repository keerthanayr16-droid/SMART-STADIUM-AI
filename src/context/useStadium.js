import { createContext, useContext } from 'react';

export const StadiumContext = createContext(null);

export function useStadium() {
  const ctx = useContext(StadiumContext);
  if (!ctx) throw new Error('useStadium must be used within StadiumProvider');
  return ctx;
}
