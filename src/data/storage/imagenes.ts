import type { ImagenStorage } from '@/domain/repositories';
import { supabase } from '../supabase/client';

export const imagenStorage: ImagenStorage = {
  async subir(uri, carpeta) {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error('Sin sesión');
    const buf = await (await fetch(uri)).arrayBuffer();
    const path = `${u.user.id}/${carpeta}/${Date.now()}.jpg`;
    const { error } = await supabase.storage.from('fotos').upload(path, buf, { contentType: 'image/jpeg' });
    if (error) throw new Error(error.message);
    return supabase.storage.from('fotos').getPublicUrl(path).data.publicUrl;
  },
};
