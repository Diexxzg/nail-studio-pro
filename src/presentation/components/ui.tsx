import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radius, spacing } from '../theme/tokens';

export const Screen = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, style]} edges={['top']}>{children}</SafeAreaView>
);

export const H1 = ({ children }: { children: React.ReactNode }) => <Text accessibilityRole="header" style={s.h1}>{children}</Text>;
export const Body = ({ children, soft, style }: { children: React.ReactNode; soft?: boolean; style?: object }) => (
  <Text style={[s.body, soft && { color: colors.textSoft }, style]}>{children}</Text>
);

export function Button({ label, onPress, variant = 'primary', loading, disabled, a11y }: {
  label: string; onPress: () => void; variant?: 'primary' | 'ghost'; loading?: boolean; disabled?: boolean; a11y?: string;
}) {
  const ghost = variant === 'ghost';
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={a11y ?? label} disabled={disabled || loading}
      onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
      style={({ pressed }) => [s.btn, ghost ? s.btnGhost : s.btnPrimary, (pressed || disabled) && { opacity: 0.7 }]}
    >
      {loading ? <ActivityIndicator color={ghost ? colors.text : '#fff'} /> :
        <Text style={[s.btnText, ghost && { color: colors.text }]}>{label}</Text>}
    </Pressable>
  );
}

export const Card = ({ children, stripe, style }: { children: React.ReactNode; stripe?: string; style?: ViewStyle }) => (
  <View style={[s.card, style]}>
    {stripe ? <View style={[s.stripe, { backgroundColor: stripe }]} /> : null}
    <View style={{ flex: 1, padding: spacing.md }}>{children}</View>
  </View>
);

export const Chip = ({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ selected: !!active }} onPress={onPress}
    style={[s.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
    <Text style={[s.chipText, active && { color: '#fff' }]}>{label}</Text>
  </Pressable>
);

export const Empty = ({ text }: { text: string }) => (
  <View style={{ alignItems: 'center', padding: spacing.xl }}>
    <View style={s.emptyArt} />
    <Body soft style={{ textAlign: 'center', marginTop: spacing.md }}>{text}</Body>
  </View>
);

export const Field = (p: TextInputProps & { label: string }) => (
  <View style={{ marginBottom: spacing.md }}>
    <Text style={s.label}>{p.label}</Text>
    <TextInput accessibilityLabel={p.label} placeholderTextColor={colors.textSoft} {...p} style={[s.input, p.style]} />
  </View>
);

const s = StyleSheet.create({
  h1: { fontFamily: fonts.titleBold, fontSize: 30, color: colors.text, marginBottom: spacing.md },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.text },
  btn: { height: 52, minWidth: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  btnPrimary: { backgroundColor: colors.primary },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  btnText: { fontFamily: fonts.bodyBold, color: '#fff', fontSize: 16 },
  card: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', elevation: 1, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, marginBottom: spacing.sm },
  stripe: { width: 6 },
  chip: { minHeight: 44, paddingHorizontal: spacing.md, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, marginRight: spacing.sm, backgroundColor: colors.surface },
  chipText: { fontFamily: fonts.bodyMedium, color: colors.text, fontSize: 14 },
  emptyArt: { width: 72, height: 72, borderRadius: 36, borderWidth: 1, borderColor: colors.primary, borderStyle: 'dashed' },
  label: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.textSoft, marginBottom: 6 },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: spacing.md, fontFamily: fonts.body, fontSize: 16, color: colors.text },
});
