import React from 'react';
import { View } from 'react-native';
import { Text, TextInput, SegmentedButtons, IconButton, Button } from 'react-native-paper';
import { ReminderUnit } from '../models/types';
import { MAX_REMINDERS_PER_MEETING } from '../db/repositories/reminders';
import { makeStyles } from '../theme/ThemeProvider';

export interface ReminderDraft {
  amount: string;
  unit: ReminderUnit;
}

interface Props {
  reminders: ReminderDraft[];
  onChange: (reminders: ReminderDraft[]) => void;
}

const UNIT_MINUTES: Record<ReminderUnit, number> = { minutes: 1, hours: 60, days: 1440 };

export function offsetMinutesToDraft(minutes: number): ReminderDraft {
  if (minutes % 1440 === 0 && minutes > 0) return { amount: String(minutes / 1440), unit: 'days' };
  if (minutes % 60 === 0 && minutes > 0) return { amount: String(minutes / 60), unit: 'hours' };
  return { amount: String(minutes), unit: 'minutes' };
}

export function draftsToOffsets(reminders: ReminderDraft[]): number[] {
  return reminders
    .map((r) => {
      const amount = parseInt(r.amount, 10);
      if (!amount || amount <= 0) return null;
      return amount * UNIT_MINUTES[r.unit];
    })
    .filter((v): v is number => v != null);
}

export default function ReminderEditor({ reminders, onChange }: Props) {
  const styles = useStyles();
  const update = (index: number, patch: Partial<ReminderDraft>) => {
    const next = reminders.slice();
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(reminders.filter((_, i) => i !== index));
  };

  const add = () => {
    if (reminders.length >= MAX_REMINDERS_PER_MEETING) return;
    onChange([...reminders, { amount: '1', unit: 'days' }]);
  };

  return (
    <View>
      {reminders.length === 0 ? (
        <Text variant="bodySmall" style={styles.hint}>No reminders set.</Text>
      ) : null}
      {reminders.map((r, i) => (
        <View key={i} style={styles.row}>
          <TextInput
            mode="outlined"
            dense
            label="Before"
            value={r.amount}
            onChangeText={(v) => update(i, { amount: v.replace(/[^0-9]/g, '') })}
            keyboardType="numeric"
            style={styles.amountInput}
          />
          <SegmentedButtons
            value={r.unit}
            onValueChange={(v) => update(i, { unit: v as ReminderUnit })}
            density="small"
            style={styles.unitButtons}
            buttons={[
              { value: 'minutes', label: 'Min' },
              { value: 'hours', label: 'Hrs' },
              { value: 'days', label: 'Days' },
            ]}
          />
          <IconButton icon="close" size={18} onPress={() => remove(i)} style={styles.removeBtn} />
        </View>
      ))}
      {reminders.length < MAX_REMINDERS_PER_MEETING ? (
        <Button mode="text" icon="plus" compact onPress={add} style={styles.addBtn}>
          Add reminder ({reminders.length}/{MAX_REMINDERS_PER_MEETING})
        </Button>
      ) : (
        <Text variant="bodySmall" style={styles.hint}>Up to {MAX_REMINDERS_PER_MEETING} reminders per meeting.</Text>
      )}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  amountInput: { width: 72 },
  unitButtons: { flex: 1 },
  removeBtn: { margin: 0 },
  addBtn: { alignSelf: 'flex-start', marginTop: -4 },
  hint: { color: c.textFaint, marginBottom: 8 },
}));
