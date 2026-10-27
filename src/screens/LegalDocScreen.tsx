import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, Text } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import {
  PRIVACY_POLICY_SECTIONS,
  PRIVACY_POLICY_UPDATED,
  TERMS_SECTIONS,
  TERMS_UPDATED,
} from '../data/legalContent';

type Props = NativeStackScreenProps<RootStackParamList, 'LegalDoc'>;

export default function LegalDocScreen({ route, navigation }: Props) {
  const { kind } = route.params;
  const isPrivacy = kind === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms & Conditions';
  const updated = isPrivacy ? PRIVACY_POLICY_UPDATED : TERMS_UPDATED;
  const sections = isPrivacy ? PRIVACY_POLICY_SECTIONS : TERMS_SECTIONS;

  return (
    <View style={styles.container}>
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={title} />
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.body}>
        <Text variant="bodySmall" style={styles.updated}>
          Last updated {updated}
        </Text>
        {sections.map((s) => (
          <View key={s.heading} style={styles.section}>
            <Text variant="titleMedium" style={styles.heading}>
              {s.heading}
            </Text>
            <Text variant="bodyMedium" style={styles.paragraph}>
              {s.body}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  body: { padding: 16, paddingBottom: 48 },
  updated: { color: '#9AA3B5', marginBottom: 16 },
  section: { marginBottom: 20 },
  heading: { marginBottom: 6, fontWeight: '700' },
  paragraph: { color: '#374151', lineHeight: 21 },
});
