import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/context/auth';
import { useCart } from '@/context/cart';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CartScreen() {
  const { items, updateQuantity, removeFromCart, subtotalCLP } = useCart();
  const router = useRouter();

  const tax = Math.round(subtotalCLP() * 0.19);
  const total = subtotalCLP() + tax;
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  function handleCheckout() {
    if (items.length === 0) return Alert.alert('Carrito vacío', 'Agrega productos antes de continuar.');
    if (!user) {
      return Alert.alert('Necesitas iniciar sesión', 'Debes iniciar sesión para proceder al pago.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Iniciar sesión', onPress: () => router.push('/account?next=/checkout') },
      ]);
    }
    router.push('/checkout');
  }

  const FOOTER_HEIGHT = 170;

  return (
    <ThemedView style={[styles.container, { paddingTop: 16 + insets.top }]}>
      <ThemedText type="title">Tu carrito</ThemedText>

      {items.length === 0 ? (
        <ThemedText style={{ marginTop: 12 }}>Tu carrito está vacío. Ve al catálogo para agregar productos.</ThemedText>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => it.product.id}
          style={{ flex: 1, width: '100%' }}
          contentContainerStyle={{ paddingBottom: FOOTER_HEIGHT + 24 + insets.bottom }}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View style={{ flex: 1 }}>
                <ThemedText type="defaultSemiBold">{item.product.name}</ThemedText>
                <ThemedText style={{ marginTop: 4 }}>{item.product.origin}</ThemedText>
                <ThemedText style={{ marginTop: 6, color: '#2E8B57' }}>${(item.product.priceCLP * item.quantityKg).toLocaleString('es-CL')} CLP</ThemedText>
              </View>

              <View style={styles.controls}>
                <Pressable onPress={() => updateQuantity(item.product.id, Math.max(1, item.quantityKg - 1))} style={styles.qtyBtn}><ThemedText>-</ThemedText></Pressable>
                <ThemedText style={styles.qtyBox}>{item.quantityKg} kg</ThemedText>
                <Pressable onPress={() => updateQuantity(item.product.id, item.quantityKg + 1)} style={styles.qtyBtn}><ThemedText>+</ThemedText></Pressable>
                <Pressable onPress={() => removeFromCart(item.product.id)} style={styles.remove}><ThemedText>Eliminar</ThemedText></Pressable>
              </View>
            </View>
          )}
        />
      )}

      {items.length > 0 && (
        <View style={[styles.summary, { height: FOOTER_HEIGHT, bottom: insets.bottom + 70 }]}>
          <View style={styles.summaryInner}>
            <ThemedText style={styles.sub}>Subtotal: ${subtotalCLP().toLocaleString('es-CL')} CLP</ThemedText>
            <ThemedText style={styles.sub}>IVA (19%): ${tax.toLocaleString('es-CL')} CLP</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.total}>Total: ${total.toLocaleString('es-CL')} CLP</ThemedText>

            <Pressable onPress={handleCheckout} style={styles.checkoutBtn}>
              <ThemedText style={styles.checkoutText}>Proceder a pagar</ThemedText>
            </Pressable>
          </View>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  item: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
  },
  controls: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#eee',
    marginVertical: 4,
  },
  qtyBox: {
    minWidth: 60,
    textAlign: 'center',
  },
  remove: {
    marginTop: 8,
  },
  summary: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 6,
    gap: 6,
  },
  summaryInner: {
    gap: 6,
  },
  checkoutBtn: {
    marginTop: 12,
    backgroundColor: '#2E8B57',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    paddingHorizontal: 18,
    width: '100%',
  },
  checkoutText: {
    color: '#fff',
    fontWeight: '700',
  },
  sub: {
    color: '#6B6F73',
  },
  total: {
    color: '#11181C',
    fontSize: 18,
  },
});
