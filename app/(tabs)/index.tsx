import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import ProductCard from '@/components/ui/product-card';
import { CATEGORIES, PRODUCTS } from '@/data/products';
import { Image } from 'expo-image';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';

export default function HomeScreen() {
  const [category, setCategory] = useState<string>('Todas');

  const filtered = useMemo(() => {
    if (category === 'Todas') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === category);
  }, [category]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image source={require('@/assets/images/partial-react-logo.png')} style={{ width: 260, height: 160 }} />
      }
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">HuertoHogar</ThemedText>
        <ThemedText style={styles.kicker}>Frescura del campo · En tu casa</ThemedText>
      </ThemedView>

      <ThemedView style={styles.filterBar}>
        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(i) => i}
          renderItem={({ item }) => (
            <Pressable onPress={() => setCategory(item)} style={({ pressed }) => [{ marginRight: 8, opacity: pressed ? 0.7 : 1 }]}>
              <ThemedText type={category === item ? 'defaultSemiBold' : 'default'} style={category === item ? styles.filterActive : styles.filterItem}>
                {item}
              </ThemedText>
            </Pressable>
          )}
        />
      </ThemedView>

      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <ProductCard product={item} onPress={(id) => alert(`Añadir ${id} al carrito (demo local)`)} />}
        contentContainerStyle={styles.list}
      />
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 6,
  },
  kicker: {
    fontSize: 13,
    color: '#6B6F73',
  },
  filterBar: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterItem: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'transparent',
    color: '#333',
    borderWidth: 1,
    borderColor: '#EFF2F3',
  },
  filterActive: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#2E8B57',
    color: '#fff',
  },
  list: {
    paddingBottom: 120,
  },
});
