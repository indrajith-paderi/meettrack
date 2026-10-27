import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text, Avatar, IconButton } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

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
  const hasValue = !!valueLabel;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}>
      <View style={styles.leading}>
        {hasValue && initial ? (
          <Avatar.Text size={32} label={initial.charAt(0).toUpperCase()} style={styles.avatar} labelStyle={styles.avatarLabel} />
        ) : (
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name={icon} size={18} color="#8A93A6" />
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
        <IconButton icon="close-circle" size={18} iconColor="#C6CAD6" onPress={onClear} style={styles.clearBtn} />
      ) : (
        <MaterialCommunityIcons name="chevron-right" size={22} color="#C6CAD6" />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBDEE8',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  pressed: { backgroundColor: '#F5F6FB' },
  leading: { marginRight: 10 },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF1FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: { backgroundColor: '#2F5DE3' },
  avatarLabel: { fontSize: 14 },
  textCol: { flex: 1 },
  label: { color: '#9AA3B5' },
  value: { color: '#1C1E26', marginTop: 1 },
  placeholder: { color: '#B7BCCA', marginTop: 1 },
  clearBtn: { margin: 0 },
});
