import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, FlatList, Alert } from 'react-native';
import { Appbar, List, IconButton, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import EmptyState from '../components/EmptyState';
import {
  listLocationTypes,
  findOrCreateLocationType,
  renameLocationType,
  deleteLocationType,
} from '../db/repositories/locationTypes';
import { listDepartments, findOrCreateDepartment, renameDepartment, deleteDepartment } from '../db/repositories/departments';
import { listPositions, findOrCreatePosition, renamePosition, deletePosition } from '../db/repositories/positions';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'ManageMasters'>;

interface NamedRecord {
  id: string;
  name: string;
}

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

const ADAPTERS: Record<
  Props['route']['params']['kind'],
  {
    title: string;
    singular: string;
    icon: Icon;
    list: () => Promise<NamedRecord[]>;
    add: (name: string) => Promise<NamedRecord>;
    rename: (id: string, name: string) => Promise<void>;
    remove: (id: string) => Promise<void>;
  }
> = {
  locationType: {
    title: 'Location Types',
    singular: 'location type',
    icon: 'shape-outline',
    list: listLocationTypes,
    add: findOrCreateLocationType,
    rename: renameLocationType,
    remove: deleteLocationType,
  },
  department: {
    title: 'Departments',
    singular: 'department',
    icon: 'sitemap-outline',
    list: listDepartments,
    add: findOrCreateDepartment,
    rename: renameDepartment,
    remove: deleteDepartment,
  },
  position: {
    title: 'Positions',
    singular: 'position',
    icon: 'briefcase-outline',
    list: listPositions,
    add: findOrCreatePosition,
    rename: renamePosition,
    remove: deletePosition,
  },
};

export default function ManageMastersScreen({ route, navigation }: Props) {
  const styles = useStyles();
  const { kind } = route.params;
  const adapter = ADAPTERS[kind];
  const [items, setItems] = useState<NamedRecord[]>([]);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const load = useCallback(async () => setItems(await adapter.list()), [adapter]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const add = async () => {
    const name = draft.trim();
    if (!name) return;
    setDraft('');
    await adapter.add(name);
    load();
  };

  const startEdit = (item: NamedRecord) => {
    setEditingId(item.id);
    setEditingName(item.name);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    const name = editingName.trim();
    if (name) await adapter.rename(editingId, name);
    setEditingId(null);
    load();
  };

  const remove = (item: NamedRecord) => {
    Alert.alert(
      `Delete "${item.name}"?`,
      'Contacts linked to it keep their other details, they just lose this link.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await adapter.remove(item.id);
            load();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={adapter.title} />
      </AppHeader>
      <View style={styles.addRow}>
        <TextInput
          mode="outlined"
          dense
          placeholder={`Add a ${adapter.singular}`}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          style={styles.addInput}
        />
        <IconButton icon="plus" mode="contained-tonal" onPress={add} />
      </View>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon={adapter.icon} title={`No ${adapter.title.toLowerCase()} yet`} />}
        renderItem={({ item }) =>
          editingId === item.id ? (
            <View style={styles.editRow}>
              <TextInput
                mode="outlined"
                dense
                value={editingName}
                onChangeText={setEditingName}
                onSubmitEditing={saveEdit}
                autoFocus
                style={styles.editInput}
              />
              <IconButton icon="check" onPress={saveEdit} />
            </View>
          ) : (
            <List.Item
              title={item.name}
              left={() => <List.Icon icon={adapter.icon} />}
              right={() => (
                <View style={styles.rowActions}>
                  <IconButton icon="pencil-outline" size={18} onPress={() => startEdit(item)} />
                  <IconButton icon="delete-outline" size={18} onPress={() => remove(item)} />
                </View>
              )}
              style={styles.item}
            />
          )
        }
      />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingTop: 12 },
  addInput: { flex: 1 },
  list: { paddingBottom: 48, paddingTop: 8 },
  item: { backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder, marginHorizontal: 12, marginVertical: 4, borderRadius: 14, overflow: 'hidden' },
  rowActions: { flexDirection: 'row' },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.cardBorder,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 14,
    paddingLeft: 12,
  },
  editInput: { flex: 1, backgroundColor: 'transparent' },
}));
