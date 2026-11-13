import React from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SettingsGroup, SettingsNote, SettingsPage, SettingsRow } from '../../components/Settings';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ManageLists'>;

export default function ManageListsScreen({ navigation }: Props) {
  return (
    <SettingsPage title="Manage lists">
      <SettingsGroup>
        <SettingsRow
          icon="shape-outline"
          tone="warning"
          title="Location types"
          onPress={() => navigation.navigate('ManageMasters', { kind: 'locationType' })}
        />
        <SettingsRow
          icon="sitemap-outline"
          tone="warning"
          title="Departments"
          onPress={() => navigation.navigate('ManageMasters', { kind: 'department' })}
        />
        <SettingsRow
          icon="briefcase-outline"
          tone="warning"
          title="Positions"
          onPress={() => navigation.navigate('ManageMasters', { kind: 'position' })}
        />
      </SettingsGroup>
      <SettingsNote>These are the choices offered when you add a location or contact.</SettingsNote>
    </SettingsPage>
  );
}
