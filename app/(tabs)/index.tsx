import { getProducts } from '@/app/lib/products';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import ProductCard from '@/components/ui/product-card';
import { CATEGORIES } from '@/data/products';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function HomeScreen() {
  const [category, setCategory] = useState<string>('Todas');
  const [search, setSearch] = useState<string>('');
  const [products, setProducts] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  async function loadProducts() {
    const list = await getProducts();
    setProducts(list);
  }

  React.useEffect(() => {
    loadProducts();
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  }, []);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products;
    if (category !== 'Todas') list = list.filter((p) => p.category === category);
    if (!q) return list;
    return list.filter((p) => {
      const name = (p.name || '').toLowerCase();
      const desc = (p.description || '').toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
  }, [category, search, products]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#ffffffff', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/logo.png')}
          style={{ width: '100%', height: '100%', alignSelf: 'center' }}
          contentFit="contain"
        />
      }
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">HuertoHogar</ThemedText>
        <ThemedText style={styles.kicker}>Frescura del campo · En tu casa</ThemedText>
      </ThemedView>

      <ThemedView style={styles.filterBar}>
        <View style={styles.searchRow}>
          <View style={styles.searchInputRow}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              placeholder="Buscar productos..."
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
          </View>
        </View>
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
        onRefresh={onRefresh}
        refreshing={refreshing}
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
  searchRow: {
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  searchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e6e6e6',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 6,
  },
});
