import React from 'react';
import { View, Pressable } from 'react-native';
import { Text, Avatar, IconButton } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { makeStyles, useColors } from '../theme/ThemeProvider';

interface Props {
  label: string;
  valueLabel: string | null;
  placeholder: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  initial?: string | null;
  onPress: () => void;
  onClear?: () => void;
}

/** A tappable field styled like a text input, used by contact/event pickers for a
 * more consistent, friendlier look than a plain outlined button. */
export default function PickerField({ label, valueLabel, placeholder, icon, initial, onPress, onClear }: Props) {
  const styles = useStyles();
  const colors = useColors();
  const hasValue = !!valueLabel;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}>
      <View style={styles.leading}>
        {hasValue && initial ? (
          <Avatar.Text size={32} label={initial.charAt(0).toUpperCase()} style={styles.avatar} labelStyle={styles.avatarLabel} />
        ) : (
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name={icon} size={18} color={colors.textFaint} />
          </View>
        )}
      </View>
      <View style={styles.textCol}>
        <Text variant="bodySmall" style={styles.label}>{label}</Text>
        <Text variant="bodyMedium" style={hasValue ? styles.value : styles.placeholder} numberOfLines={1}>
          {valueLabel ?? placeholder}
        </Text>
      </View>
      {hasValue && onClear ? (
        <IconButton icon="close-circle" size={18} iconColor={colors.outline} onPress={onClear} style={styles.clearBtn} />
      ) : (
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.outline} />
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: c.inputOutline,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
    backgroundColor: c.card,
  },
  pressed: { backgroundColor: c.subtleFill },
  leading: { marginRight: 10 },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: c.chipBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: { backgroundColor: c.primary },
  avatarLabel: { fontSize: 14 },
  textCol: { flex: 1 },
  label: { color: c.textFaint },
  value: { color: c.onSurface, marginTop: 1 },
  placeholder: { color: c.textFaint, marginTop: 1 },
  clearBtn: { margin: 0 },
}));
