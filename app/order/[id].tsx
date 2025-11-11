import { getOrder, initDB } from '@/app/lib/sqlite';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Image, StyleSheet, View } from 'react-native';

export default function OrderStatus() {
  const params = useLocalSearchParams();
  const id = String(params.id || '');
  const [statusIndex, setStatusIndex] = useState(0);
  const statuses = ['Confirmado', 'En preparación', 'En ruta', 'Entregado'];
  const [order, setOrder] = useState<any | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setStatusIndex((s) => Math.min(statuses.length - 1, s + 1));
    }, 3000);
    return () => clearInterval(t);
  }, []);

  // Animation: prefer a Lottie animation (local JSON). If Lottie isn't available at runtime,
  // fallback to a simple Animated rectangle movement.
  const truckAnim = useRef(new Animated.Value(0)).current;
  const containerWidth = Dimensions.get('window').width - 32; // padding 16 each side
  const truckWidth = 140;
  const houseWidth = 72;
  const gapToHouse = 8;
  // compute travel so the truck stops to the LEFT side of the house (not behind it)
  const truckTravel = Math.max(0, containerWidth - -25 - houseWidth - gapToHouse - truckWidth);

  // Image assets (PNG) for truck and house
  const truckImage = require('../../assets/images/camion.png');
  const houseImage = require('../../assets/images/casa.png');

  useEffect(() => {
    if (statusIndex === 2) {
      truckAnim.setValue(0);
      Animated.timing(truckAnim, {
        toValue: truckTravel,
        duration: 3000,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }).start();
    }

    if (statusIndex === statuses.length - 1) {
      // ensure truck is at destination
      truckAnim.setValue(truckTravel);
    }

    if (statusIndex < 2) {
      truckAnim.setValue(0);
    }
  }, [statusIndex, truckAnim, truckTravel]);

  useEffect(() => {
    async function load() {
      // try sqlite first
      try {
        await initDB();
        const fromDb = await getOrder(id);
        if (fromDb) {
          setOrder(fromDb);
          return;
        }
      } catch (e) {
        // ignore sqlite errors and fallback to AsyncStorage
      }
      const key = `@huertohogar_order_${id}`;
      AsyncStorage.getItem(key)
        .then((v) => {
          if (v) setOrder(JSON.parse(v));
        })
        .catch(() => {});
    }
    load();
  }, [id]);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Estado del pedido</ThemedText>
      <ThemedText style={{ marginTop: 8 }}>Orden: {id}</ThemedText>
      {order ? (
        <>
          <ThemedText>Creado: {new Date(order.createdAt).toLocaleString()}</ThemedText>
          <ThemedText style={{ marginTop: 8 }}>Items: {order.items.length}</ThemedText>
          <ThemedText>Subtotal: ${order.subtotal.toLocaleString('es-CL')} CLP</ThemedText>
          <ThemedText>IVA: ${order.tax.toLocaleString('es-CL')} CLP</ThemedText>
          <ThemedText type="defaultSemiBold">Total: ${order.total.toLocaleString('es-CL')} CLP</ThemedText>
        </>
      ) : (
        <ThemedText style={{ marginTop: 8 }}>No hay detalles del pedido guardados localmente.</ThemedText>
      )}

      {/* Animation area: PNG truck moves toward the house image */}
      <View style={styles.animationArea}>
        <Image source={houseImage} style={styles.house} resizeMode="contain" />
        <Animated.Image
          source={truckImage}
          style={[styles.truckImage, { transform: [{ translateX: truckAnim }] }]}
          resizeMode="contain"
        />
      </View>

      <ThemedText style={{ marginTop: 12, fontWeight: '600' }}>{statuses[statusIndex]}</ThemedText>
      <ThemedText style={{ marginTop: 8 }}>{statusIndex === statuses.length - 1 ? '¡Pedido entregado!' : 'Actualizando estado...'}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  animationArea: {
    marginTop: 16,
    height: 100,
    width: '100%',
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  personWrap: {
    position: 'absolute',
    right: 16,
    top: 16,
    alignItems: 'center',
  },
  house: {
    position: 'absolute',
    right: 16,
    top: 8,
    width: 72,
    height: 72,
    zIndex: 1,
  },
  truckImage: {
    position: 'absolute',
    width: 140,
    height: 80,
    left: 0,
    top: 8,
    zIndex: 2,
  },
  person: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFD166',
    borderWidth: 2,
    borderColor: '#00000020',
  },
  truck: {
    width: 80,
    height: 40,
    borderRadius: 6,
    backgroundColor: '#06b6d4',
  },
});
