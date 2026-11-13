import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Appbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeStyles } from '../theme/ThemeProvider';

interface Props {
  children: React.ReactNode;
}

/** Appbar.Header doesn't know about the status bar on its own since headers here are
 * custom (headerShown: false on the navigator), so pad the top safe-area inset in ourselves.
 * Also kept flat (not "elevated") so it stays a clean surface colour instead of Paper's tonal elevation tint. */
export default function AppHeader({ children }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  return (
    <View style={[styles.wrap, { paddingTop: insets.top }]}>
      <Appbar.Header statusBarHeight={0} style={styles.header}>
        {children}
      </Appbar.Header>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { backgroundColor: c.surface },
  header: {
    backgroundColor: c.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.divider,
  },
}));
