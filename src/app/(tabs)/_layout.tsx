import { StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Text } from 'react-native';
import { colors, fonts } from '@/presentation/theme/tokens';
import { t } from '@/shared/strings';

const icon = (glyph: string) => ({ color }: { color: string }) => <Text style={{ fontSize: 20, color }}>{glyph}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textSoft,
      tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 12 },
      tabBarStyle: { position: 'absolute', backgroundColor: 'transparent', borderTopColor: colors.border, height: 64 },
      tabBarBackground: () => <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />,
    }}>
      <Tabs.Screen name="index" options={{ title: t.tabs.agenda, tabBarIcon: icon('◷') }} />
      <Tabs.Screen name="clientas" options={{ title: t.tabs.clientas, tabBarIcon: icon('♡') }} />
      <Tabs.Screen name="catalogo" options={{ title: t.tabs.catalogo, tabBarIcon: icon('❖') }} />
      <Tabs.Screen name="perfil" options={{ title: t.tabs.perfil, tabBarIcon: icon('○') }} />
    </Tabs>
  );
}
