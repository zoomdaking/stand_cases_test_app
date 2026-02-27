import { combineReducers } from 'redux';
import { counterReducer } from './counterReducer.ts';
import clusteringReducer from './clusteringSlice.ts';
import sessionsReducer from './sessionsSlice.ts';

export const rootReducer = combineReducers({
  counter: counterReducer,
  sessions: sessionsReducer,
  clustering: clusteringReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
