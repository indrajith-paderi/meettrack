import React from 'react';
import { View, StyleSheet, FlatList, Linking } from 'react-native';
import { Appbar, List, Text } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { OPEN_SOURCE_LICENSES } from '../data/licenses';

type Props = NativeStackScreenProps<RootStackParamList, 'Licenses'>;

export default function LicensesScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Open Source Licenses" />
      </Appbar.Header>
      <Text variant="bodySmall" style={styles.intro}>
        This app is built with the following open source packages, each under the MIT license.
      </Text>
      <FlatList
        data={OPEN_SOURCE_LICENSES}
        keyExtractor={(item) => item.name}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <List.Item
            title={item.name}
            description={`${item.license} · v${item.version}`}
            onPress={item.repository ? () => Linking.openURL(item.repository!) : undefined}
            right={item.repository ? () => <List.Icon icon="open-in-new" /> : undefined}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  intro: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, color: '#6B7280' },
  list: { paddingBottom: 48 },
});
