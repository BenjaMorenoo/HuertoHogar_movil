import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

// When user long-presses the Cuenta tab for 2s, toggle it into a "profile" mode.
// While toggled, a normal tap navigates to /profile. Long-pressing again for 2s toggles back.
export default function AccountTabButton(props: any) {
  const { children } = props;
  const [toggled, setToggled] = useState(false);
  const router = useRouter();

  // Use native onLongPress with delayLongPress to make the 2s hold reliable across platforms (web incl.).
  function handleLongPress() {
    setToggled((t) => !t);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  async function handlePress(ev?: any) {
    if (toggled) {
      try {
        router.push({ pathname: '/profile' } as any);
      } catch (_) {}
    } else {
      props.onPress?.(ev);
    }
  }

  // Use Pressable directly so we can add a web fallback for mouse events if needed.
  const PressableComponent: any = Platform.OS === 'web' ? Pressable : PlatformPressable;

  return (
    <PressableComponent
      {...props}
      onLongPress={handleLongPress}
      delayLongPress={500}
      onPress={handlePress}
      onMouseDown={Platform.OS === 'web' ? (e: any) => props.onMouseDown?.(e) : undefined}
      onMouseUp={Platform.OS === 'web' ? (e: any) => props.onMouseUp?.(e) : undefined}
    >
      {toggled ? (
          <View style={styles.toggledButton}>
            <IconSymbol name="person.fill" size={18} color="#fff" />
            <Text style={styles.toggledLabel}>Perfil</Text>
          </View>
      ) : (
        children
      )}
    </PressableComponent>
  );
}

const styles = StyleSheet.create({
  toggledButton: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BrandColors?.emerald ?? '#2E8B57',
  },
  toggledLabel: {
    color: '#fff',
    fontSize: 10,
    marginTop: 2,
  },
});

