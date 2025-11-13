import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { isValidPassword, useAuth } from '@/context/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AccountScreen() {
  const { user, loading, register, login, logout } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  const next = (params as any)?.next as string | undefined;
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [address, setAddress] = useState('');
  const PHONE_PREFIX = '+56 9';
  const [phoneDigits, setPhoneDigits] = useState('');
  const [busy, setBusy] = useState(false);

  function handlePhoneDigitsChange(input: string) {
    // Keep only digits and limit to 8 characters
    const digits = input.replace(/\D/g, '').slice(0, 8);
    setPhoneDigits(digits);
  }

  async function handleRegister() {
    // basic validation
  const digits = phoneDigits.replace(/\D/g, '').slice(0, 8);
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Atención', 'Por favor completa nombre, email y contraseña.');
      return;
    }
    // password policy: 6-8 chars and at least one symbol
    if (!isValidPassword(password)) {
      Alert.alert('Atención', 'La contraseña debe tener entre 6 y 8 caracteres y contener al menos un símbolo.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Atención', 'Las contraseñas no coinciden.');
      return;
    }
    if (!address.trim() || digits.length !== 8) {
      Alert.alert('Atención', 'Por favor completa dirección y un teléfono válido de 8 dígitos.');
      return;
    }

    setBusy(true);
    const storedPhone = `+569${digits}`; // normalized storage format without spaces
    const res = await register(name.trim(), email.trim(), password, address.trim(), storedPhone);
    setBusy(false);
    if (!res.ok) {
      Alert.alert('Error', res.message || 'No se pudo registrar');
      return;
    }
    // if registration succeeded and a next param exists, redirect there
    if (next) {
      router.push(next as any);
    }
  }

  async function handleLogin() {
    setBusy(true);
    const res = await login(email.trim(), password);
    setBusy(false);
    if (!res.ok) {
      Alert.alert('Error', res.message || 'No se pudo iniciar sesión');
      return;
    }
    // successful login: redirect to next if provided
    if (next) router.push(next as any);
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: 16 + insets.top }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
          <ThemedText type="title">Cuenta</ThemedText>
          {loading ? (
            <ThemedText style={{ marginTop: 16 }}>Cargando...</ThemedText>
          ) : user ? (
            <View style={{ marginTop: 16 }}>
              <ThemedText type="defaultSemiBold">Bienvenido, {user.name}</ThemedText>
              <ThemedText style={{ marginTop: 8 }}>{user.email}</ThemedText>
              <View style={{ height: 8 }} />
              <TouchableOpacity style={styles.outlineButton} onPress={async () => {
                try {
                  const users = await AsyncStorage.getItem('@huertohogar_users_v1');
                  const current = await AsyncStorage.getItem('@huertohogar_current_user_v1');
                  console.log('AsyncStorage users:', users);
                  console.log('AsyncStorage current:', current);
                } catch (e) {
                  console.warn('No se pudo leer AsyncStorage', e);
                }
              }}>
                <Text style={styles.outlineButtonText}>Verificar almacenamiento</Text>
              </TouchableOpacity>
              {user?.isAdmin ? (
                <View style={{ height: 12 }} />
              ) : null}
              {user?.isAdmin ? (
                <TouchableOpacity style={styles.primaryButton} onPress={() => router.push('/admin')}>
                  <Text style={styles.primaryButtonText}>Ingresar al panel administrativo</Text>
                </TouchableOpacity>
              ) : null}
              <View style={{ height: 12 }} />
              <TouchableOpacity style={styles.outlineButton} onPress={() => logout()}>
                <Text style={styles.outlineButtonText}>Cerrar sesión</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ marginTop: 12 }}>
              <View style={styles.switchRow}>
                <TouchableOpacity style={[styles.switchPill, mode === 'login' && styles.switchPillActive]} onPress={() => setMode('login')}>
                  <Text style={[styles.switchPillText, mode === 'login' && styles.switchPillTextActive]}>Iniciar sesión</Text>
                </TouchableOpacity>
                <View style={{ width: 12 }} />
                <TouchableOpacity style={[styles.switchPill, mode === 'register' && styles.switchPillActive]} onPress={() => setMode('register')}>
                  <Text style={[styles.switchPillText, mode === 'register' && styles.switchPillTextActive]}>Registrarse</Text>
                </TouchableOpacity>
              </View>

              {mode === 'register' && (
                <>
                  <View style={styles.field}>
                    <Text style={styles.label}>Nombre</Text>
                    <TextInput placeholder="Nombre" value={name} onChangeText={setName} style={styles.input} autoCapitalize="words" />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.label}>Dirección</Text>
                    <TextInput placeholder="Dirección" value={address} onChangeText={setAddress} style={styles.input} />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.label}>Teléfono</Text>
                    <View style={styles.phoneRow}>
                      <View style={styles.phonePrefixBox}>
                        <Text style={styles.phonePrefixText}>{PHONE_PREFIX}</Text>
                      </View>
                      <TextInput
                        placeholder="12345678"
                        value={phoneDigits}
                        onChangeText={handlePhoneDigitsChange}
                        style={[styles.input, styles.phoneDigitsInput]}
                        keyboardType="phone-pad"
                        maxLength={8}
                      />
                    </View>
                  </View>
                </>
              )}

              <View style={styles.field}>
                <Text style={styles.label}>Email</Text>
                <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" autoCapitalize="none" />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Contraseña</Text>
                <TextInput placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
              </View>

              {mode === 'register' && (
                <View style={styles.field}>
                  <Text style={styles.label}>Confirmar contraseña</Text>
                  <TextInput placeholder="Confirmar contraseña" value={confirm} onChangeText={setConfirm} secureTextEntry style={styles.input} />
                </View>
              )}

              <View style={{ height: 12 }} />
              {mode === 'login' ? (
                <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={busy}>
                  <Text style={styles.primaryButtonText}>{busy ? 'Entrando...' : 'Entrar'}</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.primaryButton} onPress={handleRegister} disabled={busy}>
                  <Text style={styles.primaryButtonText}>{busy ? 'Registrando...' : 'Crear cuenta'}</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  inner: { maxWidth: 760, alignSelf: 'center', width: '100%' },
  input: {
    borderWidth: 1,
    borderColor: '#e6e6e6',
    padding: 12,
    marginTop: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  phonePrefixBox: { paddingVertical: 12, paddingHorizontal: 10, backgroundColor: '#f6f6f6', borderTopLeftRadius: 8, borderBottomLeftRadius: 8, borderWidth: 1, borderColor: '#e6e6e6' },
  phonePrefixText: { color: '#333' },
  phoneDigitsInput: { flex: 1, marginLeft: -1, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  field: { marginTop: 14 },
  label: { fontSize: 13, color: '#444', marginBottom: 6 },
  primaryButton: { backgroundColor: '#2E8B57', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontWeight: '600' },
  outlineButton: { borderWidth: 1, borderColor: '#ddd', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center' },
  outlineButtonText: { color: '#333' },
  switchPill: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#f3f3f3' },
  switchPillActive: { backgroundColor: '#2E8B57' },
  switchPillText: { color: '#333' },
  switchPillTextActive: { color: '#fff' },
});
