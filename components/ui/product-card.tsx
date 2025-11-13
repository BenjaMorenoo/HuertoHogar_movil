import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BrandColors } from '@/constants/theme';
import { useCart } from '@/context/cart';
import { Product } from '@/data/products';
import React, { useState } from 'react';
import {
    Image,
    ImageSourcePropType,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

type Props = {
  product: Product;
  onPress?: (id: string) => void;
};

export function ProductCard({ product, onPress }: Props) {
  const { addToCart } = useCart();
  const [modalVisible, setModalVisible] = useState(false);

  const ASSET_MAP: Record<string, ImageSourcePropType> = {
    'partial-react-logo.png': require('@/assets/images/partial-react-logo.png'),
    'react-logo.png': require('@/assets/images/react-logo.png'),
    'logo.png': require('@/assets/images/logo.png'),
    'camion.png': require('@/assets/images/camion.png'),
    'casa.png': require('@/assets/images/casa.png'),
  };

  function resolveImage(img?: string): ImageSourcePropType {
    try {
      if (!img) return ASSET_MAP['partial-react-logo.png'];
      if (img.startsWith('http') || img.startsWith('file:')) return { uri: img };
      if (ASSET_MAP[img]) return ASSET_MAP[img];
      const withExt = `${img}.png`;
      if (ASSET_MAP[withExt]) return ASSET_MAP[withExt];
    } catch (e) {
      // ignore
    }
    return ASSET_MAP['partial-react-logo.png'];
  }

  return (
    <>
      <Pressable onPress={() => setModalVisible(true)} style={{ marginHorizontal: 12 }}>
        <ThemedView style={styles.card}>
          <View style={styles.row}>
            <Image source={resolveImage(product.image)} style={styles.image} resizeMode="cover" />
            <View style={styles.info}>
              <ThemedText type="title" style={styles.name}>{product.name}</ThemedText>
              <ThemedText style={styles.origin}>{product.origin}</ThemedText>
              <ThemedText style={styles.desc} numberOfLines={2}>{product.description}</ThemedText>
              <ThemedText type="defaultSemiBold" style={styles.price}>
                ${product.priceCLP.toLocaleString('es-CL')} CLP / kg
              </ThemedText>
              <ThemedText style={{ marginTop: 6, color: '#444' }}>{product.stockKilos ? `${product.stockKilos} kg disponibles` : 'Sin stock'}</ThemedText>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={(e) => {
                e.stopPropagation?.();
                addToCart(product, 1);
                onPress?.(product.id);
              }}
              style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
            >
              <ThemedText style={styles.buttonText}>Agregar</ThemedText>
            </Pressable>
          </View>
        </ThemedView>
      </Pressable>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={{ flex: 1 }}>
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={styles.modalOverlay} />
          </TouchableWithoutFeedback>

          <View style={styles.modalCenter} pointerEvents="box-none">
            <ThemedView style={styles.modalContent}>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              <Image source={resolveImage(product.image)} style={styles.largeImage} resizeMode="cover" />
              <View style={styles.largeInfo}>
                <ThemedText type="title" style={{ marginBottom: 6 }}>{product.name}</ThemedText>
                <ThemedText style={{ color: BrandColors.lightBrown }}>{product.origin}</ThemedText>
                <ThemedText style={{ marginTop: 12, color: '#6B6F73' }}>{product.description}</ThemedText>

                <ThemedText type="subtitle" style={{ marginTop: 16 }}>Receta sugerida</ThemedText>
                <ThemedText style={{ marginTop: 6 }}>{product.suggestedRecipe}</ThemedText>

                <ThemedText type="subtitle" style={{ marginTop: 16 }}>Prácticas sostenibles</ThemedText>
                {product.sustainablePractices?.map((p) => (
                  <ThemedText key={p} style={{ marginTop: 6 }}>- {p}</ThemedText>
                ))}
                <ThemedText type="subtitle" style={{ marginTop: 16 }}>Stock</ThemedText>
                <ThemedText style={{ marginTop: 6 }}>{product.stockKilos ? `${product.stockKilos} kg disponibles` : 'Sin stock'}</ThemedText>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  addToCart(product, 1);
                  setModalVisible(false);
                  onPress?.(product.id);
                }}
                style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
              >
                <ThemedText style={styles.buttonText}>Agregar</ThemedText>
              </Pressable>

              <Pressable onPress={() => setModalVisible(false)} style={styles.closeButton}>
                <ThemedText style={{ color: '#6B6F73' }}>Cerrar</ThemedText>
              </Pressable>
            </View>
          </ThemedView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 12,
    marginVertical: 10,
    marginHorizontal: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#EFF2F3',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: 10,
    backgroundColor: '#F6F7F8',
  },
  info: {
    flex: 1,
  },
  origin: {
    color: BrandColors.lightBrown,
    marginTop: 2,
  },
  name: {
    marginBottom: 2,
  },
  desc: {
    marginTop: 6,
    fontSize: 13,
    color: '#6B6F73',
  },
  price: {
    marginTop: 8,
    color: BrandColors.emerald,
    fontWeight: '700',
  },
  actions: {
    marginTop: 12,
    alignItems: 'flex-end',
  },
  button: {
    backgroundColor: BrandColors.emerald,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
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
  },
  largeImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    backgroundColor: '#F6F7F8',
  },
  largeInfo: {
    paddingVertical: 8,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  closeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
});

export default ProductCard;
