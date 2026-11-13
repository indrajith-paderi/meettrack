import React, { useState } from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Appbar, Button, TextInput } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppHeader from '../../components/AppHeader';
import { useApp } from '../../context/AppContext';
import { saveProfile } from '../../db/repositories/profile';
import { RootStackParamList } from '../../navigation/types';
import { makeStyles } from '../../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

export default function EditProfileScreen({ navigation }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { profile, refreshProfile } = useApp();
  const [name, setName] = useState(profile?.name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await saveProfile({ name: name.trim(), phone: phone.trim(), email: email.trim(), photoUri: profile?.photoUri ?? null });
      await refreshProfile();
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Edit profile" />
      </AppHeader>
      <KeyboardAwareScrollView
        contentContainerStyle={[styles.body, { paddingBottom: 40 + insets.bottom }]}
        enableOnAndroid
        extraScrollHeight={24}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <TextInput mode="outlined" label="Name" value={name} onChangeText={setName} style={styles.field} autoCapitalize="words" />
          <TextInput mode="outlined" label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.field} />
          <TextInput
            mode="outlined"
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        <Button mode="contained" onPress={save} loading={saving} disabled={saving || !name.trim()} style={styles.save} contentStyle={styles.saveContent}>
          Save
        </Button>
      </KeyboardAwareScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  body: { padding: 16, paddingTop: 20 },
  card: { backgroundColor: c.card, borderRadius: 18, borderWidth: 1, borderColor: c.cardBorder, padding: 16 },
  field: { marginBottom: 12 },
  save: { marginTop: 20, borderRadius: 14 },
  saveContent: { height: 48 },
}));
