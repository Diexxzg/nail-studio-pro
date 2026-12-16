import { Alert, Linking, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useContainer } from '@/data/container';
import { useAsync } from '@/presentation/hooks/useAsync';
import { programarKit } from '@/presentation/hooks/useNotificaciones';
import { kitPostServicio } from '@/domain/usecases/postServicio';
import { notificarListaEspera } from '@/domain/usecases/listaEspera';
import { Body, Button, Card, H1, Screen } from '@/presentation/components/ui';
import { estadoColor } from '@/presentation/theme/tokens';
import { diaLargo, euro, hora, mins } from '@/shared/utils/format';
import { t } from '@/shared/strings';

const enviarPush = async (to: string, title: string, body: string) => {
  await fetch('https://exp.host/--/api/v2/push/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to, title, body }) });
};

export default function DetalleCita() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const c = useContainer();
  const { data: cita, refresh } = useAsync(() => c.citas.obtener(id), [id]);
  if (!cita) return <Screen />;

  const cobrar = async () => {
    try { await Linking.openURL(await c.pagos.crearEnlace({ monto: cita.precio * 0.3, concepto: 'Anticipo de cita' })); }
    catch (e) { Alert.alert(t.errores.generico, (e as Error).message); }
  };
  const cambiar = async (estado: 'confirmada' | 'completada' | 'cancelada') => {
    await c.citas.actualizarEstado(cita.id, estado);
    if (estado === 'completada') await programarKit(kitPostServicio(new Date(), 'https://tu-tienda.example/cuidado'));
    if (estado === 'cancelada') await notificarListaEspera({ clientas: c.clientas, pagos: c.pagos, notificar: enviarPush }, cita.precio * 0.3);
    await refresh();
    if (estado === 'cancelada') router.back();
  };

  return (
    <Screen style={{ padding: 16 }}>
      <H1>{cita.clientaNombre ?? 'Cita'}</H1>
      <Card stripe={estadoColor[cita.estado]}>
        <Body>{diaLargo(cita.inicio)} · {hora(cita.inicio)}</Body>
        <Body soft>{mins(cita.duracionMin)} · {euro(cita.precio)} · {cita.estado}</Body>
        {cita.notas ? <Body soft>{cita.notas}</Body> : null}
      </Card>
      <View style={{ gap: 12, marginTop: 16 }}>
        {cita.estado === 'pendiente' && <Button label={t.cita.confirmar} onPress={cobrar} />}
        {cita.estado === 'pendiente' && <Button variant="ghost" label="Marcar como confirmada" onPress={() => cambiar('confirmada')} />}
        {cita.estado === 'confirmada' && <Button label={t.cita.completar} onPress={() => cambiar('completada')} />}
        {(cita.estado === 'pendiente' || cita.estado === 'confirmada') && <Button variant="ghost" label={t.cita.cancelar} onPress={() => cambiar('cancelada')} />}
      </View>
    </Screen>
  );
}
