import { useContainer } from '@/data/container';
import { useAsync } from './useAsync';

export function useCitasSemana(inicioSemana: Date) {
  const { citas } = useContainer();
  const fin = new Date(inicioSemana); fin.setDate(fin.getDate() + 7);
  return useAsync(async () => {
    await citas.liberarExpiradas(); // regla de 15 min sin pago
    return citas.listar(inicioSemana, fin);
  }, [inicioSemana.toDateString()]);
}
