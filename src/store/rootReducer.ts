import { combineReducers } from 'redux';
import { counterReducer } from './counterReducer.ts';
import teamDetailsReducer from './sessionDetailsSlice.ts';
import sessionsReducer from './sessionsSlice';

export const rootReducer = combineReducers({
  counter: counterReducer,
  sessions: sessionsReducer,
  teamDetails: teamDetailsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
