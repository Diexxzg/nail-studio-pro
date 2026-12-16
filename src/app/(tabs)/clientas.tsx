import { FlatList, Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useClientas } from '@/presentation/hooks/useClientas';
import { Body, Card, Empty, H1, Screen } from '@/presentation/components/ui';
import { colors, fonts } from '@/presentation/theme/tokens';
import { t } from '@/shared/strings';

export default function Clientas() {
  const router = useRouter();
  const { data, loading } = useClientas();
  return (
    <Screen style={{ paddingHorizontal: 16 }}>
      <H1>{t.clientas.titulo}</H1>
      <FlatList data={data ?? []} keyExtractor={(c) => c.id} contentContainerStyle={{ paddingBottom: 120 }}
        ListEmptyComponent={loading ? null : <Empty text={t.clientas.vacio} />}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" accessibilityLabel={`Abrir historial de ${item.nombre}`}
            onPress={() => router.push({ pathname: '/clienta/[id]', params: { id: item.id } })}>
            <Card>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text }}>{item.nombre}</Text>
              <Body soft>{item.telefono ?? 'Sin teléfono'}</Body>
            </Card>
          </Pressable>
        )} />
    </Screen>
  );
}
