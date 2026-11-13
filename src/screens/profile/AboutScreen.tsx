import React from 'react';
import { Image, View } from 'react-native';
import { Text } from 'react-native-paper';
import Constants from 'expo-constants';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SettingsGroup, SettingsPage, SettingsRow } from '../../components/Settings';
import { APP_NAME, DEVELOPER_NAME } from '../../constants/app';
import { RootStackParamList } from '../../navigation/types';
import { makeStyles } from '../../theme/ThemeProvider';

const LOGO = require('../../../assets/splash-logo.png');
const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

type Props = NativeStackScreenProps<RootStackParamList, 'About'>;

export default function AboutScreen({ navigation }: Props) {
  const styles = useStyles();
  return (
    <SettingsPage title={`About ${APP_NAME}`}>
      <View style={styles.hero}>
        <Image source={LOGO} style={styles.logo} />
        <Text variant="titleLarge" style={styles.name}>
          {APP_NAME}
        </Text>
        <Text variant="bodySmall" style={styles.version}>
          Version {APP_VERSION}
        </Text>
        <Text variant="bodySmall" style={styles.by}>
          By {DEVELOPER_NAME}
        </Text>
      </View>

      <SettingsGroup title="Legal">
        <SettingsRow
          icon="shield-check-outline"
          tone="neutral"
          title="Privacy Policy"
          onPress={() => navigation.navigate('LegalDoc', { kind: 'privacy' })}
        />
        <SettingsRow
          icon="file-document-outline"
          tone="neutral"
          title="Terms & Conditions"
          onPress={() => navigation.navigate('LegalDoc', { kind: 'terms' })}
        />
        <SettingsRow icon="certificate-outline" tone="neutral" title="Open Source Licenses" onPress={() => navigation.navigate('Licenses')} />
      </SettingsGroup>
    </SettingsPage>
  );
}

const useStyles = makeStyles((c) => ({
  hero: { alignItems: 'center', paddingTop: 8, marginBottom: 28 },
  logo: { width: 88, height: 88 },
  name: { fontWeight: '700', color: c.onSurface, marginTop: 8 },
  version: { color: c.textMuted, marginTop: 2 },
  by: { color: c.textFaint, marginTop: 10, letterSpacing: 0.4 },
}));
