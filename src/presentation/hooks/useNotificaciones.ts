import * as Notifications from 'expo-notifications';
import { supabase } from '@/data/supabase/client';
import type { RecordatorioPush } from '@/domain/usecases/postServicio';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false } as Notifications.NotificationBehavior),
});

export async function registrarPush(): Promise<void> {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;
  const token = (await Notifications.getExpoPushTokenAsync()).data;
  const { data } = await supabase.auth.getUser();
  if (data.user) await supabase.from('profiles').update({ push_token: token }).eq('id', data.user.id);
}

/** Programa localmente el kit de cuidado (retoque a 3 semanas) en el dispositivo. */
export async function programarKit(items: RecordatorioPush[]) {
  await Promise.all(items.map((i) => Notifications.scheduleNotificationAsync({
    content: { title: i.titulo, body: i.cuerpo },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: i.en },
  })));
}
