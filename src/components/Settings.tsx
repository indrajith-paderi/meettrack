import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Appbar, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppHeader from './AppHeader';
import { AppColors } from '../theme/theme';
import { makeStyles, useColors } from '../theme/ThemeProvider';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

/** Icon-tile palettes: a tinted tile behind a coloured glyph, readable in both themes. */
export type Tone = 'primary' | 'success' | 'warning' | 'followUp' | 'neutral' | 'error';

function toneColors(c: AppColors, tone: Tone): { fg: string; bg: string } {
  switch (tone) {
    case 'success':
      return { fg: c.success, bg: c.successContainer };
    case 'warning':
      return { fg: c.warning, bg: c.warningContainer };
    case 'followUp':
      return { fg: c.followUp, bg: c.followUpContainer };
    case 'error':
      return { fg: c.error, bg: c.errorContainer };
    case 'neutral':
      return { fg: c.textMuted, bg: c.chipBg };
    default:
      return { fg: c.primary, bg: c.primaryContainer };
  }
}

export function SettingsGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  const styles = useStyles();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.groupWrap}>
      {title ? (
        <Text variant="labelSmall" style={styles.groupTitle}>
          {title.toUpperCase()}
        </Text>
      ) : null}
      <View style={styles.group}>
        {items.map((child, i) => (
          <React.Fragment key={i}>
            {i > 0 ? <View style={styles.divider} /> : null}
            {child}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}

interface RowProps {
  icon: IconName;
  tone?: Tone;
  title: string;
  description?: string;
  /** Short current-value text shown before the chevron, e.g. "System" or "On". */
  value?: string;
  /** Replaces the value + chevron, e.g. a Switch or a check mark. */
  right?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  /** Draws the title in the error colour, for destructive actions. */
  destructive?: boolean;
}

export function SettingsRow({ icon, tone = 'primary', title, description, value, right, onPress, disabled, destructive }: RowProps) {
  const styles = useStyles();
  const c = useColors();
  const { fg, bg } = toneColors(c, tone);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      android_ripple={onPress ? { color: c.divider } : undefined}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed, disabled && styles.rowDisabled]}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      <View style={[styles.tile, { backgroundColor: bg }]}>
        <MaterialCommunityIcons name={icon} size={19} color={fg} />
      </View>
      <View style={styles.rowText}>
        <Text variant="bodyLarge" style={[styles.rowTitle, destructive && { color: c.error }]} numberOfLines={1}>
          {title}
        </Text>
        {description ? (
          <Text variant="bodySmall" style={styles.rowDescription}>
            {description}
          </Text>
        ) : null}
      </View>
      {right ?? (
        <>
          {value ? (
            <Text variant="bodyMedium" style={styles.rowValue} numberOfLines={1}>
              {value}
            </Text>
          ) : null}
          {onPress ? <MaterialCommunityIcons name="chevron-right" size={22} color={c.textFaint} /> : null}
        </>
      )}
    </Pressable>
  );
}

/** Standard page for a settings sub-section: back button, title, scrolling body. */
export function SettingsPage({ title, children, footer }: { title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  const styles = useStyles();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={title} />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.pageBody, { paddingBottom: 40 + insets.bottom }]}>{children}</ScrollView>
      {footer}
    </View>
  );
}

/** Muted explanatory text that sits under a group. */
export function SettingsNote({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <Text variant="bodySmall" style={styles.note}>
      {children}
    </Text>
  );
}

const useStyles = makeStyles((c) => ({
  page: { flex: 1, backgroundColor: c.background },
  pageBody: { paddingHorizontal: 16, paddingTop: 20 },
  groupWrap: { marginBottom: 22 },
  groupTitle: { color: c.textFaint, fontWeight: '700', letterSpacing: 0.8, marginLeft: 6, marginBottom: 8 },
  group: {
    backgroundColor: c.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.cardBorder,
    overflow: 'hidden',
  },
  divider: { height: 1, backgroundColor: c.divider, marginLeft: 64 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingVertical: 10, paddingLeft: 14, paddingRight: 12 },
  rowPressed: { backgroundColor: c.subtleFill },
  rowDisabled: { opacity: 0.5 },
  tile: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, marginLeft: 14, marginRight: 8 },
  rowTitle: { color: c.onSurface },
  rowDescription: { color: c.textMuted, marginTop: 2 },
  rowValue: { color: c.textMuted, marginRight: 2, maxWidth: 120 },
  note: { color: c.textMuted, marginTop: -12, marginBottom: 22, marginHorizontal: 6, lineHeight: 18 },
}));
