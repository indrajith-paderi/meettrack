import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MainTabParamList } from './types';
import MeetingsListScreen from '../screens/MeetingsListScreen';
import ContactsListScreen from '../screens/ContactsListScreen';
import LocationsListScreen from '../screens/LocationsListScreen';
import TodayScreen from '../screens/TodayScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2F5DE3',
        tabBarInactiveTintColor: '#9AA3B5',
      }}
    >
      <Tab.Screen
        name="MeetingsTab"
        component={MeetingsListScreen}
        options={{ title: 'Meetings', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-multiple-outline" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="LocationsTab"
        component={LocationsListScreen}
        options={{ title: 'Locations', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="map-marker-outline" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="ContactsTab"
        component={ContactsListScreen}
        options={{ title: 'Contacts', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-group-outline" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="TodayTab"
        component={TodayScreen}
        options={{ title: 'Today', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="calendar-today" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-circle-outline" color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}
