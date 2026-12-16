import { useState } from 'react';
import { Alert, View } from 'react-native';
import { supabase } from '@/data/supabase/client';
import { Body, Button, Field, H1, Screen } from '@/presentation/components/ui';
import { t } from '@/shared/strings';

export default function Login() {
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const enviar = async () => {
    setCargando(true);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim() });
    setCargando(false);
    if (error) Alert.alert(t.errores.generico, error.message); else setEnviado(true);
  };
  const entrar = async () => {
    setCargando(true);
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: codigo.trim(), type: 'email' });
    setCargando(false);
    if (error) Alert.alert(t.errores.generico, error.message);
  };

  return (
    <Screen style={{ padding: 24, justifyContent: 'center' }}>
      <H1>{t.login.titulo}</H1>
      <Body soft style={{ marginBottom: 24 }}>{t.login.sub}</Body>
      <Field label={t.login.email} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      {enviado && <Field label={t.login.codigo} value={codigo} onChangeText={setCodigo} keyboardType="number-pad" maxLength={6} />}
      <View style={{ marginTop: 8 }}>
        <Button label={enviado ? t.login.entrar : t.login.enviar} loading={cargando} onPress={enviado ? entrar : enviar} />
      </View>
    </Screen>
  );
}
