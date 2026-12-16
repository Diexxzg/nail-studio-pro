import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import type { TipoServicio } from '@/shared/types';

interface AuthState { session: Session | null; listo: boolean; setSession: (s: Session | null) => void }
export const useAuthStore = create<AuthState>((set) => ({
  session: null, listo: false, setSession: (session) => set({ session, listo: true }),
}));

// Preselección desde el catálogo ("Reservar este diseño")
interface CotizadorState {
  tipo: TipoServicio | null; disenoNombre: string | null;
  preseleccionar: (tipo: TipoServicio, disenoNombre: string) => void; limpiar: () => void;
}
export const useCotizadorStore = create<CotizadorState>((set) => ({
  tipo: null, disenoNombre: null,
  preseleccionar: (tipo, disenoNombre) => set({ tipo, disenoNombre }),
  limpiar: () => set({ tipo: null, disenoNombre: null }),
}));
