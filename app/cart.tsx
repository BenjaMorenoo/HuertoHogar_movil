import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCart } from '@/context/cart';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';

export default function CartScreen() {
  const { items, updateQuantity, removeFromCart, subtotalCLP } = useCart();
  const router = useRouter();

  const tax = Math.round(subtotalCLP() * 0.19);
  const total = subtotalCLP() + tax;

  function handleCheckout() {
    if (items.length === 0) return Alert.alert('Carrito vacío', 'Agrega productos antes de continuar.');
    router.push('/checkout');
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Tu carrito</ThemedText>

      {items.length === 0 ? (
        <ThemedText style={{ marginTop: 12 }}>Tu carrito está vacío. Ve al catálogo para agregar productos.</ThemedText>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => it.product.id}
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

      <View style={styles.summary}>
        <ThemedText style={styles.sub}>Subtotal: ${subtotalCLP().toLocaleString('es-CL')} CLP</ThemedText>
        <ThemedText style={styles.sub}>IVA (19%): ${tax.toLocaleString('es-CL')} CLP</ThemedText>
        <ThemedText type="defaultSemiBold" style={styles.total}>Total: ${total.toLocaleString('es-CL')} CLP</ThemedText>

        <Pressable onPress={handleCheckout} style={styles.checkoutBtn}>
          <ThemedText style={styles.checkoutText}>Proceder a pagar</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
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
    marginTop: 16,
    gap: 6,
  },
  checkoutBtn: {
    marginTop: 12,
    backgroundColor: '#2E8B57',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    paddingHorizontal: 18,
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
