import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleProp, View, ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import Svg, { Circle } from 'react-native-svg';
import { makeStyles, useColors } from '../theme/ThemeProvider';

const ARC_DEGREES = 290;
const SEGMENTS = 24;
const TURN_MS = 900;

interface SpinnerProps {
  /** Outer diameter in dp. */
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * The app's one loading indicator: a comet-tail ring that fades from transparent to solid
 * and ends in a rounded head. Use this instead of ActivityIndicator so every loading state
 * looks the same.
 */
export default function Spinner({ size = 28, color: colorProp, strokeWidth, style }: SpinnerProps) {
  const colors = useColors();
  const color = colorProp ?? colors.primary;
  const [spin] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: TURN_MS, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    return () => loop.stop();
  }, [spin, fade]);

  const stroke = strokeWidth ?? Math.max(2, size * 0.11);
  const center = size / 2;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const step = ARC_DEGREES / SEGMENTS;
  const segment = (circumference * step) / 360;
  // A hair of overlap hides the anti-aliased seam between neighbouring segments.
  const dash = segment + Math.min(0.5, segment * 0.15);
  const headAngle = (ARC_DEGREES * Math.PI) / 180;

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      style={[{ width: size, height: size, opacity: fade, transform: [{ rotate }] }, style]}
    >
      <Svg width={size} height={size}>
        <Circle cx={center} cy={center} r={radius} stroke={color} strokeOpacity={0.12} strokeWidth={stroke} fill="none" />
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <Circle
            key={i}
            cx={center}
            cy={center}
            r={radius}
            stroke={color}
            strokeOpacity={Math.pow((i + 1) / SEGMENTS, 1.6)}
            strokeWidth={stroke}
            strokeDasharray={[dash, circumference]}
            fill="none"
            transform={`rotate(${i * step} ${center} ${center})`}
          />
        ))}
        <Circle
          cx={center + radius * Math.cos(headAngle)}
          cy={center + radius * Math.sin(headAngle)}
          r={stroke / 2}
          fill={color}
        />
      </Svg>
    </Animated.View>
  );
}

/** Pass as a Paper `Button` icon while it is busy: `icon={saving ? spinnerIcon : 'check'}`. */
export const spinnerIcon = ({ size, color }: { size: number; color?: string }) => (
  <Spinner size={size} color={color} />
);

interface LoadingViewProps {
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** Fills its parent and centres the spinner on a raised badge, for whole-screen or whole-pane loads. */
export function LoadingView({ label, style }: LoadingViewProps) {
  const styles = useStyles();
  return (
    <View style={[styles.fill, style]}>
      <View style={styles.badge}>
        <Spinner size={34} />
      </View>
      {label ? (
        <Text variant="bodyMedium" style={styles.label}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c, dark) => ({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: c.card,
    borderWidth: dark ? 1 : 0,
    borderColor: c.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  label: { marginTop: 16, color: c.textMuted, textAlign: 'center' },
}));
