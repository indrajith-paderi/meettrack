import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { APP_NAME, DEVELOPER_NAME } from '../constants/app';
import { darkTheme, lightTheme } from '../theme/theme';
import { launchColorScheme } from '../theme/ThemeProvider';
import Spinner from './Spinner';

// Must stay identical to the expo-splash-screen config in app.json (image, imageWidth,
// backgroundColor). The first frame here is drawn to match the system splash exactly, so the
// hand-off is invisible and the animation looks like the splash itself coming to life.
const LOGO = require('../../assets/splash-logo.png');
const LOGO_SIZE = 200;
// The native splash follows the phone's scheme at launch (not the in-app override), so the
// intro does too. Its colours stay fixed for the few hundred ms it is on screen.
const INTRO_COLORS = (launchColorScheme === 'dark' ? darkTheme : lightTheme).colors;

/** Shortest time the intro stays up, so a fast start still gets a complete animation. */
const MIN_VISIBLE_MS = 900;

/**
 * Animated opening that covers the app while the database opens, then fades away.
 * Render it as a sibling after the app content so it sits on top.
 */
export default function LaunchIntro() {
  const insets = useSafeAreaInsets();
  const { loading } = useApp();
  const [enter] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const [minElapsed, setMinElapsed] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(() => setMinElapsed(true), MIN_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [enter]);

  useEffect(() => {
    if (loading || !minElapsed) return;
    Animated.timing(exit, {
      toValue: 1,
      duration: 320,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setDone(true);
    });
  }, [loading, minElapsed, exit]);

  if (done) return null;

  const logoScale = Animated.multiply(
    enter.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }),
    exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] })
  );
  const haloScale = enter.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const textOpacity = enter.interpolate({ inputRange: [0.3, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const textShift = enter.interpolate({ inputRange: [0.3, 1], outputRange: [14, 0], extrapolate: 'clamp' });

  return (
    <Animated.View
      style={[styles.overlay, { opacity: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}
    >
      <Animated.View style={[styles.halo, styles.haloOuter, { opacity: enter, transform: [{ scale: haloScale }] }]} />
      <Animated.View style={[styles.halo, styles.haloInner, { opacity: enter, transform: [{ scale: haloScale }] }]} />
      <Animated.Image source={LOGO} style={[styles.logo, { transform: [{ scale: logoScale }] }]} />

      <Animated.View style={[styles.caption, { opacity: textOpacity, transform: [{ translateY: textShift }] }]}>
        <Text variant="headlineMedium" style={styles.name}>
          {APP_NAME}
        </Text>
        <Text variant="bodyMedium" style={styles.tagline}>
          Contacts, locations and meetings, all on your device.
        </Text>
        <Text style={styles.byline}>By {DEVELOPER_NAME}</Text>
      </Animated.View>

      <Animated.View style={[styles.spinner, { bottom: insets.bottom + 56, opacity: textOpacity }]}>
        <Spinner size={26} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: INTRO_COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: LOGO_SIZE, height: LOGO_SIZE },
  halo: { position: 'absolute' },
  haloOuter: { width: 264, height: 264, borderRadius: 132, backgroundColor: INTRO_COLORS.haloOuter },
  haloInner: { width: 200, height: 200, borderRadius: 100, backgroundColor: INTRO_COLORS.haloInner },
  // Hung below the screen centre so the logo itself stays exactly where the system splash drew it.
  caption: { position: 'absolute', top: '50%', left: 32, right: 32, marginTop: 112, alignItems: 'center' },
  name: { fontWeight: '700', color: INTRO_COLORS.onBackground },
  tagline: { marginTop: 6, color: INTRO_COLORS.textMuted, textAlign: 'center' },
  byline: { marginTop: 10, fontSize: 10, letterSpacing: 0.6, color: INTRO_COLORS.textFaint, textAlign: 'center' },
  spinner: { position: 'absolute', alignSelf: 'center' },
});
