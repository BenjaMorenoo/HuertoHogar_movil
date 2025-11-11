import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/context/auth';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ProfileScreen() {
  const { user, loading, updateProfile } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
    const PHONE_PREFIX = '+56 9';
    const [phoneDigits, setPhoneDigits] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const successTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setAddress(user.address || '');
        // populate last 8 digits if phone stored like +56912345678
        const allDigits = (user.phone || '').replace(/\D/g, '');
        setPhoneDigits(allDigits.slice(-8));
    }
  }, [user]);

  if (loading) {
    return (
      <ThemedView style={{ flex: 1, padding: 16 }}>
        <ThemedText>Cargando...</ThemedText>
      </ThemedView>
    );
  }

  if (!user) {
    return (
      <ThemedView style={{ flex: 1, padding: 16 }}>
        <View style={styles.emptyState}>
          <ThemedText type="title" style={styles.emptyTitle}>
            No estás conectado
          </ThemedText>
          <ThemedText style={styles.emptySubtitle}>
            Inicia sesión o crea una cuenta para ver y editar tu perfil.
          </ThemedText>

          <View style={styles.emptyButtonsRow}>
            <TouchableOpacity style={styles.primaryButton} onPress={() => router.push('/account')}>
              <Text style={styles.primaryButtonText}>Ir a Cuenta</Text>
            </TouchableOpacity>
            <View style={{ width: 12 }} />
            <TouchableOpacity style={styles.outlineButton} onPress={() => router.push('/account')}>
              <Text style={styles.outlineButtonText}>Crear cuenta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ThemedView>
    );
  }

  async function handleSave() {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Atención', 'Por favor completa nombre y email.');
      return;
    }

      const digits = phoneDigits.replace(/\D/g, '').slice(0, 8);
      if (!address.trim() || digits.length !== 8) {
        Alert.alert('Atención', 'Por favor completa dirección y un teléfono válido de 8 dígitos.');
        return;
      }

    setBusy(true);
      const storedPhone = `+569${digits}`;
      const res = await updateProfile({ name: name.trim(), email: email.trim(), password: password || undefined, address: address.trim(), phone: storedPhone });
    setBusy(false);
    if (!res.ok) Alert.alert('Error', res.message || 'No se pudo actualizar');
    else {
      // show a non-blocking success message for a short while
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
      setSuccessMsg('Perfil actualizado');
      successTimeoutRef.current = setTimeout(() => setSuccessMsg(''), 2000);
    }
  }

  // Simple avatar placeholder with initials
  const initials = (user.name || name || '')
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
          <ThemedText type="title">Editar perfil</ThemedText>

          <View style={styles.avatarRow}>
            <View style={styles.avatarCircle}>
              <ThemedText type="title" style={styles.avatarInitials}>
                {initials || '?'}
              </ThemedText>
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <ThemedText type="defaultSemiBold">{user.name || 'Tu nombre'}</ThemedText>
              <ThemedText style={{ marginTop: 4, color: '#666' }}>{user.email}</ThemedText>
              <TouchableOpacity style={styles.changePicButton} onPress={() => Alert.alert('Cambiar foto', 'Funcionalidad no implementada')}>
                <ThemedText style={{ color: '#2E8B57' }}>Cambiar foto</ThemedText>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Nombre</ThemedText>
            <TextInput placeholder="Nombre" value={name} onChangeText={setName} style={styles.input} />
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Email</ThemedText>
            <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" autoCapitalize="none" />
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Dirección</ThemedText>
            <TextInput placeholder="Dirección" value={address} onChangeText={setAddress} style={styles.input} />
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Teléfono</ThemedText>
            <View style={styles.phoneRow}>
              <View style={styles.phonePrefixBox}>
                <Text style={styles.phonePrefixText}>{PHONE_PREFIX}</Text>
              </View>
              <TextInput
                placeholder="12345678"
                value={phoneDigits}
                onChangeText={setPhoneDigits}
                style={[styles.input, styles.phoneDigitsInput]}
                keyboardType="phone-pad"
                maxLength={8}
              />
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Nueva contraseña (opcional)</ThemedText>
            <TextInput placeholder="Nueva contraseña (opcional)" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
          </View>

          <View style={{ height: 18 }} />
          <TouchableOpacity style={[styles.saveButton, busy && styles.saveButtonDisabled]} onPress={handleSave} disabled={busy}>
            <ThemedText style={[styles.saveButtonText]}>{busy ? 'Guardando...' : 'Guardar cambios'}</ThemedText>
          </TouchableOpacity>
          {successMsg ? (
            <View style={styles.toast}>
              <ThemedText style={styles.toastText}>{successMsg}</ThemedText>
            </View>
          ) : null}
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
  avatarRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18 },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#2E8B57',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { color: '#fff', fontSize: 20 },
  changePicButton: { marginTop: 8 },
  field: { marginTop: 14 },
  label: { fontSize: 13, color: '#444', marginBottom: 6 },
  saveButton: {
    backgroundColor: '#2E8B57',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonDisabled: { backgroundColor: '#98cbb1' },
  saveButtonText: { color: '#fff', fontWeight: '600' },
  toast: {
    marginTop: 12,
    padding: 10,
    backgroundColor: '#e6fff0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bfe8d6',
    alignItems: 'center',
  },
  toastText: { color: '#2E8B57' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyTitle: { fontSize: 20, marginBottom: 8 },
  emptySubtitle: { color: '#666', textAlign: 'center', marginBottom: 16 },
  emptyButtonsRow: { flexDirection: 'row', marginTop: 8 },
  primaryButton: { backgroundColor: '#2E8B57', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontWeight: '600' },
  outlineButton: { borderWidth: 1, borderColor: '#ddd', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center' },
  outlineButtonText: { color: '#333' },
  phoneRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  phonePrefixBox: { paddingVertical: 12, paddingHorizontal: 10, backgroundColor: '#f6f6f6', borderTopLeftRadius: 8, borderBottomLeftRadius: 8, borderWidth: 1, borderColor: '#e6e6e6' },
  phonePrefixText: { color: '#333' },
  phoneDigitsInput: { flex: 1, marginLeft: -1, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
});
