import type { Cita, Clienta, Diseno, Servicio } from '@/domain/entities';

type Row = Record<string, any>; // filas crudas de PostgREST; se tipan al salir del mapper

export const mapClienta = (r: Row): Clienta => ({
  id: r.id, nombre: r.nombre, telefono: r.telefono, alergias: r.alergias,
  productosUsados: r.productos_usados, notas: r.notas, consentimientoFotos: r.consentimiento_fotos,
});
export const mapServicio = (r: Row): Servicio => ({
  id: r.id, nombre: r.nombre, tipo: r.tipo, precioBase: Number(r.precio_base), duracionMin: r.duracion_min,
});
export const mapDiseno = (r: Row): Diseno => ({
  id: r.id, nombre: r.nombre, estilo: r.estilo, imagenUrl: r.imagen_url,
  precio: Number(r.precio), duracionMin: r.duracion_min, serviceId: r.service_id,
});
export const mapCita = (r: Row): Cita => ({
  id: r.id, clientId: r.client_id, clientaNombre: r.clients?.nombre, serviceId: r.service_id,
  inicio: r.inicio, duracionMin: r.duracion_min, precio: Number(r.precio), estado: r.estado,
  expiraPago: r.expira_pago, fotoAntes: r.foto_antes, fotoDespues: r.foto_despues, notas: r.notas,
});
