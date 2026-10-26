import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Meeting } from '../models/types';
import { setMeetingNotificationId } from '../db/repositories/meetings';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

let channelReady = false;

async function ensureChannel() {
  if (Platform.OS !== 'android' || channelReady) return;
  await Notifications.setNotificationChannelAsync('meeting-alerts', {
    name: 'Meeting Alerts',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    sound: 'default',
  });
  channelReady = true;
}

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.status === 'granted';
}

/** Schedules (or re-schedules) the reminder notification for a meeting. */
export async function scheduleMeetingReminder(meeting: Meeting): Promise<string | null> {
  await ensureChannel();
  if (meeting.notificationId) {
    await Notifications.cancelScheduledNotificationAsync(meeting.notificationId).catch(() => {});
  }
  if (!meeting.datetime || meeting.status !== 'scheduled') {
    await setMeetingNotificationId(meeting.id, null);
    return null;
  }
  const minutesBefore = meeting.reminderMinutesBefore ?? 15;
  const fireDate = new Date(new Date(meeting.datetime).getTime() - minutesBefore * 60 * 1000);
  if (fireDate.getTime() <= Date.now()) {
    await setMeetingNotificationId(meeting.id, null);
    return null;
  }
  const granted = await requestNotificationPermission();
  if (!granted) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: meeting.title || 'Upcoming meeting',
      body: buildReminderBody(meeting, minutesBefore),
      data: { meetingId: meeting.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireDate,
      channelId: 'meeting-alerts',
    },
  });
  await setMeetingNotificationId(meeting.id, id);
  return id;
}

export async function cancelMeetingReminder(meeting: Meeting): Promise<void> {
  if (!meeting.notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(meeting.notificationId).catch(() => {});
  await setMeetingNotificationId(meeting.id, null);
}

function buildReminderBody(meeting: Meeting, minutesBefore: number): string {
  const parts: string[] = [`In ${minutesBefore} min`];
  if (meeting.place) parts.push(`at ${meeting.place}`);
  if (meeting.mode) parts.push(`(${meeting.mode})`);
  return parts.join(' ');
}
