import { addProduct, deleteProduct, getProducts, Product, updateProduct } from '@/app/lib/products';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/context/auth';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

export default function AdminScreen() {
  const { user, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Product>>({});
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (user && user.isAdmin) loadProducts();
  }, [user]);

  async function loadProducts() {
    const list = await getProducts();
    setProducts(list);
  }

  async function handleLogin() {
    setLoading(true);
    const res = await login(email.trim(), password);
    setLoading(false);
    if (!res.ok) Alert.alert('Error', res.message || 'No se pudo iniciar sesión');
  }

  async function handleStartEdit(p: Product) {
    setEditingId(p.id);
    setForm({ ...p });
  }

  async function handleSaveEdit() {
    if (!editingId) return;
    try {
      // normalize practices if provided as CSV string
      const changes: any = { ...(form as any) };
      if (changes.sustainablePractices && typeof changes.sustainablePractices === 'string') {
        changes.sustainablePractices = String(changes.sustainablePractices).split(',').map((s: string) => s.trim()).filter(Boolean);
      }
      // ensure suggestedRecipe is a string
      if (changes.suggestedRecipe && typeof changes.suggestedRecipe !== 'string') {
        changes.suggestedRecipe = String(changes.suggestedRecipe);
      }
      await updateProduct(editingId, changes as Partial<Product>);
      await loadProducts();
      setEditingId(null);
      setForm({});
      Alert.alert('OK', 'Producto actualizado');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo guardar');
    }
  }

  async function handleDelete(id: string) {
    Alert.alert('Confirmar', '¿Eliminar producto?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await deleteProduct(id);
          await loadProducts();
        },
      },
    ]);
  }

  async function handleAddNew() {
    // validate minimal fields
    if (!form.name || !form.priceCLP) {
      Alert.alert('Atención', 'Nombre y precio son requeridos');
      return;
    }
    // normalize sustainable practices (allow comma-separated string or array)
    let practices: string[] = [];
    if (Array.isArray(form.sustainablePractices)) practices = form.sustainablePractices as string[];
    else if (typeof form.sustainablePractices === 'string') practices = String(form.sustainablePractices).split(',').map((s) => s.trim()).filter(Boolean);

    const newProduct: Product = {
      id: `P${Date.now()}`,
      sku: `SKU${Date.now()}`,
      name: String(form.name),
      category: String(form.category || 'Productos Orgánicos'),
      priceCLP: Number(form.priceCLP),
      stockKilos: Number(form.stockKilos || 0),
      description: String(form.description || ''),
      origin: String(form.origin || ''),
      image: String(form.image || ''),
      sustainablePractices: practices,
      suggestedRecipe: String(form.suggestedRecipe || ''),
    } as Product;
    await addProduct(newProduct);
    setForm({});
    setAdding(false);
    await loadProducts();
  }

  async function pickImage() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permisos necesarios', 'Permite el acceso a la galería para seleccionar imágenes.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: true,
      });
      // modern API: result.canceled and result.assets
      // @ts-ignore
      if (result.canceled) return;
      // @ts-ignore
      const uri = result.assets?.[0]?.uri ?? (result as any).uri;
      if (uri) setForm((s) => ({ ...s, image: uri }));
    } catch (e) {
      console.warn('pickImage error', e);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  }

  if (!user || !user.isAdmin) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title">Acceso Administrador</ThemedText>
        <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} autoCapitalize="none" />
        <TextInput placeholder="Contraseña" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
        <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={loading}>
          <Text style={styles.primaryButtonText}>{loading ? 'Entrando...' : 'Entrar como administrador'}</Text>
        </TouchableOpacity>
        <ThemedText style={{ marginTop: 12, color: '#666' }}>Usa las credenciales de trabajador para acceder.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Panel Administrador</ThemedText>
      <TouchableOpacity style={styles.outlineButton} onPress={async () => { await logout(); }}>
        <Text style={styles.outlineButtonText}>Cerrar sesión</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.primaryButton, { marginTop: 12 }]} onPress={() => { setAdding((s) => !s); setEditingId(null); setForm({}); }}>
        <Text style={styles.primaryButtonText}>{adding ? 'Cancelar' : 'Agregar producto'}</Text>
      </TouchableOpacity>

      <Modal visible={adding} animationType="slide" transparent onRequestClose={() => setAdding(false)}>
        <TouchableWithoutFeedback onPress={() => setAdding(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={styles.modalCenter} pointerEvents="box-none">
          <ThemedView style={styles.modalContent}>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              <ThemedText type="title">Agregar producto</ThemedText>
              <TextInput placeholder="Nombre" value={String(form.name || '')} onChangeText={(t) => setForm((s) => ({ ...s, name: t }))} style={styles.input} />
              <TextInput placeholder="Precio CLP" value={String(form.priceCLP || '')} onChangeText={(t) => setForm((s) => ({ ...s, priceCLP: Number(t) }))} style={styles.input} keyboardType="numeric" />
              <TextInput placeholder="Stock (kg)" value={String(form.stockKilos || '')} onChangeText={(t) => setForm((s) => ({ ...s, stockKilos: Number(t) }))} style={styles.input} keyboardType="numeric" />
              <TextInput placeholder="Descripción" value={String(form.description || '')} onChangeText={(t) => setForm((s) => ({ ...s, description: t }))} style={styles.input} />
              <TextInput placeholder="Imagen (URI o nombre de asset)" value={String(form.image || '')} onChangeText={(t) => setForm((s) => ({ ...s, image: t }))} style={styles.input} />
              <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <TouchableOpacity style={{ flex: 1, borderRadius: 8 }} onPress={pickImage}>
                  <View style={[styles.primaryButton, { alignItems: 'center' }]}>
                    <Text style={styles.primaryButtonText}>Seleccionar imagen</Text>
                  </View>
                </TouchableOpacity>
                {form.image ? (
                  <Image source={{ uri: String(form.image) }} style={{ width: 64, height: 64, borderRadius: 8 }} />
                ) : null}
              </View>
              <TextInput placeholder="Receta sugerida" value={String(form.suggestedRecipe || '')} onChangeText={(t) => setForm((s) => ({ ...s, suggestedRecipe: t }))} style={styles.input} />
              <TextInput placeholder="Prácticas sostenibles (separadas por coma)" value={String(form.sustainablePractices || '')} onChangeText={(t) => setForm((s) => ({ ...s, sustainablePractices: String(t).split(',').map((x) => x.trim()).filter(Boolean) }))} style={styles.input} />
              <TouchableOpacity style={[styles.primaryButton, { marginTop: 8 }]} onPress={async () => { await handleAddNew(); }}>
                <Text style={styles.primaryButtonText}>Guardar producto</Text>
              </TouchableOpacity>
              <View style={{ height: 8 }} />
              <TouchableOpacity style={styles.outlineButton} onPress={() => { setAdding(false); setForm({}); }}>
                <Text style={styles.outlineButtonText}>Cerrar</Text>
              </TouchableOpacity>
            </ScrollView>
          </ThemedView>
        </View>
      </Modal>

      <FlatList
        data={products}
        keyExtractor={(i) => i.id}
        style={{ marginTop: 12, width: '100%' }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700' }}>{item.name}</Text>
              <Text style={{ color: '#666' }}>{item.description?.slice(0, 80)}</Text>
              <Text style={{ color: '#2E8B57', marginTop: 6 }}>${item.priceCLP} CLP</Text>
            </View>
            <View style={{ marginLeft: 12, alignItems: 'flex-end' }}>
              <TouchableOpacity style={styles.outlineButton} onPress={() => handleStartEdit(item)}>
                <Text style={styles.outlineButtonText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.outlineButton, { marginTop: 8 }]} onPress={() => handleDelete(item.id)}>
                <Text style={[styles.outlineButtonText, { color: '#b00020' }]}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={!!editingId} animationType="slide" transparent onRequestClose={() => { setEditingId(null); setForm({}); }}>
        <TouchableWithoutFeedback onPress={() => { setEditingId(null); setForm({}); }}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={styles.modalCenter} pointerEvents="box-none">
          <ThemedView style={styles.modalContent}>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              <ThemedText type="title">Editar producto</ThemedText>
              <TextInput placeholder="Nombre" value={String(form.name || '')} onChangeText={(t) => setForm((s) => ({ ...s, name: t }))} style={styles.input} />
              <TextInput placeholder="Precio CLP" value={String(form.priceCLP || '')} onChangeText={(t) => setForm((s) => ({ ...s, priceCLP: Number(t) }))} style={styles.input} keyboardType="numeric" />
              <TextInput placeholder="Stock (kg)" value={String(form.stockKilos || '')} onChangeText={(t) => setForm((s) => ({ ...s, stockKilos: Number(t) }))} style={styles.input} keyboardType="numeric" />
              <TextInput placeholder="Descripción" value={String(form.description || '')} onChangeText={(t) => setForm((s) => ({ ...s, description: t }))} style={styles.input} />
              <TextInput placeholder="Imagen (URI)" value={String(form.image || '')} onChangeText={(t) => setForm((s) => ({ ...s, image: t }))} style={styles.input} />
              <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <TouchableOpacity style={{ flex: 1, borderRadius: 8 }} onPress={pickImage}>
                  <View style={[styles.primaryButton, { alignItems: 'center' }]}>
                    <Text style={styles.primaryButtonText}>Seleccionar imagen</Text>
                  </View>
                </TouchableOpacity>
                {form.image ? (
                  <Image source={{ uri: String(form.image) }} style={{ width: 64, height: 64, borderRadius: 8 }} />
                ) : null}
              </View>
              <TextInput placeholder="Receta sugerida" value={String(form.suggestedRecipe || '')} onChangeText={(t) => setForm((s) => ({ ...s, suggestedRecipe: t }))} style={styles.input} />
              <TextInput placeholder="Prácticas sostenibles (separadas por coma)" value={String(form.sustainablePractices || '')} onChangeText={(t) => setForm((s) => ({ ...s, sustainablePractices: String(t).split(',').map((x) => x.trim()).filter(Boolean) }))} style={styles.input} />
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <TouchableOpacity style={[styles.primaryButton, { flex: 1 }]} onPress={async () => { await handleSaveEdit(); setEditingId(null); setForm({}); }}>
                  <Text style={styles.primaryButtonText}>Guardar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.outlineButton, { flex: 1 }]} onPress={() => { setEditingId(null); setForm({}); }}>
                  <Text style={styles.outlineButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </ThemedView>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, alignItems: 'center' },
  input: { width: '100%', borderWidth: 1, borderColor: '#e6e6e6', padding: 10, borderRadius: 8, marginTop: 12, backgroundColor: '#fff' },
  primaryButton: { backgroundColor: '#2E8B57', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontWeight: '600' },
  outlineButton: { borderWidth: 1, borderColor: '#ddd', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 8, alignItems: 'center' },
  outlineButtonText: { color: '#333' },
  card: { width: '100%', backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  modalCenter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 14,
    maxHeight: '85%',
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    width: '100%',
  },
});
