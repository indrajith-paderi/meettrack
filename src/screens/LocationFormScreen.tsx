import React, { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Appbar, TextInput, Button, Text } from 'react-native-paper';
import * as Location from 'expo-location';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { createLocation, deleteLocation, getLocation, updateLocation } from '../db/repositories/locations';
import MasterPickerField from '../components/MasterPickerField';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'LocationForm'>;

export default function LocationFormScreen({ route, navigation }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { locationId } = route.params ?? {};
  const [name, setName] = useState('');
  const [locationTypeId, setLocationTypeId] = useState<string | null>(null);
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!locationId) return;
    (async () => {
      const l = await getLocation(locationId);
      if (!l) return;
      setName(l.name ?? '');
      setLocationTypeId(l.locationTypeId);
      setLat(l.lat != null ? String(l.lat) : '');
      setLng(l.lng != null ? String(l.lng) : '');
      setState(l.state ?? '');
      setDistrict(l.district ?? '');
      setNote(l.note ?? '');
    })();
  }, [locationId]);

  const useCurrentLocation = async () => {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return;
    const loc = await Location.getCurrentPositionAsync({});
    setLat(String(loc.coords.latitude));
    setLng(String(loc.coords.longitude));
  };

  const save = async () => {
    const input = {
      name: name || null,
      locationTypeId,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      state: state || null,
      district: district || null,
      note: note || null,
    };
    if (locationId) await updateLocation(locationId, input);
    else await createLocation(input);
    navigation.goBack();
  };

  const remove = () => {
    if (!locationId) return;
    Alert.alert('Delete location', 'Contacts and meetings linked to it keep their other details, they just lose this link.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteLocation(locationId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={locationId ? 'Edit Location' : 'New Location'} />
        {locationId ? <Appbar.Action icon="delete-outline" onPress={remove} /> : null}
      </AppHeader>
      <KeyboardAwareScrollView
        contentContainerStyle={{ ...styles.form, paddingBottom: 48 + insets.bottom }}
        enableOnAndroid
        extraScrollHeight={24}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput mode="outlined" label="Name" value={name} onChangeText={setName} style={styles.field} />
        <MasterPickerField kind="locationType" label="Location Type" value={locationTypeId} onChange={setLocationTypeId} />

        <View style={styles.row}>
          <TextInput mode="outlined" label="State" value={state} onChangeText={setState} style={[styles.field, styles.half]} />
          <TextInput mode="outlined" label="District" value={district} onChangeText={setDistrict} style={[styles.field, styles.half]} />
        </View>

        <TextInput
          mode="outlined"
          label="Note"
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={3}
          style={styles.field}
        />

        <Text variant="labelLarge" style={styles.sectionLabel}>Coordinates</Text>
        <View style={styles.row}>
          <TextInput mode="outlined" label="Latitude" value={lat} onChangeText={setLat} keyboardType="numeric" style={[styles.field, styles.half]} />
          <TextInput mode="outlined" label="Longitude" value={lng} onChangeText={setLng} keyboardType="numeric" style={[styles.field, styles.half]} />
        </View>
        <Button mode="text" icon="crosshairs-gps" onPress={useCurrentLocation} style={styles.locBtn}>
          Use current location
        </Button>

        <Button mode="contained" onPress={save} style={styles.save} contentStyle={{ height: 48 }}>
          Save location
        </Button>
      </KeyboardAwareScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  form: { padding: 16, paddingBottom: 48 },
  field: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  sectionLabel: { marginTop: 8, marginBottom: 8, color: c.textMuted },
  locBtn: { alignSelf: 'flex-start', marginBottom: 8 },
  save: { marginTop: 24, borderRadius: 12 },
}));
