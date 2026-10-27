import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Appbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  children: React.ReactNode;
}

/** Appbar.Header doesn't know about the status bar on its own since headers here are
 * custom (headerShown: false on the navigator), so pad the top safe-area inset in ourselves.
 * Also kept flat (not "elevated") so it stays a clean white instead of Paper's tonal elevation tint. */
export default function AppHeader({ children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: '#FFFFFF' }}>
      <Appbar.Header statusBarHeight={0} style={styles.header}>
        {children}
      </Appbar.Header>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E9EBF3',
  },
});
