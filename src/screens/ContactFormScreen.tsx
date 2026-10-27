import React, { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, StyleSheet, Image, Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Appbar, TextInput, Button, SegmentedButtons, Avatar, IconButton, Text } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { createContact, deleteContact, findContactByPhone, getContact, updateContact } from '../db/repositories/contacts';
import { createOnPhone, deleteFromPhone, pushToPhone } from '../services/phoneContactSync';
import TagEditor from '../components/TagEditor';
import { moderateScale } from '../utils/responsive';
import { isValidPhoneNumber } from '../utils/phone';

const AVATAR_SIZE = moderateScale(76);

type Props = NativeStackScreenProps<RootStackParamList, 'ContactForm'>;

export default function ContactFormScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { contactId } = route.params ?? {};
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [place, setPlace] = useState('');
  const [email, setEmail] = useState('');
  const [phone1, setPhone1] = useState('');
  const [phone2, setPhone2] = useState('');
  const [phone3, setPhone3] = useState('');
  const [phoneTag1, setPhoneTag1] = useState('personal');
  const [phoneTag2, setPhoneTag2] = useState('personal');
  const [phoneTag3, setPhoneTag3] = useState('personal');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [phoneContactId, setPhoneContactId] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!contactId) return;
    (async () => {
      const c = await getContact(contactId);
      if (!c) return;
      setName(c.name ?? '');
      setPosition(c.position ?? '');
      setPlace(c.place ?? '');
      setEmail(c.email ?? '');
      setPhone1(c.phone1 ?? '');
      setPhone2(c.phone2 ?? '');
      setPhone3(c.phone3 ?? '');
      setPhoneTag1(c.phoneTag1 ?? 'personal');
      setPhoneTag2(c.phoneTag2 ?? 'personal');
      setPhoneTag3(c.phoneTag3 ?? 'personal');
      setLat(c.lat != null ? String(c.lat) : '');
      setLng(c.lng != null ? String(c.lng) : '');
      setPhotoUri(c.photoUri);
      setTags(c.tags);
      setPhoneContactId(c.phoneContactId);
    })();
  }, [contactId]);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (!result.canceled && result.assets?.[0]) setPhotoUri(result.assets[0].uri);
  };

  const useCurrentLocation = async () => {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return;
    const loc = await Location.getCurrentPositionAsync({});
    setLat(String(loc.coords.latitude));
    setLng(String(loc.coords.longitude));
  };

  const save = async () => {
    setPhoneError(null);
    const enteredPhones = [phone1, phone2, phone3].map((p) => p.trim()).filter(Boolean);
    if (enteredPhones.length === 0) {
      setPhoneError('At least one phone number is required.');
      return;
    }
    for (const p of enteredPhones) {
      if (!isValidPhoneNumber(p)) {
        setPhoneError(`"${p}" needs to be 7-15 digits (include the country code for non-local numbers).`);
        return;
      }
    }
    setSaving(true);
    for (const p of enteredPhones) {
      const existing = await findContactByPhone(p, contactId);
      if (existing) {
        setPhoneError(`${p} is already saved for ${existing.name || 'another contact'}.`);
        setSaving(false);
        return;
      }
    }
    const input = {
      name: name || null,
      position: position || null,
      place: place || null,
      email: email || null,
      phone1: phone1 || null,
      phone2: phone2 || null,
      phone3: phone3 || null,
      phoneTag1: phone1 ? phoneTag1 : null,
      phoneTag2: phone2 ? phoneTag2 : null,
      phoneTag3: phone3 ? phoneTag3 : null,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      photoUri,
      tags,
    };
    if (contactId) {
      await updateContact(contactId, input);
      if (phoneContactId) {
        pushToPhone(phoneContactId, { name: input.name, phone: input.phone1, email: input.email });
      }
      navigation.goBack();
      return;
    }
    const created = await createContact(input);
    Alert.alert('Add to phone contacts too?', 'This contact can stay only in MeetTrack, or you can also save it to your phone.', [
      { text: 'MeetTrack only', onPress: () => navigation.goBack() },
      {
        text: 'Add to phone too',
        onPress: async () => {
          const phoneId = await createOnPhone({ name: input.name, phone: input.phone1, email: input.email });
          if (phoneId) await updateContact(created.id, { phoneContactId: phoneId });
          navigation.goBack();
        },
      },
    ]);
  };

  const remove = () => {
    if (!contactId) return;
    if (phoneContactId) {
      Alert.alert('Delete contact', 'This contact is linked to your phone contacts.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'MeetTrack only',
          onPress: async () => {
            await deleteContact(contactId);
            navigation.goBack();
          },
        },
        {
          text: 'Delete from phone too',
          style: 'destructive',
          onPress: async () => {
            await deleteFromPhone(phoneContactId);
            await deleteContact(contactId);
            navigation.goBack();
          },
        },
      ]);
      return;
    }
    Alert.alert('Delete contact', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteContact(contactId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={contactId ? 'Edit Contact' : 'New Contact'} />
        {contactId ? <Appbar.Action icon="delete-outline" onPress={remove} /> : null}
      </AppHeader>
      <KeyboardAwareScrollView
        contentContainerStyle={{ ...styles.form, paddingBottom: 48 + insets.bottom }}
        enableOnAndroid
        extraScrollHeight={24}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.photoRow}>
          <View style={styles.photoWrap}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} />
            ) : (
              <Avatar.Text size={AVATAR_SIZE} label={(name || '?').charAt(0).toUpperCase()} />
            )}
            <IconButton icon="camera-outline" mode="contained-tonal" size={18} onPress={pickPhoto} style={styles.photoBtn} />
          </View>
        </View>

        <TextInput mode="outlined" label="Name" value={name} onChangeText={setName} style={styles.field} />
        <TextInput mode="outlined" label="Position" value={position} onChangeText={setPosition} style={styles.field} />
        <TextInput mode="outlined" label="Place" value={place} onChangeText={setPlace} style={styles.field} />
        <TextInput mode="outlined" label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" style={styles.field} />

        <PhoneRow label="Phone 1" value={phone1} onChangeValue={setPhone1} tag={phoneTag1} onChangeTag={setPhoneTag1} />
        <PhoneRow label="Phone 2" value={phone2} onChangeValue={setPhone2} tag={phoneTag2} onChangeTag={setPhoneTag2} />
        <PhoneRow label="Phone 3" value={phone3} onChangeValue={setPhone3} tag={phoneTag3} onChangeTag={setPhoneTag3} />
        {phoneError ? (
          <Text variant="bodySmall" style={styles.phoneError}>
            {phoneError}
          </Text>
        ) : null}

        <Text variant="labelLarge" style={styles.sectionLabel}>Location</Text>
        <View style={styles.row}>
          <TextInput mode="outlined" label="Latitude" value={lat} onChangeText={setLat} keyboardType="numeric" style={[styles.field, styles.half]} />
          <TextInput mode="outlined" label="Longitude" value={lng} onChangeText={setLng} keyboardType="numeric" style={[styles.field, styles.half]} />
        </View>
        <Button mode="text" icon="crosshairs-gps" onPress={useCurrentLocation} style={styles.locBtn}>
          Use current location
        </Button>

        <Text variant="labelLarge" style={styles.sectionLabel}>Tags</Text>
        <TagEditor tags={tags} onChange={setTags} />

        <Button mode="contained" onPress={save} loading={saving} disabled={saving} style={styles.save} contentStyle={{ height: 48 }}>
          Save contact
        </Button>
      </KeyboardAwareScrollView>
    </View>
  );
}

