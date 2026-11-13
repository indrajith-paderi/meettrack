import React, { useEffect, useState } from 'react';
import { Animated, DimensionValue, Easing, StyleProp, View, ViewStyle, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { makeStyles, useColors } from '../theme/ThemeProvider';

const BAND_WIDTH = 180;
const SWEEP_MS = 1300;

interface BlockProps {
  width?: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** One grey placeholder shape. Put it inside a `Shimmer` so the highlight sweeps over it. */
export function SkeletonBlock({ width = '100%', height, radius = 6, style }: BlockProps) {
  const bone = useColors().skeletonBase;
  return <View style={[{ width, height, borderRadius: radius, backgroundColor: bone }, style]} />;
}

/**
 * Sweeps one soft white highlight across everything inside it. A single band over the whole
 * group (rather than one per block) keeps every placeholder in step and costs one animation.
 * The band is the card colour, so it is invisible over cards and only shows where it
 * crosses the placeholder blocks.
 */
export function Shimmer({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { width } = useWindowDimensions();
  const styles = useStyles();
  const band = useColors().card;
  const [sweep] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: SWEEP_MS,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [sweep]);

  const translateX = sweep.interpolate({ inputRange: [0, 1], outputRange: [-BAND_WIDTH, width] });

  return (
    <View style={[styles.shimmer, style]} accessibilityRole="progressbar" accessibilityLabel="Loading">
      {children}
      <Animated.View pointerEvents="none" style={[styles.band, { transform: [{ translateX }] }]}>
        <Svg width={BAND_WIDTH} height="100%">
          <Defs>
            <LinearGradient id="shimmerBand" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={band} stopOpacity={0} />
              <Stop offset="0.5" stopColor={band} stopOpacity={0.65} />
              <Stop offset="1" stopColor={band} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#shimmerBand)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

interface RowsProps {
  rows?: number;
  /** `avatar` matches the contacts list (round 44dp); `icon` matches rows with a small list icon. */
  leading?: 'avatar' | 'icon';
  /** Show a pill on the right, for rows that end in a status badge or tag. */
  trailing?: boolean;
}

// Varying the line widths row to row stops the placeholder looking like a striped table.
const TITLE_WIDTHS: DimensionValue[] = ['62%', '48%', '70%', '55%', '66%', '44%'];
const DETAIL_WIDTHS: DimensionValue[] = ['40%', '58%', '34%', '46%', '52%', '38%'];

/** Placeholder rows shaped like the app's list cards. Needs a `Shimmer` ancestor to animate. */
export function SkeletonRows({ rows = 6, leading = 'icon', trailing = false }: RowsProps) {
  const styles = useStyles();
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={styles.row}>
          {leading === 'avatar' ? (
            <SkeletonBlock width={44} height={44} radius={22} />
          ) : (
            <SkeletonBlock width={26} height={26} radius={8} style={styles.iconLead} />
          )}
          <View style={styles.lines}>
            <SkeletonBlock width={TITLE_WIDTHS[i % TITLE_WIDTHS.length]} height={14} />
            <SkeletonBlock width={DETAIL_WIDTHS[i % DETAIL_WIDTHS.length]} height={11} style={styles.detail} />
          </View>
          {trailing ? <SkeletonBlock width={64} height={22} radius={11} /> : null}
        </View>
      ))}
    </>
  );
}

/** Drop-in first-load placeholder for a list screen: shimmering rows that fill the list area. */
export default function SkeletonList(props: RowsProps) {
  const styles = useStyles();
  return (
    <Shimmer style={styles.list}>
      <SkeletonRows {...props} />
    </Shimmer>
  );
}

const useStyles = makeStyles((c) => ({
  shimmer: { overflow: 'hidden' },
  band: { position: 'absolute', top: 0, bottom: 0, left: 0, width: BAND_WIDTH },
  list: { flex: 1, paddingTop: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.cardBorder,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 68,
  },
  iconLead: { marginHorizontal: 4 },
  lines: { flex: 1, marginLeft: 16, marginRight: 12 },
  detail: { marginTop: 9 },
}));
