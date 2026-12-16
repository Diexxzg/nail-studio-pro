export interface RecordatorioPush { en: Date; titulo: string; cuerpo: string }

/** Kit de cuidado: consejos al terminar y recordatorio de retiro a las 3 semanas. */
export function kitPostServicio(completadaEn: Date, enlaceProductos: string): RecordatorioPush[] {
  const ms = (d: number) => new Date(completadaEn.getTime() + d * 86400000);
  return [
    { en: new Date(completadaEn.getTime() + 60 * 60000), titulo: 'Cuida tus uñas', cuerpo: 'Aceite en cutículas a diario y evita el agua muy caliente las primeras 24 h.' },
    { en: ms(14), titulo: 'Refuerza tu manicura', cuerpo: `Aceite de cutículas y removedor suave: ${enlaceProductos}` },
    { en: ms(21), titulo: 'Toca retirar', cuerpo: 'Han pasado 3 semanas. Reserva tu retiro y nuevo set.' },
  ];
}
