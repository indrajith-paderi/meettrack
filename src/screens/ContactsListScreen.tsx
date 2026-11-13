import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, FlatList } from 'react-native';
import { Appbar, Searchbar, List, Avatar, FAB, Chip } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Contact } from '../models/types';
import { listContacts } from '../db/repositories/contacts';
import { listPositions } from '../db/repositories/positions';
import { listLocations } from '../db/repositories/locations';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import EmptyState from '../components/EmptyState';
import SkeletonList from '../components/Skeleton';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, never>;

export default function ContactsListScreen({ navigation }: any) {
  const styles = useStyles();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  // null until the first load finishes, so the skeleton shows instead of a false empty state.
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  const [positionNames, setPositionNames] = useState<Record<string, string>>({});
  const [locationNames, setLocationNames] = useState<Record<string, string>>({});

  const load = useCallback(async (q?: string) => {
    const [data, positions, locations] = await Promise.all([
      listContacts({ search: q }),
      listPositions(),
      listLocations(),
    ]);
    setContacts(data);
    setPositionNames(Object.fromEntries(positions.map((p) => [p.id, p.name])));
    setLocationNames(Object.fromEntries(locations.map((l) => [l.id, l.name ?? 'Unnamed location'])));
    return data;
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(debouncedQuery);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedQuery]),
  );

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Contacts" />
        <Appbar.Action icon="account-arrow-down-outline" onPress={() => navigation.navigate('ImportContacts')} />
      </AppHeader>
      <Searchbar
        placeholder="Search contacts..."
        value={query}
        onChangeText={setQuery}
        style={styles.search}
        elevation={0}
      />
      {contacts === null ? (
        <SkeletonList leading="avatar" />
      ) : (
      <FlatList
        data={contacts}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="account-group-outline" title="No contacts yet" subtitle="Tap + to add your first contact" />
        }
        renderItem={({ item }) => (
          <List.Item
            title={item.name || 'Unnamed contact'}
            description={
              [
                item.positionId ? positionNames[item.positionId] : null,
                item.locationId ? locationNames[item.locationId] : null,
              ]
                .filter(Boolean)
                .join(' · ') || undefined
            }
            titleNumberOfLines={1}
            descriptionNumberOfLines={1}
            left={() => (
              <Avatar.Text
                size={44}
                label={(item.name || '?').trim().charAt(0).toUpperCase()}
                style={styles.avatar}
              />
            )}
            right={() =>
              item.tags.length ? (
                <View style={styles.tagWrap}>
                  <Chip compact style={styles.tagChip}>
                    {item.tags[0]}
                  </Chip>
                </View>
              ) : null
            }
            onPress={() => navigation.navigate('ContactDetail', { contactId: item.id })}
            style={styles.item}
          />
        )}
      />
      )}
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('ContactForm', {})} />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  search: { marginHorizontal: 16, marginVertical: 10, borderRadius: 16, backgroundColor: c.chipBg },
  list: { paddingBottom: 96 },
  item: { backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder, marginHorizontal: 12, marginVertical: 4, borderRadius: 14 },
  avatar: { marginLeft: 4, backgroundColor: c.primary },
  tagWrap: { justifyContent: 'center' },
  tagChip: { backgroundColor: c.chipBg },
  fab: { position: 'absolute', right: 20, bottom: 24, backgroundColor: c.primary },
}));
