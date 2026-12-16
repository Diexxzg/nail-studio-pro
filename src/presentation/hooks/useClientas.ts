import { useContainer } from '@/data/container';
import { useAsync } from './useAsync';

export const useClientas = () => { const { clientas } = useContainer(); return useAsync(() => clientas.listar(), []); };
export const useClienta = (id: string) => { const { clientas } = useContainer(); return useAsync(() => clientas.obtener(id), [id]); };
