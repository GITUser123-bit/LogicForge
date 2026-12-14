import { useEffect, useState } from 'react';
import type { PersistedState } from '../types';
import { UPDATE_EVENT, loadState } from '../lib/storage';

/** Read persisted progress and refresh when any part of the app updates it. */
export function useStoredState(): PersistedState {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    const refresh = () => setState(loadState());
    window.addEventListener(UPDATE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(UPDATE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return state;
}
