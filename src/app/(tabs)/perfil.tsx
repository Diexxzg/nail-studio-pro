import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { supabase } from '@/data/supabase/client';
import { useContainer } from '@/data/container';
import { Body, Button, Card, H1, Screen } from '@/presentation/components/ui';
import { colors, fonts } from '@/presentation/theme/tokens';
import { euro } from '@/shared/utils/format';
import { t } from '@/shared/strings';

const PRECIO_MEMBRESIA = 59;

export default function Perfil() {
  const { pagos } = useContainer();
  const activar = async () => {
    try {
      const url = await pagos.crearEnlace({ monto: PRECIO_MEMBRESIA, concepto: 'Membresía mensual de uñas', modo: 'subscription' });
      await Linking.openURL(url);
    } catch (e) { Alert.alert(t.errores.generico, (e as Error).message); }
  };
  return (
    <Screen style={{ paddingHorizontal: 16 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <H1>{t.tabs.perfil}</H1>
        <Card>
          <Text style={{ fontFamily: fonts.title, fontSize: 20, color: colors.text }}>{t.perfil.membresia}</Text>
          <Body soft>{t.perfil.detalle}</Body>
          <Text style={{ fontFamily: fonts.titleBold, fontSize: 24, color: colors.text, marginVertical: 8 }}>{euro(PRECIO_MEMBRESIA)} / mes</Text>
          <Button label={t.perfil.activar} onPress={activar} />
          <Body soft style={{ marginTop: 12 }}>Pausar o cancelar: gestiona el estado de cada clienta desde su Customer Portal de Stripe o actualiza la tabla memberships.</Body>
        </Card>
        <View style={{ marginTop: 24 }}><Button variant="ghost" label={t.perfil.salir} onPress={() => supabase.auth.signOut()} /></View>
      </ScrollView>
    </Screen>
  );
}
