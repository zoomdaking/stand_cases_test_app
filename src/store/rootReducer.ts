import { combineReducers } from 'redux';
import { counterReducer } from './counterReducer.ts';
import sessionsReducer from './sessionsSlice';

export const rootReducer = combineReducers({
  counter: counterReducer,
  sessions: sessionsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
