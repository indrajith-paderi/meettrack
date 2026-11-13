import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { makeStyles, useColors } from '../theme/ThemeProvider';

interface Props {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  subtitle?: string;
}

export default function EmptyState({ icon, title, subtitle }: Props) {
  const styles = useStyles();
  const c = useColors();
  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name={icon} size={56} color={c.iconFaint} />
      <Text variant="titleMedium" style={styles.title}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodyMedium" style={styles.subtitle}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { alignItems: 'center', justifyContent: 'center', paddingVertical: 64, paddingHorizontal: 32 },
  title: { marginTop: 12, color: c.textMuted },
  subtitle: { marginTop: 4, color: c.textFaint, textAlign: 'center' },
}));
