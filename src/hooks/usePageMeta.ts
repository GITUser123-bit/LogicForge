import { useEffect } from 'react';
import { setPageMeta } from '../lib/seo';

export function usePageMeta(title: string, description: string, path: string): void {
  useEffect(() => {
    setPageMeta({ title, description, path });
  }, [title, description, path]);
}
