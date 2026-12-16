import type { CitaRepository, PagoGateway } from '../repositories';
import type { Cita } from '../entities';

export interface Deps { citas: CitaRepository; pagos: PagoGateway }

/** Crea la cita en 'pendiente' (se libera a los 15 min sin pago) y devuelve el enlace del anticipo. */
export async function crearCitaConAnticipo(
  d: Deps,
  datos: Parameters<CitaRepository['crear']>[0],
  anticipo: number,
): Promise<{ cita: Cita; enlace: string }> {
  const cita = await d.citas.crear(datos);
  const enlace = await d.pagos.crearEnlace({ monto: anticipo, concepto: `Anticipo cita ${new Date(datos.inicio).toLocaleDateString('es-ES')}` });
  return { cita, enlace };
}
