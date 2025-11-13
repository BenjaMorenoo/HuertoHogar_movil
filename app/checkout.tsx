import { updateProduct } from '@/app/lib/products';
import { initDB, saveOrder } from '@/app/lib/sqlite';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCart } from '@/context/cart';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

export default function CheckoutScreen() {
  const { items, subtotalCLP, clearCart } = useCart();
  const router = useRouter();

  const tax = Math.round(subtotalCLP() * 0.19);
  const total = subtotalCLP() + tax;

  function confirmOrder() {
    // generate a simple order id
    const orderId = `ORD-${Date.now()}`;
    // Persist the order details locally so the order page can show items
    const order = {
      id: orderId,
      items,
      subtotal: subtotalCLP(),
      tax: Math.round(subtotalCLP() * 0.19),
      total: subtotalCLP() + Math.round(subtotalCLP() * 0.19),
      createdAt: new Date().toISOString(),
    };

    // Persist to AsyncStorage (existing behavior)
    AsyncStorage.setItem(`@huertohogar_order_${orderId}`, JSON.stringify(order)).catch(() => {});

    // Also persist to SQLite (initialize DB if needed)
    try {
      initDB()
        .then(() => saveOrder(order))
        .catch(() => {});
    } catch (e) {
      // ignore sqlite errors to avoid breaking flow
    }
    // Optionally store an index of orders
    AsyncStorage.getItem('@huertohogar_orders_index')
      .then((v) => {
        const arr = v ? JSON.parse(v) : [];
        arr.unshift({ id: orderId, createdAt: order.createdAt });
        return AsyncStorage.setItem('@huertohogar_orders_index', JSON.stringify(arr));
      })
      .catch(() => {});

    // clear cart and navigate to order status
    // decrement stock for each purchased item (persist changes)
    try {
      Promise.all(
        items.map((it) => {
          const remaining = Math.max(0, (it.product.stockKilos || 0) - it.quantityKg);
          return updateProduct(it.product.id, { stockKilos: Number(remaining) });
        })
      ).catch(() => {});
    } catch (e) {
      // ignore stock update errors
    }

    clearCart();
    router.push({ pathname: `/order/${orderId}` } as any);
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Resumen de pedido</ThemedText>
      <ThemedText style={{ marginTop: 8 }}>Items: {items.length}</ThemedText>
      <ThemedText>Subtotal: ${subtotalCLP().toLocaleString('es-CL')} CLP</ThemedText>
      <ThemedText>IVA (19%): ${tax.toLocaleString('es-CL')} CLP</ThemedText>
      <ThemedText type="defaultSemiBold" style={styles.total}>Total: ${total.toLocaleString('es-CL')} CLP</ThemedText>

      <Pressable onPress={confirmOrder} style={styles.confirmBtn}>
        <ThemedText style={styles.confirmText}>Confirmar pedido</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  confirmBtn: { marginTop: 12, backgroundColor: '#2E8B57', paddingVertical: 12, borderRadius: 10, alignItems: 'center', paddingHorizontal: 18 },
  confirmText: { color: '#fff', fontWeight: '700' },
  total: { fontSize: 18, color: '#11181C' },
});
