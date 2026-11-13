import React from 'react';
import AppHeader from '../components/AppHeader';
import { View, FlatList, Linking } from 'react-native';
import { Appbar, List, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { OPEN_SOURCE_LICENSES } from '../data/licenses';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'Licenses'>;

export default function LicensesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Open Source Licenses" />
      </AppHeader>
      <Text variant="bodySmall" style={styles.intro}>
        This app is built with the following open source packages, each under the MIT license.
      </Text>
      <FlatList
        data={OPEN_SOURCE_LICENSES}
        keyExtractor={(item) => item.name}
        contentContainerStyle={[styles.list, { paddingBottom: 32 + insets.bottom }]}
        renderItem={({ item }) => (
          <List.Item
            title={item.name}
            description={`${item.license} · v${item.version}`}
            titleNumberOfLines={1}
            descriptionNumberOfLines={1}
            onPress={item.repository ? () => Linking.openURL(item.repository!) : undefined}
            right={item.repository ? (props) => <List.Icon {...props} icon="open-in-new" /> : undefined}
            style={styles.row}
          />
        )}
      />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  intro: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, color: c.textMuted },
  list: { paddingHorizontal: 12 },
  row: { backgroundColor: c.card, marginVertical: 4, borderRadius: 14, borderWidth: 1, borderColor: c.cardBorder, paddingRight: 4 },
}));
