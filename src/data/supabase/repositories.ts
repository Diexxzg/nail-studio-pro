import type { CatalogoRepository, CitaRepository, ClientaRepository } from '@/domain/repositories';
import { supabase } from './client';
import { mapCita, mapClienta, mapDiseno, mapServicio } from './mappers';

const ownerId = async () => {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error('Sin sesión');
  return data.user.id;
};
const ok = <T>(r: { data: T | null; error: { message: string } | null }): T => {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
};

export const citaRepo: CitaRepository = {
  async listar(desde, hasta) {
    const rows = ok(await supabase.from('appointments').select('*, clients(nombre)')
      .gte('inicio', desde.toISOString()).lt('inicio', hasta.toISOString()).order('inicio'));
    return rows.map(mapCita);
  },
  async crear(c) {
    const expira = new Date(Date.now() + 15 * 60000).toISOString();
    const row = ok(await supabase.from('appointments').insert({
      owner_id: await ownerId(), client_id: c.clientId, service_id: c.serviceId, inicio: c.inicio,
      duracion_min: c.duracionMin, precio: c.precio, notas: c.notas, estado: 'pendiente', expira_pago: expira,
    }).select('*, clients(nombre)').single());
    return mapCita(row);
  },
  async obtener(id) {
    const { data } = await supabase.from('appointments').select('*, clients(nombre)').eq('id', id).maybeSingle();
    return data ? mapCita(data) : null;
  },
  async actualizarEstado(id, estado) {
    ok(await supabase.from('appointments').update({ estado, expira_pago: null }).eq('id', id).select());
  },
  async liberarExpiradas() { await supabase.rpc('liberar_citas_expiradas'); },
  async subirFoto(id, campo, url) {
    const col = campo === 'fotoAntes' ? 'foto_antes' : 'foto_despues';
    ok(await supabase.from('appointments').update({ [col]: url }).eq('id', id).select());
  },
};

export const clientaRepo: ClientaRepository = {
  async listar() { return ok(await supabase.from('clients').select('*').order('nombre')).map(mapClienta); },
  async obtener(id) {
    const { data } = await supabase.from('clients').select('*').eq('id', id).maybeSingle();
    return data ? mapClienta(data) : null;
  },
  async actualizar(id, c) {
    const patch: Record<string, unknown> = {};
    if (c.alergias !== undefined) patch.alergias = c.alergias;
    if (c.productosUsados !== undefined) patch.productos_usados = c.productosUsados;
    if (c.notas !== undefined) patch.notas = c.notas;
    if (c.consentimientoFotos !== undefined) patch.consentimiento_fotos = c.consentimientoFotos;
    ok(await supabase.from('clients').update(patch).eq('id', id).select());
  },
  async enListaEspera() {
    const rows = ok(await supabase.from('clients').select('id, push_token').eq('en_lista_espera', true));
    return rows.map((r: { id: string; push_token: string | null }) => ({ id: r.id, pushToken: r.push_token }));
  },
};

export const catalogoRepo: CatalogoRepository = {
  async servicios() { return ok(await supabase.from('services').select('*').order('nombre')).map(mapServicio); },
  async disenos() { return ok(await supabase.from('designs').select('*').order('nombre')).map(mapDiseno); },
};
