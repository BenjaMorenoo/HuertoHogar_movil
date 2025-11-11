import { IconSymbol } from '@/components/ui/icon-symbol';
import { useCart } from '@/context/cart';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

export default function CartIconWithBadge({ color, size = 24 }: { color: string; size?: number }) {
  const { items } = useCart();
  const totalRaw = items.reduce((s, it) => s + it.quantityKg, 0);
  const total = Math.round(totalRaw);

  // Animated scale for badge pop
  const scale = useRef(new Animated.Value(1)).current;
  const prev = useRef<number>(total);

  useEffect(() => {
    if (total > 0 && prev.current !== total) {
      // simple pop animation
      scale.setValue(0.8);
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 20,
        bounciness: 8,
      }).start();
    }
    prev.current = total;
  }, [total, scale]);

  const display = total > 9 ? '9+' : String(total);

  return (
    <View style={{ width: size + 16, alignItems: 'center' }}>
      <IconSymbol name="cart.fill" size={size} color={color} />
      {total > 0 ? (
        <Animated.View style={[styles.badge, { transform: [{ scale }] }] }>
          <Text style={styles.badgeText}>{display}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    right: -8,
    top: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF3B30', // red badge
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
});
