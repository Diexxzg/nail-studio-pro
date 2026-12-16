import type { PagoGateway } from '@/domain/repositories';
import { supabase } from '../supabase/client';

// La clave secreta vive solo en la Edge Function; la app nunca la ve.
export const pagoGateway: PagoGateway = {
  async crearEnlace({ monto, concepto, modo = 'payment' }) {
    const { data, error } = await supabase.functions.invoke('create-checkout', { body: { monto, concepto, modo } });
    if (error || !data?.url) throw new Error(error?.message ?? data?.error ?? 'No se pudo crear el enlace');
    return data.url as string;
  },
};
