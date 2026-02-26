import React, { FC } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { enableScreens } from 'react-native-screens';
import DetailsScreen from '../screens/DetailsScreen';
import HomeScreen from '../screens/HomeScreen';

enableScreens();

const RootStack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: FC = () => {
  return (
    <RootStack.Navigator>
      <RootStack.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={{ title: 'Список' }}
      />
      <RootStack.Screen
        name="DetailsScreen"
        component={DetailsScreen}
        options={{ title: 'Детальная' }}
      />
    </RootStack.Navigator>
  );
};

export default RootNavigator;

