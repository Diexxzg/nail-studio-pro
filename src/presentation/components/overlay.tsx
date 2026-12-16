import { View } from 'react-native';

// Degradado simulado con capas (evita una dependencia nativa extra).
export const LinearGradientFallback = () => (
  <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%' }}>
    {[0.05, 0.12, 0.2, 0.3, 0.42].map((o, i) => (
      <View key={i} style={{ flex: 1, backgroundColor: `rgba(45,36,34,${o})` }} />
    ))}
  </View>
);
