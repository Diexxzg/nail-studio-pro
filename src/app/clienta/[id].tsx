import { useState } from 'react';
import { Alert, Image, ScrollView, Switch, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useContainer } from '@/data/container';
import { useAsync } from '@/presentation/hooks/useAsync';
import { useClienta } from '@/presentation/hooks/useClientas';
import { Body, Button, Card, Empty, Field, H1, Screen } from '@/presentation/components/ui';
import { colors, fonts, estadoColor } from '@/presentation/theme/tokens';
import { diaLargo } from '@/shared/utils/format';
import { t } from '@/shared/strings';

export default function Clienta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useContainer();
  const { data: cl, refresh } = useClienta(id);
  const { data: citas, refresh: refrescarCitas } = useAsync(async () => {
    const hoy = new Date(); const d = new Date(hoy); d.setFullYear(hoy.getFullYear() - 2);
    const h = new Date(hoy); h.setFullYear(hoy.getFullYear() + 1);
    return (await c.citas.listar(d, h)).filter((x) => x.clientId === id).reverse();
  }, [id]);
  const [alergias, setAlergias] = useState<string | null>(null);
  const [notas, setNotas] = useState<string | null>(null);
  if (!cl) return <Screen />;

  const guardar = async () => { await c.clientas.actualizar(cl.id, { alergias: alergias ?? cl.alergias, notas: notas ?? cl.notas }); await refresh(); };
  const consent = async (v: boolean) => { await c.clientas.actualizar(cl.id, { consentimientoFotos: v }); await refresh(); };

  const foto = async (citaId: string, campo: 'fotoAntes' | 'fotoDespues') => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (r.canceled) return;
    try {
      const url = await c.imagenes.subir(r.assets[0].uri, `clientas/${cl.id}`);
      await c.citas.subirFoto(citaId, campo, url);
      await refrescarCitas();
    } catch (e) { Alert.alert(t.errores.generico, (e as Error).message); }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
        <H1>{cl.nombre}</H1>
        <Field label={t.clienta.alergias} defaultValue={cl.alergias ?? ''} onChangeText={setAlergias} />
        <Body soft style={{ marginBottom: 12 }}>{t.clienta.productos}: {cl.productosUsados ?? '—'}</Body>
        <Field label={t.clienta.notas} defaultValue={cl.notas ?? ''} onChangeText={setNotas} multiline />
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, minHeight: 44 }}>
          <Switch accessibilityLabel={t.clienta.consentimiento} value={cl.consentimientoFotos} onValueChange={consent} trackColor={{ true: colors.primary, false: colors.border }} />
          <Body style={{ flex: 1, marginLeft: 12 }}>{t.clienta.consentimiento}</Body>
        </View>
        <Button label="Guardar" variant="ghost" onPress={guardar} />

        <Text style={{ fontFamily: fonts.title, fontSize: 22, color: colors.text, marginVertical: 16 }}>{t.clienta.historial}</Text>
        {(citas ?? []).length === 0 && <Empty text={t.clienta.vacioHistorial} />}
        {(citas ?? []).map((ci, i, arr) => (
          <View key={ci.id} style={{ flexDirection: 'row' }}>
            <View style={{ alignItems: 'center', width: 20 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: estadoColor[ci.estado], marginTop: 18 }} />
              {i < arr.length - 1 && <View style={{ flex: 1, width: 1, backgroundColor: colors.border }} />}
            </View>
            <View style={{ flex: 1 }}>
              <Card>
                <Body>{diaLargo(ci.inicio)} · {ci.estado}</Body>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  {(['fotoAntes', 'fotoDespues'] as const).map((k) => ci[k]
                    ? <Image key={k} source={{ uri: ci[k] as string }} accessibilityLabel={k === 'fotoAntes' ? 'Foto antes' : 'Foto después'} style={{ flex: 1, height: 110, borderRadius: 12 }} />
                    : <View key={k} style={{ flex: 1 }}><Button variant="ghost" label={k === 'fotoAntes' ? 'Antes' : 'Después'} a11y={`${t.clienta.subirFoto} ${k === 'fotoAntes' ? 'antes' : 'después'}`} onPress={() => foto(ci.id, k)} /></View>)}
                </View>
              </Card>
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
