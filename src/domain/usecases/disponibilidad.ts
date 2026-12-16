import type { Cita } from '../entities';

/** Devuelve huecos libres (inicio ISO) para un día, dada la jornada y duración requerida. */
export function calcularDisponibilidad(
  dia: Date, citas: Cita[], duracionMin: number, jornada = { desde: 9, hasta: 19 }, pasoMin = 30,
): string[] {
  const ocupadas = citas
    .filter((c) => c.estado !== 'cancelada')
    .map((c) => ({ ini: +new Date(c.inicio), fin: +new Date(c.inicio) + c.duracionMin * 60000 }));
  const huecos: string[] = [];
  const base = new Date(dia); base.setHours(jornada.desde, 0, 0, 0);
  const fin = new Date(dia); fin.setHours(jornada.hasta, 0, 0, 0);
  for (let t = +base; t + duracionMin * 60000 <= +fin; t += pasoMin * 60000) {
    const choca = ocupadas.some((o) => t < o.fin && t + duracionMin * 60000 > o.ini);
    if (!choca && t > Date.now()) huecos.push(new Date(t).toISOString());
  }
  return huecos;
}
