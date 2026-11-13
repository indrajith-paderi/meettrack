import React, { useEffect, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Portal, Modal, List, Searchbar, Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { listDepartments, findOrCreateDepartment, getDepartment } from '../db/repositories/departments';
import { listPositions, findOrCreatePosition, getPosition } from '../db/repositories/positions';
import { listLocationTypes, findOrCreateLocationType, getLocationType } from '../db/repositories/locationTypes';
import PickerField from './PickerField';
import EmptyState from './EmptyState';
import { makeStyles, useColors } from '../theme/ThemeProvider';

export type MasterKind = 'department' | 'position' | 'locationType';

interface NamedRecord {
  id: string;
  name: string;
}

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

const ADAPTERS: Record<
  MasterKind,
  {
    list: () => Promise<NamedRecord[]>;
    get: (id: string) => Promise<NamedRecord | null>;
    findOrCreate: (name: string) => Promise<NamedRecord>;
    icon: Icon;
  }
> = {
  department: {
    list: listDepartments,
    get: getDepartment,
    findOrCreate: findOrCreateDepartment,
    icon: 'sitemap-outline',
  },
  position: {
    list: listPositions,
    get: getPosition,
    findOrCreate: findOrCreatePosition,
    icon: 'briefcase-outline',
  },
  locationType: {
    list: listLocationTypes,
    get: getLocationType,
    findOrCreate: findOrCreateLocationType,
    icon: 'shape-outline',
  },
};

interface Props {
  kind: MasterKind;
  label: string;
  value: string | null;
  onChange: (id: string | null) => void;
}

/** A dropdown-style field for the simple, name-only masters (Department, Position,
 * Location Type): search the existing list, or type a new name and add it on the fly. */
export default function MasterPickerField({ kind, label, value, onChange }: Props) {
  const styles = useStyles();
  const colors = useColors();
  const adapter = ADAPTERS[kind];
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [all, setAll] = useState<NamedRecord[]>([]);
  const [selected, setSelected] = useState<NamedRecord | null>(null);

  useEffect(() => {
    if (value) adapter.get(value).then(setSelected);
    else setSelected(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, kind]);

  useEffect(() => {
    if (visible) adapter.list().then(setAll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, kind]);

  const trimmedQuery = query.trim();
  const filtered = trimmedQuery
    ? all.filter((r) => r.name.toLowerCase().includes(trimmedQuery.toLowerCase()))
    : all;
  const exactMatch = all.some((r) => r.name.toLowerCase() === trimmedQuery.toLowerCase());

  const close = () => {
    setVisible(false);
    setQuery('');
  };

  const addAndSelect = async () => {
    if (!trimmedQuery) return;
    const created = await adapter.findOrCreate(trimmedQuery);
    onChange(created.id);
    close();
  };

  return (
    <View>
      <PickerField
        label={label}
        icon={adapter.icon}
        placeholder="Not linked"
        valueLabel={selected?.name ?? null}
        onPress={() => setVisible(true)}
        onClear={selected ? () => onChange(null) : undefined}
      />
      <Portal>
        <Modal visible={visible} onDismiss={close} contentContainerStyle={styles.modal}>
          <View style={styles.handle} />
          <Searchbar
            placeholder={`Search or add a ${label.toLowerCase()}`}
            value={query}
            onChangeText={setQuery}
            style={styles.search}
          />
          {trimmedQuery && !exactMatch ? (
            <Button mode="contained-tonal" icon="plus" onPress={addAndSelect} style={styles.addBtn}>
              Add &quot;{trimmedQuery}&quot;
            </Button>
          ) : null}
          <ScrollView style={styles.resultsScroll} keyboardShouldPersistTaps="handled">
            {filtered.length === 0 ? (
              <EmptyState icon="magnify" title={`No ${label.toLowerCase()} found`} />
            ) : (
              filtered.map((r) => (
                <List.Item
                  key={r.id}
                  title={r.name}
                  left={() => <List.Icon icon={adapter.icon} />}
                  right={r.id === value ? () => <List.Icon icon="check" color={colors.primary} /> : undefined}
                  onPress={() => {
                    onChange(r.id);
                    close();
                  }}
                />
              ))
            )}
          </ScrollView>
        </Modal>
      </Portal>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  modal: { backgroundColor: c.card, marginHorizontal: 20, borderRadius: 20, padding: 16, maxHeight: '70%', overflow: 'hidden' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: c.outlineVariant, alignSelf: 'center', marginBottom: 12 },
  search: { marginBottom: 8, elevation: 0, backgroundColor: c.subtleFill },
  addBtn: { marginBottom: 8, borderRadius: 12 },
  resultsScroll: { flexGrow: 0 },
}));
