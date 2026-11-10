import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { useApp } from '../context/AppContext';
import WelcomeScreen from '../screens/WelcomeScreen';
import MainTabs from './MainTabs';
import ContactFormScreen from '../screens/ContactFormScreen';
import ContactDetailScreen from '../screens/ContactDetailScreen';
import LocationFormScreen from '../screens/LocationFormScreen';
import LocationDetailScreen from '../screens/LocationDetailScreen';
import ManageMastersScreen from '../screens/ManageMastersScreen';
import MeetingFormScreen from '../screens/MeetingFormScreen';
import MeetingDetailScreen from '../screens/MeetingDetailScreen';
import LegalDocScreen from '../screens/LegalDocScreen';
import LicensesScreen from '../screens/LicensesScreen';
import ImportContactsScreen from '../screens/ImportContactsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { profile, loading, error, retryInit } = useApp();

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F8FC', paddingHorizontal: 32 }}>
        <Text variant="headlineSmall" style={{ fontWeight: '700', color: '#1C1E26', marginBottom: 8, textAlign: 'center' }}>
          Couldn&apos;t load your data
        </Text>
        <Text variant="bodyMedium" style={{ color: '#6B7280', textAlign: 'center', marginBottom: 24 }}>
          {error.message}
        </Text>
        <Button mode="contained" onPress={retryInit} contentStyle={{ height: 44 }}>
          Try again
        </Button>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F8FC' }}>
        <ActivityIndicator size="large" color="#2F5DE3" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!profile ? (
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="ContactForm" component={ContactFormScreen} />
            <Stack.Screen name="ContactDetail" component={ContactDetailScreen} />
            <Stack.Screen name="ImportContacts" component={ImportContactsScreen} />
            <Stack.Screen name="LocationForm" component={LocationFormScreen} />
            <Stack.Screen name="LocationDetail" component={LocationDetailScreen} />
            <Stack.Screen name="ManageMasters" component={ManageMastersScreen} />
            <Stack.Screen name="MeetingForm" component={MeetingFormScreen} />
            <Stack.Screen name="MeetingDetail" component={MeetingDetailScreen} />
            <Stack.Screen name="LegalDoc" component={LegalDocScreen} />
            <Stack.Screen name="Licenses" component={LicensesScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
