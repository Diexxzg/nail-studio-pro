import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { PlayfairDisplay_600SemiBold, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { ContainerProvider } from '@/data/container';
import { useAuthBootstrap, useAuth } from '@/presentation/hooks/useAuth';
import { registrarPush } from '@/presentation/hooks/useNotificaciones';
import { colors } from '@/presentation/theme/tokens';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsOk] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, PlayfairDisplay_600SemiBold, PlayfairDisplay_700Bold });
  useAuthBootstrap();
  const { session, listo } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!listo || !fontsOk) return;
    void SplashScreen.hideAsync();
    const enLogin = segments[0] === 'login';
    if (!session && !enLogin) router.replace('/login');
    if (session && enLogin) { router.replace('/'); void registrarPush(); }
  }, [session, listo, fontsOk, segments, router]);

  if (!fontsOk) return null;
  return (
    <ContainerProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="cotizador" options={{ presentation: 'modal' }} />
      </Stack>
    </ContainerProvider>
  );
}
