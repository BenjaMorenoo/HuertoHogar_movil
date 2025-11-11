import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

// AccountTabButton long-press behavior reverted — use default tab buttons
import CartIconWithBadge from '@/components/ui/cart-icon';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        // force white tints so icons/labels are legible over the green background
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.85)',
        headerShown: false,
  // Use platform default tab button. Custom HapticTab caused an invalid element on web in some states.
  // Remove custom tabBarButton to avoid "Element type is invalid" runtime error.
        tabBarStyle: {
          position: 'absolute',
          bottom: 16,
          left: 16,
          right: 16,
          height: 64,
          borderRadius: 20,
          backgroundColor: BrandColors?.emerald ?? '#2E8B57',
          borderTopWidth: 0,
          paddingBottom: 8,
          // subtle shadow / elevation
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.12,
              shadowRadius: 16,
            },
            android: {
              elevation: 8,
            },
            default: {
              elevation: 8,
            },
          }),
        },
        tabBarLabelStyle: { paddingBottom: 4, fontSize: 12, color: '#fff' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Carrito',
          tabBarIcon: ({ color }) => <CartIconWithBadge color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Cuenta',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.fill" color={color} />,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.crop.circle" color={color} />,
        }}
      />
    </Tabs>
  );
}
