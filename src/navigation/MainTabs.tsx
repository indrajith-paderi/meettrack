import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MainTabParamList } from './types';
import MeetingsListScreen from '../screens/MeetingsListScreen';
import ContactsListScreen from '../screens/ContactsListScreen';
import EventsListScreen from '../screens/EventsListScreen';
import SummaryScreen from '../screens/SummaryScreen';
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
        name="EventsTab"
        component={EventsListScreen}
        options={{ title: 'Events', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="calendar-blank-outline" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="ContactsTab"
        component={ContactsListScreen}
        options={{ title: 'Contacts', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-group-outline" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="SummaryTab"
        component={SummaryScreen}
        options={{ title: 'Summary', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="chart-box-outline" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-circle-outline" color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}