function PhoneRow({
  label,
  value,
  onChangeValue,
  tag,
  onChangeTag,
}: {
  label: string;
  value: string;
  onChangeValue: (v: string) => void;
  tag: string;
  onChangeTag: (v: string) => void;
}) {
  return (
    <View style={styles.phoneRow}>
      <TextInput
        mode="outlined"
        label={label}
        value={value}
        onChangeText={onChangeValue}
        keyboardType="phone-pad"
        style={[styles.field, styles.phoneInput]}
      />
      {value ? (
        <SegmentedButtons
          value={tag}
          onValueChange={onChangeTag}
          density="small"
          style={styles.segmented}
          buttons={[
            { value: 'personal', label: 'Personal' },
            { value: 'professional', label: 'Prof' },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  form: { padding: 16, paddingBottom: 48 },
  photoRow: { alignItems: 'center', marginBottom: 16 },
  photoWrap: { width: AVATAR_SIZE, height: AVATAR_SIZE },
  photo: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  photoBtn: { position: 'absolute', right: -10, bottom: -10, margin: 0, backgroundColor: '#fff' },
  field: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  phoneRow: { marginBottom: 4 },
  phoneInput: { marginBottom: 6 },
  phoneError: { color: '#DC3545', marginBottom: 12, marginTop: -4 },
  segmented: { marginBottom: 10 },
  sectionLabel: { marginTop: 8, marginBottom: 8, color: '#6B7280' },
  locBtn: { alignSelf: 'flex-start', marginBottom: 8 },
  save: { marginTop: 24, borderRadius: 12 },
});
