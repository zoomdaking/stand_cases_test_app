import { persistStore, persistReducer } from 'redux-persist';
import type { PersistConfig } from 'redux-persist';
import { configureStore } from '@reduxjs/toolkit';
import type { RootState } from './rootReducer';
import { rootReducer } from './rootReducer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Reducer } from 'redux';

const persistConfig: PersistConfig<RootState> = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['counter'],
};

const persistedReducer =
  persistReducer<RootState>(persistConfig, rootReducer as unknown as Reducer<RootState>);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: true,
    }),
  devTools: __DEV__,
});

export const persistor = persistStore(store);

export type AppDispatch = typeof store.dispatch;
