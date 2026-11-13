import React from 'react';
import AppHeader from '../components/AppHeader';
import { View, ScrollView } from 'react-native';
import { Appbar, Text, Card } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import {
  PRIVACY_POLICY_SECTIONS,
  PRIVACY_POLICY_UPDATED,
  TERMS_SECTIONS,
  TERMS_UPDATED,
} from '../data/legalContent';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'LegalDoc'>;

export default function LegalDocScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  const { kind } = route.params;
  const isPrivacy = kind === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms & Conditions';
  const updated = isPrivacy ? PRIVACY_POLICY_UPDATED : TERMS_UPDATED;
  const sections = isPrivacy ? PRIVACY_POLICY_SECTIONS : TERMS_SECTIONS;

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={title} />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 32 + insets.bottom }]}>
        <Text variant="bodySmall" style={styles.updated}>
          Last updated {updated}
        </Text>
        {sections.map((s) => (
          <Card key={s.heading} style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.heading}>
                {s.heading}
              </Text>
              <Text variant="bodyMedium" style={styles.paragraph}>
                {s.body}
              </Text>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  body: { padding: 16 },
  updated: { color: c.textFaint, marginBottom: 14 },
  card: { borderRadius: 16, marginBottom: 12, backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder },
  heading: { marginBottom: 8, fontWeight: '700' },
  paragraph: { color: c.textStrong, lineHeight: 21 },
}));
