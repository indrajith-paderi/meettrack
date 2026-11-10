import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, StyleSheet, FlatList } from 'react-native';
import { Appbar, Searchbar, List, FAB } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { LocationItem, LocationType } from '../models/types';
import { listLocations } from '../db/repositories/locations';
import { listLocationTypes } from '../db/repositories/locationTypes';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import EmptyState from '../components/EmptyState';
import SkeletonList from '../components/Skeleton';

export default function LocationsListScreen({ navigation }: any) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  // null until the first load finishes, so the skeleton shows instead of a false empty state.
  const [locations, setLocations] = useState<LocationItem[] | null>(null);
  const [types, setTypes] = useState<LocationType[]>([]);

  const load = useCallback(async (q?: string) => {
    const [data, allTypes] = await Promise.all([listLocations(q), listLocationTypes()]);
    setLocations(data);
    setTypes(allTypes);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(debouncedQuery);
    }, [load, debouncedQuery]),
  );

  const typeName = (id: string | null) => (id ? types.find((t) => t.id === id)?.name : null);

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Locations" />
      </AppHeader>
      <Searchbar
        placeholder="Search locations..."
        value={query}
        onChangeText={setQuery}
        style={styles.search}
        elevation={0}
      />
      {locations === null ? (
        <SkeletonList />
      ) : (
      <FlatList
        data={locations}
        keyExtractor={(l) => l.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="map-marker-outline" title="No locations yet" subtitle="Tap + to add your first location" />
        }
        renderItem={({ item }) => (
          <List.Item
            title={item.name || 'Unnamed location'}
            description={[typeName(item.locationTypeId), item.district, item.state]
              .filter(Boolean)
              .join(' · ')}
            titleNumberOfLines={1}
            descriptionNumberOfLines={1}
            left={() => <List.Icon icon="map-marker-outline" />}
            onPress={() => navigation.navigate('LocationDetail', { locationId: item.id })}
            style={styles.item}
          />
        )}
      />
      )}
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('LocationForm', {})} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  search: { marginHorizontal: 16, marginVertical: 10, borderRadius: 16, backgroundColor: '#EEF1FB' },
  list: { paddingBottom: 96 },
  item: { backgroundColor: '#fff', marginHorizontal: 12, marginVertical: 4, borderRadius: 14, overflow: 'hidden' },
  fab: { position: 'absolute', right: 20, bottom: 24, backgroundColor: '#2F5DE3' },
});
