import type { ClientaRepository, PagoGateway } from '../repositories';

export type Notificador = (pushToken: string, titulo: string, cuerpo: string) => Promise<void>;

/** Al cancelar un turno, avisa a las clientas en espera con enlace de pago exprés. */
export async function notificarListaEspera(
  d: { clientas: ClientaRepository; pagos: PagoGateway; notificar: Notificador },
  anticipo: number,
) {
  const espera = await d.clientas.enListaEspera();
  if (!espera.length) return 0;
  const enlace = await d.pagos.crearEnlace({ monto: anticipo, concepto: 'Anticipo turno liberado' });
  await Promise.all(
    espera.filter((e) => e.pushToken).map((e) =>
      d.notificar(e.pushToken as string, 'Se liberó un turno', `Resérvalo ahora: ${enlace}`)),
  );
  return espera.length;
}
