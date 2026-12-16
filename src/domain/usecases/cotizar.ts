import type { TipoServicio } from '@/shared/types';

export interface TablaPrecios {
  base: Record<TipoServicio, { precio: number; min: number }>;
  largo: Record<'corto' | 'medio' | 'largo', { precio: number; min: number }>;
  complejidad: Record<'simple' | 'media' | 'alta', { precio: number; min: number }>;
  extras: Record<'nailArt' | 'piedras' | 'retiro', { precio: number; min: number }>;
}

// Tabla configurable: en producción cárgala desde Supabase o ajusta aquí.
export const preciosPorDefecto: TablaPrecios = {
  base: { manicura: { precio: 20, min: 45 }, pedicura: { precio: 30, min: 60 }, gel: { precio: 28, min: 60 }, acrilico: { precio: 45, min: 90 } },
  largo: { corto: { precio: 0, min: 0 }, medio: { precio: 5, min: 10 }, largo: { precio: 10, min: 20 } },
  complejidad: { simple: { precio: 0, min: 0 }, media: { precio: 8, min: 15 }, alta: { precio: 18, min: 30 } },
  extras: { nailArt: { precio: 10, min: 15 }, piedras: { precio: 6, min: 10 }, retiro: { precio: 8, min: 15 } },
};

export interface EntradaCotizacion {
  tipo: TipoServicio; largo: keyof TablaPrecios['largo'];
  complejidad: keyof TablaPrecios['complejidad']; extras: (keyof TablaPrecios['extras'])[];
  miembro?: boolean; anticipoPct?: number;
}

export function calcularCotizacion(e: EntradaCotizacion, t: TablaPrecios = preciosPorDefecto) {
  const partes = [t.base[e.tipo], t.largo[e.largo], t.complejidad[e.complejidad], ...e.extras.map((x) => t.extras[x])];
  let total = partes.reduce((s, p) => s + p.precio, 0);
  if (e.miembro) total *= 0.9; // 10% membresía
  const duracionMin = partes.reduce((s, p) => s + p.min, 0);
  const precio = Math.round(total * 100) / 100;
  const anticipo = Math.round(precio * ((e.anticipoPct ?? 30) / 100) * 100) / 100;
  return { precio, duracionMin, anticipo };
}
