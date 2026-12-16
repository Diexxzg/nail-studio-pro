import { useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useCitasSemana } from '@/presentation/hooks/useCitas';
import { Body, Button, Card, Empty, H1, Screen } from '@/presentation/components/ui';
import { colors, estadoColor, fonts } from '@/presentation/theme/tokens';
import { diaLargo, euro, hora, mins } from '@/shared/utils/format';
import { t } from '@/shared/strings';

const lunes = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };

export default function Agenda() {
  const router = useRouter();
  const semana = useMemo(lunes, []);
  const { data, loading, refresh } = useCitasSemana(semana);
  const citas = (data ?? []).filter((c) => c.estado !== 'cancelada');

  return (
    <Screen style={{ paddingHorizontal: 16 }}>
      <H1>{t.agenda.titulo}</H1>
      <FlatList
        data={citas} keyExtractor={(c) => c.id} contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        ListEmptyComponent={loading ? null : <Empty text={t.agenda.vacio} />}
        renderItem={({ item, index }) => {
          const nuevoDia = index === 0 || diaLargo(citas[index - 1].inicio) !== diaLargo(item.inicio);
          return (
            <View>
              {nuevoDia && <Text style={{ fontFamily: fonts.title, fontSize: 18, color: colors.text, marginTop: 12, marginBottom: 8 }}>{diaLargo(item.inicio)}</Text>}
              <Pressable accessibilityRole="button" accessibilityLabel={`Cita de ${item.clientaNombre ?? 'clienta'} a las ${hora(item.inicio)}`}
                onPress={() => router.push({ pathname: '/cita/[id]', params: { id: item.id } })}>
                <Card stripe={estadoColor[item.estado]}>
                  <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 16 }}>{hora(item.inicio)} · {item.clientaNombre ?? 'Clienta'}</Text>
                  <Body soft>{mins(item.duracionMin)} · {euro(item.precio)} · {item.estado}</Body>
                </Card>
              </Pressable>
            </View>
          );
        }}
        ListFooterComponent={<View style={{ marginTop: 16 }}><Button label={t.agenda.cotizar} onPress={() => router.push('/cotizador')} /></View>}
      />
    </Screen>
  );
}
