import type { EstadoCita, Estilo, TipoServicio } from '@/shared/types';

export interface Clienta {
  id: string; nombre: string; telefono: string | null; alergias: string | null;
  productosUsados: string | null; notas: string | null; consentimientoFotos: boolean;
}
export interface Servicio {
  id: string; nombre: string; tipo: TipoServicio; precioBase: number; duracionMin: number;
}
export interface Diseno {
  id: string; nombre: string; estilo: Estilo; imagenUrl: string | null;
  precio: number; duracionMin: number; serviceId: string | null;
}
export interface Cita {
  id: string; clientId: string; clientaNombre?: string; serviceId: string | null; inicio: string;
  duracionMin: number; precio: number; estado: EstadoCita; expiraPago: string | null;
  fotoAntes: string | null; fotoDespues: string | null; notas: string | null;
}
export interface Pago { id: string; appointmentId: string | null; monto: number; tipo: 'anticipo' | 'producto' | 'membresia'; estado: 'pendiente' | 'pagado' | 'fallido'; }
export interface Membresia { id: string; clientId: string; estado: 'activa' | 'pausada' | 'cancelada'; }
