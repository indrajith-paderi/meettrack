import React from 'react';
import { View } from 'react-native';
import { Appbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  children: React.ReactNode;
}

/** Appbar.Header doesn't know about the status bar on its own since headers here are
 * custom (headerShown: false on the navigator), so pad the top safe-area inset in ourselves. */
export default function AppHeader({ children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: '#FFFFFF' }}>
      <Appbar.Header elevated statusBarHeight={0}>
        {children}
      </Appbar.Header>
    </View>
  );
}
