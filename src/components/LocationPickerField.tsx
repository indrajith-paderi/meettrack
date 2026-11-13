import React, { useEffect, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Portal, Modal, List, Searchbar } from 'react-native-paper';
import { LocationItem } from '../models/types';
import { listLocations, getLocation } from '../db/repositories/locations';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import PickerField from './PickerField';
import EmptyState from './EmptyState';
import { makeStyles, useColors } from '../theme/ThemeProvider';

interface Props {
  label: string;
  locationId: string | null;
  onChange: (locationId: string | null) => void;
}

export default function LocationPickerField({ label, locationId, onChange }: Props) {
  const styles = useStyles();
  const colors = useColors();
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  const [results, setResults] = useState<LocationItem[]>([]);
  const [selected, setSelected] = useState<LocationItem | null>(null);

  useEffect(() => {
    if (locationId) getLocation(locationId).then(setSelected);
    else setSelected(null);
  }, [locationId]);

  useEffect(() => {
    if (visible) listLocations(debouncedQuery).then(setResults);
  }, [visible, debouncedQuery]);

  return (
    <View>
      <PickerField
        label={label}
        icon="map-marker-outline"
        placeholder="Not linked"
        valueLabel={selected?.name ?? null}
        onPress={() => setVisible(true)}
        onClear={selected ? () => onChange(null) : undefined}
      />
      <Portal>
        <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
          <View style={styles.handle} />
          <Searchbar placeholder="Search locations" value={query} onChangeText={setQuery} style={styles.search} />
          <ScrollView style={styles.resultsScroll} keyboardShouldPersistTaps="handled">
            {results.length === 0 ? (
              <EmptyState icon="map-marker-outline" title="No locations found" />
            ) : (
              results.map((l) => (
                <List.Item
                  key={l.id}
                  title={l.name || 'Unnamed location'}
                  description={[l.district, l.state].filter(Boolean).join(', ') || undefined}
                  titleNumberOfLines={1}
                  descriptionNumberOfLines={1}
                  left={() => <List.Icon icon="map-marker-outline" />}
                  right={l.id === locationId ? () => <List.Icon icon="check" color={colors.primary} /> : undefined}
                  onPress={() => {
                    onChange(l.id);
                    setVisible(false);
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
  resultsScroll: { flexGrow: 0 },
}));
