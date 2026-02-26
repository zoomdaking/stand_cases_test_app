import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  SessionResponseData,
  SessionItem,
  SessionsState,
  FilterType,
  SortType,
} from '../types/session.ts';
import type { RootState } from './rootReducer';
import calculateSeverity from '../utils/calculateSeverity.ts';
import api from '../api/client';

const initialState: SessionsState = {
  items: [],
  loading: false,
  limit: 15,
  hasMore: false,
  page: 1,
};

export const fetchSessions = createAsyncThunk<
  {
    items: SessionItem[];
    hasMore: boolean;
    limit: number;
    page: number;
  },
  { page?: number; limit?: number }
>(
  'sessions/fetchSessions',
  async ({ page = 1, limit = 15 }, { rejectWithValue }) => {
    try {
      const response = await api.get<SessionResponseData>(
        `/session/list?page=${page}&limit=${limit}`,
      );

      console.log('response.data: ', response.data);

      const items: SessionItem[] = (response.data?.items ?? []).map(item => ({
        ...item,
        // По идее это лучше считать на беке
        severity: calculateSeverity(item),
      }));

      const hasMore = items.length === limit;

      return { items, hasMore, limit, page };
    } catch (e: any) {
      const message =
        e?.response?.data?.message || e?.message || 'Unknown error';
      return rejectWithValue(message);
    }
  },
);

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState,
  reducers: {
    reset(state) {
      state.items = [];
      state.error = undefined;
      state.page = 1;
      state.hasMore = false;
    },
    setSort(state, action: PayloadAction<SortType | undefined>) {
      state.sort = action.payload;
    },
    setFilter(
      state,
      action: PayloadAction<{
        filterBy?: FilterType;
        filterUrlValue?: string;
      }>,
    ) {
      state.filterBy = action.payload.filterBy;
      state.filterUrlValue = action.payload.filterUrlValue;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchSessions.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(fetchSessions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.limit = action.payload.limit;
        state.hasMore = action.payload.hasMore;
        state.page = action.payload.page;
      })
      .addCase(fetchSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message;
      });
  },
});

export const { reset, setSort, setFilter } = sessionsSlice.actions;

export const selectSessions = (state: RootState) => state.sessions.items;
export const selectSortValue = (state: RootState) => state.sessions.sort;
export const selectFilterValue = (state: RootState) => state.sessions.filterBy;
export const selectFilterUrlValue = (state: RootState) =>
  state.sessions.filterUrlValue;
export const selectSessionsLoading = (state: RootState) =>
  state.sessions.loading;
export const selectSessionsError = (state: RootState) => state.sessions.error;
export const selectSessionsPagination = (state: RootState) => ({
  limit: state.sessions.limit,
  hasMore: state.sessions.hasMore,
  page: state.sessions.page,
});

export default sessionsSlice.reducer;
