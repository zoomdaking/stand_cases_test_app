import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { persistor, store } from './src/store';
import { SheetProvider } from 'react-native-actions-sheet';
import { PersistGate } from 'redux-persist/integration/react';
import { Provider } from 'react-redux';
import RootNavigator from './src/navigation/RootNavigator';

const App = () => {
  return (
    <Provider store={store}>
      <SafeAreaProvider style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1 }}>
          <PersistGate loading={null} persistor={persistor}>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <SheetProvider>
                <NavigationContainer>
                  <RootNavigator />
                </NavigationContainer>
              </SheetProvider>
            </GestureHandlerRootView>
          </PersistGate>
        </SafeAreaView>
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;
