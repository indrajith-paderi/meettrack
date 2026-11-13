import React, { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { BottomTabNavigationOptions, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MainTabParamList } from './types';
import MeetingsListScreen from '../screens/MeetingsListScreen';
import ContactsListScreen from '../screens/ContactsListScreen';
import LocationsListScreen from '../screens/LocationsListScreen';
import CalendarScreen from '../screens/CalendarScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useColors } from '../theme/ThemeProvider';

const Tab = createBottomTabNavigator<MainTabParamList>();

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

/** Tab icon that eases up slightly when its tab becomes active. Native-driver only. */
function TabIcon({ name, color, size, focused }: { name: IconName; color: string; size: number; focused: boolean }) {
  const [scale] = useState(() => new Animated.Value(focused ? 1 : 0));
  useEffect(() => {
    Animated.timing(scale, {
      toValue: focused ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [focused, scale]);
  const transform = [{ scale: scale.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }];
  return (
    <Animated.View style={{ transform }}>
      <MaterialCommunityIcons name={name} color={color} size={size} />
    </Animated.View>
  );
}

function icon(name: IconName): BottomTabNavigationOptions['tabBarIcon'] {
  return function TabBarIcon({ color, size, focused }) {
    return <TabIcon name={name} color={color} size={size} focused={focused} />;
  };
}

// A short cross-fade with a few dp of drift towards the new tab's side. Runs on the native
// driver, so switching tabs never waits on JS.
const sceneStyleInterpolator: BottomTabNavigationOptions['sceneStyleInterpolator'] = ({ current }) => ({
  sceneStyle: {
    opacity: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
    transform: [
      { translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-14, 0, 14] }) },
    ],
  },
});

export default function MainTabs() {
  const c = useColors();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textFaint,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.divider },
        animation: 'shift',
        sceneStyleInterpolator,
        transitionSpec: {
          animation: 'timing',
          config: { duration: 200, easing: Easing.out(Easing.cubic) },
        },
      }}
    >
      <Tab.Screen name="MeetingsTab" component={MeetingsListScreen} options={{ title: 'Meetings', tabBarIcon: icon('account-multiple-outline') }} />
      <Tab.Screen name="LocationsTab" component={LocationsListScreen} options={{ title: 'Locations', tabBarIcon: icon('map-marker-outline') }} />
      <Tab.Screen name="ContactsTab" component={ContactsListScreen} options={{ title: 'Contacts', tabBarIcon: icon('account-group-outline') }} />
      <Tab.Screen name="CalendarTab" component={CalendarScreen} options={{ title: 'Calendar', tabBarIcon: icon('calendar-month-outline') }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile', tabBarIcon: icon('account-circle-outline') }} />
    </Tab.Navigator>
  );
}
