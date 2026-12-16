import type { Cita, Clienta, Diseno, Servicio } from '../entities';
import type { EstadoCita } from '@/shared/types';

export interface CitaRepository {
  listar(desde: Date, hasta: Date): Promise<Cita[]>;
  crear(c: Omit<Cita, 'id' | 'estado' | 'expiraPago' | 'fotoAntes' | 'fotoDespues' | 'clientaNombre'>): Promise<Cita>;
  obtener(id: string): Promise<Cita | null>;
  actualizarEstado(id: string, estado: EstadoCita): Promise<void>;
  liberarExpiradas(): Promise<void>;
  subirFoto(id: string, campo: 'fotoAntes' | 'fotoDespues', url: string): Promise<void>;
}
export interface ClientaRepository {
  listar(): Promise<Clienta[]>;
  obtener(id: string): Promise<Clienta | null>;
  actualizar(id: string, cambios: Partial<Clienta>): Promise<void>;
  enListaEspera(): Promise<{ id: string; pushToken: string | null }[]>;
}
export interface CatalogoRepository {
  servicios(): Promise<Servicio[]>;
  disenos(): Promise<Diseno[]>;
}
export interface PagoGateway {
  crearEnlace(p: { monto: number; concepto: string; modo?: 'payment' | 'subscription' }): Promise<string>;
}
export interface ImagenStorage {
  subir(uri: string, carpeta: string): Promise<string>;
}
