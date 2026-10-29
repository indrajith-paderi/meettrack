import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Meeting, MeetingReminder } from '../models/types';
import { setReminderNotificationId } from '../db/repositories/reminders';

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

/** (Re-)schedules every reminder on a meeting, cancelling any notification each one had before. */
export async function scheduleMeetingReminder(meeting: Meeting): Promise<void> {
  await ensureChannel();

  for (const reminder of meeting.reminders) {
    if (reminder.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(reminder.notificationId).catch(() => {});
      await setReminderNotificationId(reminder.id, null);
    }
  }

  if (!meeting.datetime || meeting.status !== 'scheduled' || meeting.reminders.length === 0) return;

  const granted = await requestNotificationPermission();
  if (!granted) return;

  for (const reminder of meeting.reminders) {
    const fireDate = new Date(new Date(meeting.datetime).getTime() - reminder.offsetMinutes * 60 * 1000);
    if (fireDate.getTime() <= Date.now()) continue;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: meeting.title || 'Upcoming meeting',
        body: buildReminderBody(meeting, reminder),
        data: { meetingId: meeting.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireDate,
        channelId: 'meeting-alerts',
      },
    });
    await setReminderNotificationId(reminder.id, id);
  }
}

export async function cancelMeetingReminder(meeting: Meeting): Promise<void> {
  for (const reminder of meeting.reminders) {
    if (!reminder.notificationId) continue;
    await Notifications.cancelScheduledNotificationAsync(reminder.notificationId).catch(() => {});
    await setReminderNotificationId(reminder.id, null);
  }
}

function buildReminderBody(meeting: Meeting, reminder: MeetingReminder): string {
  const parts: string[] = [`In ${formatOffset(reminder.offsetMinutes)}`];
  if (meeting.place) parts.push(`at ${meeting.place}`);
  if (meeting.mode) parts.push(`(${meeting.mode})`);
  return parts.join(' ');
}

function formatOffset(minutes: number): string {
  if (minutes % 1440 === 0) {
    const days = minutes / 1440;
    return `${days} day${days === 1 ? '' : 's'}`;
  }
  if (minutes % 60 === 0) {
    const hours = minutes / 60;
    return `${hours} hour${hours === 1 ? '' : 's'}`;
  }
  return `${minutes} min`;
}
