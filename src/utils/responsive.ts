import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// 375dp is a common mid-size phone width; everything scales relative to it
// but is clamped so very small or very large/tablet screens don't distort.
const BASE_WIDTH = 375;
const MIN_FACTOR = 0.85;
const MAX_FACTOR = 1.3;

function widthFactor(): number {
  const raw = SCREEN_WIDTH / BASE_WIDTH;
  return Math.min(Math.max(raw, MIN_FACTOR), MAX_FACTOR);
}

/** Scales a size fully with screen width. Best for spacing that should track width closely. */
export function scale(size: number): number {
  return Math.round(size * widthFactor());
}

/** Scales gently, settling between the original size and the full scale. Best for font sizes and icons. */
export function moderateScale(size: number, factor = 0.4): number {
  return Math.round(size + (scale(size) - size) * factor);
}

export const screenWidth = SCREEN_WIDTH;
export const screenHeight = SCREEN_HEIGHT;
export const isSmallScreen = SCREEN_WIDTH <= 360;
export const isLargeScreen = SCREEN_WIDTH >= 600; // tablets / foldables unfolded

// Pass as maxFontSizeMultiplier on labels inside fixed-width rows (badges, stat tiles)
// so large accessibility text settings can't push them past their container.
export const TIGHT_FONT_SCALE = 1.3;
