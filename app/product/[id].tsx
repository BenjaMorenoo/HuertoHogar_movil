import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCart } from '@/context/cart';
import PRODUCTS from '@/data/products';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';

export default function ProductDetail() {
  const params = useLocalSearchParams();
  const id = String(params.id || '');
  const product = PRODUCTS.find((p) => p.id === id);
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedDate, setSelectedDate] = useState<string | undefined>(undefined);
  const [reviews, setReviews] = useState<Array<{ rating: number; text: string; createdAt: string }>>([]);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    if (!product) return;
    const key = `@huertohogar_reviews_${product.id}`;
    AsyncStorage.getItem(key)
      .then((v) => {
        if (v) setReviews(JSON.parse(v));
      })
      .catch(() => {});
  }, [product]);

  if (!product) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Producto no encontrado</ThemedText>
      </ThemedView>
    );
  }

  // simple next-7-days options
  const dates = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{product.name}</ThemedText>
      <ThemedText style={styles.origin}>{product.origin}</ThemedText>
      <ThemedText style={styles.desc}>{product.description}</ThemedText>
      <ThemedText type="defaultSemiBold" style={styles.price}>
        ${product.priceCLP.toLocaleString('es-CL')} CLP / kg
      </ThemedText>

      <View style={styles.row}>
        <ThemedText>Cantidad (kg):</ThemedText>
        <View style={{ width: 8 }} />
        <Pressable onPress={() => setQuantity((q) => Math.max(1, q - 1))} style={styles.qtyBtn}>
          <ThemedText>-</ThemedText>
        </Pressable>
        <View style={styles.qtyBox}>
          <ThemedText>{quantity}</ThemedText>
        </View>
        <Pressable onPress={() => setQuantity((q) => q + 1)} style={styles.qtyBtn}>
          <ThemedText>+</ThemedText>
        </Pressable>
      </View>

      <ThemedText style={{ marginTop: 12 }}>Fecha de entrega preferida:</ThemedText>
      <FlatList
        data={dates}
        horizontal
        keyExtractor={(d) => d}
        renderItem={({ item }) => (
          <Pressable onPress={() => setSelectedDate(item)} style={({ pressed }) => [styles.dateItem, selectedDate === item && styles.dateItemActive, pressed && { opacity: 0.7 }]}>
            <ThemedText style={selectedDate === item ? { color: '#fff' } : undefined}>{item}</ThemedText>
          </Pressable>
        )}
        style={{ marginTop: 8 }}
      />

      <Pressable
        onPress={() => {
          addToCart(product, quantity, selectedDate);
          alert('Producto añadido al carrito (demo local)');
        }}
        style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.8 }]}
      >
        <ThemedText style={{ color: '#fff' }}>Agregar al carrito</ThemedText>
      </Pressable>

      <ThemedText type="subtitle" style={{ marginTop: 18 }}>
        Recetas sugeridas
      </ThemedText>
      <ThemedText>{product.suggestedRecipe}</ThemedText>

      <ThemedText type="subtitle" style={{ marginTop: 18 }}>
        Prácticas sostenibles
      </ThemedText>
      <FlatList data={product.sustainablePractices} keyExtractor={(i) => i} renderItem={({ item }) => <ThemedText>- {item}</ThemedText>} />

      <ThemedText type="subtitle" style={{ marginTop: 18 }}>
        Reseñas y calificaciones
      </ThemedText>

      <View style={{ marginTop: 8 }}>
        <ThemedText>Calificación:</ThemedText>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Pressable key={i} onPress={() => setReviewRating(i + 1)} style={({ pressed }) => [{ padding: 6, borderRadius: 6, backgroundColor: reviewRating === i + 1 ? '#2E8B57' : '#eee', opacity: pressed ? 0.7 : 1 }]}>
              <ThemedText style={reviewRating === i + 1 ? { color: '#fff' } : undefined}>{i + 1}</ThemedText>
            </Pressable>
          ))}
        </View>

        <TextInput
          value={reviewText}
          onChangeText={setReviewText}
          placeholder="Escribe tu reseña..."
          multiline
          style={{ marginTop: 8, minHeight: 64, backgroundColor: '#fff', padding: 8, borderRadius: 6 }}
        />

        <Pressable
          onPress={async () => {
            if (!product) return;
            const newReview = { rating: reviewRating, text: reviewText.trim(), createdAt: new Date().toISOString() };
            const key = `@huertohogar_reviews_${product.id}`;
            const next = [newReview, ...reviews];
            setReviews(next);
            setReviewText('');
            setReviewRating(5);
            await AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
          }}
          style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.8 }]}
        >
          <ThemedText style={{ color: '#fff' }}>Enviar reseña</ThemedText>
        </Pressable>
      </View>

      <FlatList
        data={reviews}
        keyExtractor={(r) => r.createdAt}
        renderItem={({ item }) => (
          <View style={{ marginTop: 8, padding: 8, backgroundColor: '#fff', borderRadius: 6 }}>
            <ThemedText type="defaultSemiBold">{item.rating} / 5</ThemedText>
            <ThemedText style={{ marginTop: 4 }}>{item.text}</ThemedText>
            <ThemedText style={{ marginTop: 6, fontSize: 12, color: '#666' }}>{new Date(item.createdAt).toLocaleString()}</ThemedText>
          </View>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 8,
  },
  origin: {
    color: '#8B4513',
  },
  desc: {
    marginTop: 6,
  },
  price: {
    marginTop: 8,
    color: '#2E8B57',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  qtyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#eee',
  },
  qtyBox: {
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dateItemActive: {
    backgroundColor: '#2E8B57',
  },
  addButton: {
    marginTop: 14,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#2E8B57',
    borderRadius: 8,
  },
});
