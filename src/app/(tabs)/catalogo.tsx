import { useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradientFallback } from '@/presentation/components/overlay';
import { useContainer } from '@/data/container';
import { useAsync } from '@/presentation/hooks/useAsync';
import { useCotizadorStore } from '@/presentation/store';
import { Chip, Empty, H1, Screen } from '@/presentation/components/ui';
import { colors, fonts } from '@/presentation/theme/tokens';
import { euro, mins } from '@/shared/utils/format';
import type { Estilo, TipoServicio } from '@/shared/types';
import { t } from '@/shared/strings';

const estilos: Estilo[] = ['minimal', 'nude', 'frances', 'glitter', '3d'];

export default function Catalogo() {
  const { catalogo } = useContainer();
  const router = useRouter();
  const preseleccionar = useCotizadorStore((s) => s.preseleccionar);
  const [filtro, setFiltro] = useState<Estilo | null>(null);
  const { data, loading } = useAsync(async () => {
    const [d, s] = await Promise.all([catalogo.disenos(), catalogo.servicios()]);
    return d.map((x) => ({ ...x, tipo: (s.find((y) => y.id === x.serviceId)?.tipo ?? 'gel') as TipoServicio }));
  }, []);
  const lista = (data ?? []).filter((d) => !filtro || d.estilo === filtro);

  return (
    <Screen style={{ paddingHorizontal: 12 }}>
      <View style={{ paddingHorizontal: 4 }}><H1>{t.catalogo.titulo}</H1></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 12 }}>
        <Chip label="Todos" active={!filtro} onPress={() => setFiltro(null)} />
        {estilos.map((e) => <Chip key={e} label={e} active={filtro === e} onPress={() => setFiltro(e)} />)}
      </ScrollView>
      <FlatList data={lista} numColumns={2} keyExtractor={(d) => d.id} contentContainerStyle={{ paddingBottom: 120 }}
        columnWrapperStyle={{ gap: 12 }} ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={loading ? null : <Empty text={t.catalogo.vacio} />}
        renderItem={({ item }) => (
          <View style={{ flex: 1, height: 250, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.accent }}>
            {item.imagenUrl && <Image source={{ uri: item.imagenUrl }} style={{ ...absoluteFill }} accessibilityLabel={item.nombre} />}
            <LinearGradientFallback />
            <View style={{ position: 'absolute', bottom: 0, padding: 10, width: '100%' }}>
              <Text style={{ color: '#fff', fontFamily: fonts.title, fontSize: 16 }}>{item.nombre}</Text>
              <Text style={{ color: '#fff', fontFamily: fonts.body, fontSize: 12, marginBottom: 8 }}>{euro(item.precio)} · {mins(item.duracionMin)}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`${t.catalogo.reservar}: ${item.nombre}`}
                onPress={() => { preseleccionar(item.tipo, item.nombre); router.push('/cotizador'); }}
                style={{ minHeight: 44, borderRadius: 999, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontFamily: fonts.bodyBold, fontSize: 13 }}>{t.catalogo.reservar}</Text>
              </Pressable>
            </View>
          </View>
        )} />
    </Screen>
  );
}

const absoluteFill = { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0 };
