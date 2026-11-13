import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { Appbar, Button, Card, IconButton, List, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import dayjs, { Dayjs } from 'dayjs';
import AppHeader from '../components/AppHeader';
import StatusBadge from '../components/StatusBadge';
import { Shimmer, SkeletonRows } from '../components/Skeleton';
import { Meeting } from '../models/types';
import { listMeetings } from '../db/repositories/meetings';
import { buildDayScheduleShareText, shareTextToWhatsApp } from '../services/share';
import { RootStackParamList } from '../navigation/types';
import { statusColor } from '../theme/theme';
import { makeStyles, useColors } from '../theme/ThemeProvider';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const KEY_FORMAT = 'YYYY-MM-DD';
const MAX_DOTS = 3;
const SWIPE_DISTANCE = 50;

const MODE_ICONS: Record<'online' | 'offline' | 'call', keyof typeof MaterialCommunityIcons.glyphMap> = {
  online: 'video-outline',
  offline: 'map-marker-outline',
  call: 'phone-outline',
};

/** Monday-first grid for one month: leading blanks, then each day. */
function buildMonthCells(month: Dayjs): (Dayjs | null)[] {
  const leading = (month.day() + 6) % 7; // dayjs: 0 = Sunday
  const cells: (Dayjs | null)[] = Array.from({ length: leading }, () => null);
  for (let d = 1; d <= month.daysInMonth(); d++) cells.push(month.date(d));
  while (cells.length % 7) cells.push(null);
  return cells;
}

/** Selection when landing on a month: today if it is in that month, otherwise the 1st. */
function defaultSelection(month: Dayjs): string {
  const today = dayjs();
  return (month.isSame(today, 'month') ? today : month).format(KEY_FORMAT);
}

interface DayCellProps {
  dateKey: string;
  label: number;
  selected: boolean;
  isToday: boolean;
  dots: string; // comma-joined colours; a string keeps memo comparison cheap
  onPress: (key: string) => void;
}

const DayCell = memo(function DayCell({ dateKey, label, selected, isToday, dots, onPress }: DayCellProps) {
  const styles = useStyles();
  return (
    <Pressable
      style={styles.cell}
      onPress={() => onPress(dateKey)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={dayjs(dateKey).format('dddd D MMMM')}
    >
      <View style={[styles.dayCircle, isToday && !selected && styles.todayCircle, selected && styles.selectedCircle]}>
        <Text
          variant="bodyMedium"
          style={[styles.dayText, isToday && styles.todayText, selected && styles.selectedText]}
        >
          {label}
        </Text>
      </View>
      <View style={styles.dots}>
        {dots
          ? dots.split(',').map((color, i) => <View key={i} style={[styles.dot, { backgroundColor: color }]} />)
          : null}
      </View>
    </Pressable>
  );
});

export default function CalendarScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  const colors = useColors();

  const [month, setMonth] = useState(() => dayjs().startOf('month'));
  const [selected, setSelected] = useState(() => defaultSelection(dayjs().startOf('month')));
  const [byDay, setByDay] = useState<Map<string, Meeting[]> | null>(null);
  const [slide] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(1));
  const requestId = useRef(0);

  const load = useCallback(async (target: Dayjs) => {
    const id = ++requestId.current;
    const data = await listMeetings({
      datetimeFrom: target.toISOString(),
      datetimeTo: target.add(1, 'month').toISOString(),
    });
    if (id !== requestId.current) return; // a newer month was requested meanwhile
    const map = new Map<string, Meeting[]>();
    // listMeetings is newest-first; walk it backwards so each day's list is in time order.
    for (let i = data.length - 1; i >= 0; i--) {
      const m = data[i];
      if (!m.datetime) continue;
      const key = dayjs(m.datetime).format(KEY_FORMAT);
      const list = map.get(key);
      if (list) list.push(m);
      else map.set(key, [m]);
    }
    setByDay(map);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(month);
    }, [load, month]),
  );

  const goToMonth = useCallback(
    (next: Dayjs) => {
      const dir = next.isAfter(month) ? 1 : -1;
      setMonth(next);
      setSelected(defaultSelection(next));
      slide.setValue(dir * 28);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(slide, { toValue: 0, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(fade, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start();
    },
    [month, slide, fade],
  );

  const prevMonth = useCallback(() => goToMonth(month.subtract(1, 'month')), [goToMonth, month]);
  const nextMonth = useCallback(() => goToMonth(month.add(1, 'month')), [goToMonth, month]);

  const goToToday = () => {
    const thisMonth = dayjs().startOf('month');
    if (thisMonth.isSame(month, 'month')) setSelected(dayjs().format(KEY_FORMAT));
    else goToMonth(thisMonth);
  };

  // Horizontal swipe on the grid changes month; vertical drags fall through to the scroll view.
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderRelease: (_, g) => {
          if (g.dx <= -SWIPE_DISTANCE) nextMonth();
          else if (g.dx >= SWIPE_DISTANCE) prevMonth();
        },
      }),
    [prevMonth, nextMonth],
  );

  const cells = useMemo(() => buildMonthCells(month), [month]);
  const todayKey = dayjs().format(KEY_FORMAT);

  const dotsFor = (key: string) => {
    const list = byDay?.get(key);
    if (!list) return '';
    const seen: string[] = [];
    for (const m of list) {
      const color = statusColor(colors, m.status);
      if (!seen.includes(color)) seen.push(color);
      if (seen.length === MAX_DOTS) break;
    }
    return seen.join(',');
  };

  const selectedDay = dayjs(selected);
  const dayMeetings = byDay?.get(selected) ?? [];
  const isCurrentView = month.isSame(dayjs(), 'month') && selected === todayKey;

  const share = () => shareTextToWhatsApp(buildDayScheduleShareText(dayMeetings, selectedDay));

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Calendar" />
        {dayMeetings.length ? <Appbar.Action icon="whatsapp" onPress={share} accessibilityLabel="Share this day" /> : null}
      </AppHeader>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}>
        <Card style={styles.card}>
          <View style={styles.monthHeader}>
            <IconButton icon="chevron-left" onPress={prevMonth} accessibilityLabel="Previous month" style={styles.navBtn} />
            <Text variant="titleMedium" style={styles.monthLabel}>
              {month.format('MMMM YYYY')}
            </Text>
            <IconButton icon="chevron-right" onPress={nextMonth} accessibilityLabel="Next month" style={styles.navBtn} />
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((d, i) => (
              <Text key={i} variant="labelSmall" style={[styles.weekday, i >= 5 && styles.weekend]}>
                {d}
              </Text>
            ))}
          </View>

          <Animated.View
            {...panResponder.panHandlers}
            style={[styles.grid, { opacity: fade, transform: [{ translateX: slide }] }]}
          >
            {cells.map((day, i) =>
              day ? (
                <DayCell
                  key={i}
                  dateKey={day.format(KEY_FORMAT)}
                  label={day.date()}
                  selected={day.format(KEY_FORMAT) === selected}
                  isToday={day.format(KEY_FORMAT) === todayKey}
                  dots={dotsFor(day.format(KEY_FORMAT))}
                  onPress={setSelected}
                />
              ) : (
                <View key={i} style={styles.cell} />
              ),
            )}
          </Animated.View>

          {!isCurrentView ? (
            <Button compact mode="text" icon="calendar-today" onPress={goToToday} style={styles.todayBtn}>
              Today
            </Button>
          ) : null}
        </Card>

        <View style={styles.agendaHeader}>
          <Text variant="titleMedium" style={styles.agendaTitle}>
            {selected === todayKey ? 'Today' : selectedDay.format('dddd')}
            <Text variant="titleMedium" style={styles.agendaDate}>
              {'  '}
              {selectedDay.format('D MMM')}
            </Text>
          </Text>
          {byDay ? (
            <Text variant="bodySmall" style={styles.agendaCount}>
              {dayMeetings.length ? `${dayMeetings.length} meeting${dayMeetings.length === 1 ? '' : 's'}` : ''}
            </Text>
          ) : null}
        </View>

        {!byDay ? (
          <Shimmer>
            <SkeletonRows rows={2} trailing />
          </Shimmer>
        ) : dayMeetings.length === 0 ? (
          <Card style={styles.card}>
            <View style={styles.empty}>
              <MaterialCommunityIcons name="calendar-blank-outline" size={36} color={colors.iconFaint} />
              <Text variant="bodyMedium" style={styles.emptyText}>
                Nothing scheduled
              </Text>
              <Button
                mode="contained-tonal"
                icon="plus"
                onPress={() => navigation.navigate('MeetingForm', { date: selected })}
                style={styles.emptyBtn}
              >
                Schedule a meeting
              </Button>
            </View>
          </Card>
        ) : (
          <Card style={styles.card}>
            {dayMeetings.map((m, i) => (
              <View key={m.id}>
                {i > 0 ? <View style={styles.divider} /> : null}
                <List.Item
                  title={m.title || 'Meeting'}
                  description={[m.datetime ? dayjs(m.datetime).format('hh:mm A') : 'No time set', m.place]
                    .filter(Boolean)
                    .join(' · ')}
                  titleNumberOfLines={1}
                  descriptionNumberOfLines={1}
                  left={(props) => <List.Icon {...props} icon={m.mode ? MODE_ICONS[m.mode] : 'calendar-blank-outline'} />}
                  right={() => <StatusBadge status={m.status} />}
                  onPress={() => navigation.navigate('MeetingDetail', { meetingId: m.id })}
                  style={styles.listRow}
                />
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const CELL_HEIGHT = 48;

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  body: { padding: 16 },
  card: {
    borderRadius: 20,
    marginBottom: 16,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.cardBorder,
    overflow: 'hidden',
  },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 6 },
  navBtn: { margin: 0 },
  monthLabel: { fontWeight: '700', color: c.onSurface },
  weekRow: { flexDirection: 'row', paddingHorizontal: 8, marginTop: 2, marginBottom: 4 },
  weekday: { flex: 1, textAlign: 'center', color: c.textFaint, fontWeight: '700' },
  weekend: { color: c.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8, paddingBottom: 10 },
  cell: { width: `${100 / 7}%`, height: CELL_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  dayCircle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  todayCircle: { borderWidth: 1.5, borderColor: c.primary },
  selectedCircle: { backgroundColor: c.primary },
  dayText: { color: c.onSurface },
  todayText: { color: c.primary, fontWeight: '700' },
  selectedText: { color: c.onPrimary, fontWeight: '700' },
  dots: { flexDirection: 'row', gap: 3, height: 5, marginTop: 2 },
  dot: { width: 5, height: 5, borderRadius: 2.5 },
  todayBtn: { alignSelf: 'center', marginBottom: 8, marginTop: -4 },
  agendaHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10, paddingHorizontal: 4 },
  agendaTitle: { fontWeight: '700', color: c.onSurface },
  agendaDate: { fontWeight: '400', color: c.textMuted },
  agendaCount: { color: c.textMuted },
  listRow: { paddingRight: 8 },
  divider: { height: 1, backgroundColor: c.divider, marginLeft: 56 },
  empty: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16 },
  emptyText: { color: c.textMuted, marginTop: 8 },
  emptyBtn: { marginTop: 14, borderRadius: 12 },
}));
