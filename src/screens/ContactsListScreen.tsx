import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, StyleSheet, FlatList } from 'react-native';
import { Appbar, Searchbar, List, Avatar, FAB, Chip } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { addContactsChangeListener } from 'expo-contacts';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Contact } from '../models/types';
import { listContacts } from '../db/repositories/contacts';
import { pullPhoneChanges } from '../services/phoneContactSync';
import EmptyState from '../components/EmptyState';

type Props = NativeStackScreenProps<RootStackParamList, never>;

export default function ContactsListScreen({ navigation }: any) {
  const [query, setQuery] = useState('');
  const [contacts, setContacts] = useState<Contact[]>([]);

  const load = useCallback(async (q?: string) => {
    const data = await listContacts(q);
    setContacts(data);
    return data;
  }, []);

  const syncFromPhone = useCallback(async (q?: string) => {
    const data = await load(q);
    const linked = data.filter((c) => c.phoneContactId);
    if (linked.length === 0) return;
    const { updated, unlinked } = await pullPhoneChanges(linked);
    if (updated > 0 || unlinked > 0) load(q);
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      syncFromPhone(query);
      const sub = addContactsChangeListener(() => syncFromPhone(query));
      return () => sub.remove();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query]),
  );

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Contacts" />
        <Appbar.Action icon="account-arrow-down-outline" onPress={() => navigation.navigate('ImportContacts')} />
      </AppHeader>
      <Searchbar
        placeholder="Search name, place, position..."
        value={query}
        onChangeText={(t) => {
          setQuery(t);
          load(t);
        }}
        style={styles.search}
        elevation={0}
      />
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
            description={[item.position, item.place].filter(Boolean).join(' · ') || undefined}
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
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('ContactForm', {})} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  search: { marginHorizontal: 16, marginVertical: 10, borderRadius: 16, backgroundColor: '#EEF1FB' },
  list: { paddingBottom: 96 },
  item: { backgroundColor: '#fff', marginHorizontal: 12, marginVertical: 4, borderRadius: 14 },
  avatar: { marginLeft: 4, backgroundColor: '#2F5DE3' },
  tagWrap: { justifyContent: 'center' },
  tagChip: { backgroundColor: '#EEF1FB' },
  fab: { position: 'absolute', right: 20, bottom: 24, backgroundColor: '#2F5DE3' },
});
