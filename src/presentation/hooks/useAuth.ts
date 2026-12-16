import { useEffect } from 'react';
import { supabase } from '@/data/supabase/client';
import { useAuthStore } from '../store';

export function useAuthBootstrap() {
  const setSession = useAuthStore((s) => s.setSession);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [setSession]);
}

export const useAuth = () => useAuthStore();
