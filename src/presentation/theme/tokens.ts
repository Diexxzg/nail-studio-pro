export const colors = {
  bg: '#FDF8F6',
  surface: '#FFFFFF',
  primary: '#C9A9A6',
  secondary: '#B8A1C9',
  accent: '#E8C4C4',
  text: '#2D2422',
  textSoft: '#6F605C', // oscurecido ligeramente para contraste AA sobre fondo cálido
  success: '#A8C3A0',
  error: '#D99B9B',
  border: 'rgba(45,36,34,0.08)',
} as const;

export const fonts = {
  title: 'PlayfairDisplay_600SemiBold',
  titleBold: 'PlayfairDisplay_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodyBold: 'Inter_600SemiBold',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { card: 16, pill: 999 } as const;

export const estadoColor = {
  pendiente: colors.accent,
  confirmada: colors.success,
  completada: colors.secondary,
  cancelada: colors.error,
} as const;
