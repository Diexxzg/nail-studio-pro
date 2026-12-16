import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LayoutAnimation } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useContainer } from '@/data/container';
import { useClientas } from '@/presentation/hooks/useClientas';
import { useCotizadorStore } from '@/presentation/store';
import { Body, Button, Card, Chip, H1, Screen } from '@/presentation/components/ui';
import { colors, fonts } from '@/presentation/theme/tokens';
import { calcularCotizacion, type EntradaCotizacion } from '@/domain/usecases/cotizar';
import { calcularDisponibilidad } from '@/domain/usecases/disponibilidad';
import { crearCitaConAnticipo } from '@/domain/usecases/crearCita';
import { euro, mins } from '@/shared/utils/format';
import { t } from '@/shared/strings';

const tipos: EntradaCotizacion['tipo'][] = ['manicura', 'pedicura', 'gel', 'acrilico'];
const largos: EntradaCotizacion['largo'][] = ['corto', 'medio', 'largo'];
const comps: EntradaCotizacion['complejidad'][] = ['simple', 'media', 'alta'];
const extrasOp: { k: EntradaCotizacion['extras'][number]; l: string }[] = [
  { k: 'nailArt', l: 'Nail art' }, { k: 'piedras', l: 'Piedras' }, { k: 'retiro', l: 'Retiro previo' },
];

export default function Cotizador() {
  const router = useRouter();
  const c = useContainer();
  const pre = useCotizadorStore();
  const { data: clientas } = useClientas();
  const [e, setE] = useState<EntradaCotizacion>({ tipo: pre.tipo ?? 'gel', largo: 'corto', complejidad: 'simple', extras: [] });
  const [clientaId, setClientaId] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  useEffect(() => () => pre.limpiar(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (p: Partial<EntradaCotizacion>) => { LayoutAnimation.easeInEaseOut(); setE((x) => ({ ...x, ...p })); };
  const q = calcularCotizacion(e);

  const reservar = async () => {
    const clienta = clientas?.find((x) => x.id === clientaId);
    if (!clienta) return Alert.alert('Elige una clienta');
    setCargando(true);
    try {
      const hoy = new Date();
      const desde = new Date(hoy); desde.setHours(0, 0, 0, 0);
      const hasta = new Date(desde); hasta.setDate(hasta.getDate() + 14);
      const existentes = await c.citas.listar(desde, hasta);
      let inicio: string | undefined;
      for (let i = 0; i < 14 && !inicio; i++) {
        const dia = new Date(desde); dia.setDate(desde.getDate() + i);
        inicio = calcularDisponibilidad(dia, existentes, q.duracionMin)[0];
      }
      if (!inicio) throw new Error('No hay huecos en 14 días');
      const { enlace } = await crearCitaConAnticipo(c, { clientId: clienta.id, serviceId: null, inicio, duracionMin: q.duracionMin, precio: q.precio, notas: pre.disenoNombre }, q.anticipo);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const tel = (clienta.telefono ?? '').replace(/\D/g, '');
      const msg = encodeURIComponent(`Hola ${clienta.nombre}, para confirmar tu cita paga el anticipo de ${euro(q.anticipo)} en 15 min: ${enlace}`);
      await Linking.openURL(`https://wa.me/${tel}?text=${msg}`);
      router.back();
    } catch (err) { Alert.alert(t.errores.generico, (err as Error).message); }
    finally { setCargando(false); }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
        <H1>{t.cotizador.titulo}</H1>
        {pre.disenoNombre && <Body soft style={{ marginBottom: 8 }}>Diseño: {pre.disenoNombre}</Body>}
        <Row titulo={t.cotizador.servicio}>{tipos.map((x) => <Chip key={x} label={x} active={e.tipo === x} onPress={() => set({ tipo: x })} />)}</Row>
        <Row titulo={t.cotizador.largo}>{largos.map((x) => <Chip key={x} label={x} active={e.largo === x} onPress={() => set({ largo: x })} />)}</Row>
        <Row titulo={t.cotizador.complejidad}>{comps.map((x) => <Chip key={x} label={x} active={e.complejidad === x} onPress={() => set({ complejidad: x })} />)}</Row>
        <Row titulo={t.cotizador.extras}>{extrasOp.map((x) => (
          <Chip key={x.k} label={x.l} active={e.extras.includes(x.k)} onPress={() => set({ extras: e.extras.includes(x.k) ? e.extras.filter((y) => y !== x.k) : [...e.extras, x.k] })} />
        ))}</Row>
        <Card style={{ marginTop: 8 }}>
          <Text style={{ fontFamily: fonts.titleBold, fontSize: 28, color: colors.text }}>{euro(q.precio)}</Text>
          <Body soft>{t.cotizador.duracion}: {mins(q.duracionMin)} · {t.cotizador.anticipo} 30%: {euro(q.anticipo)}</Body>
        </Card>
        <Row titulo="Clienta">{(clientas ?? []).map((x) => <Chip key={x.id} label={x.nombre} active={clientaId === x.id} onPress={() => setClientaId(x.id)} />)}</Row>
        <View style={{ marginTop: 16 }}><Button label={t.cotizador.enviar} loading={cargando} onPress={reservar} /></View>
      </ScrollView>
    </Screen>
  );
}

const Row = ({ titulo, children }: { titulo: string; children: React.ReactNode }) => (
  <View style={{ marginBottom: 12 }}>
    <Body soft style={{ marginBottom: 6 }}>{titulo}</Body>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>{children}</ScrollView>
  </View>
);
