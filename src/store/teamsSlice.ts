import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { TeamsState, Team } from '../types/team.ts';
import type { RootState } from './rootReducer';
import api from '../api/client';

const initialState: TeamsState = {
  items: [],
  loading: false,
  offset: 0,
  limit: 20,
  hasMore: false,
  page: 1,
};

export const fetchTeams = createAsyncThunk<
  {
    items: Team[];
    hasMore: boolean;
    offset: number;
    limit: number;
    page: number;
  },
  { page?: number; limit?: number }
>('teams/fetchTeams', async ({ page = 1, limit = 15 }, { rejectWithValue }) => {
  const offset = (page - 1) * limit;
  try {
    const url = `/teams?limit=${limit}&offset=${offset}`;
    const response = await api.get(url);
    const items: Team[] = (response.data?.teams ?? []).map((t: any) => ({
      id: t.id,
      name: t.name,
      shortName: t.shortName,
      tla: t.tla,
      crest: t.crest || t.crestUrl,
    }));

    const hasMore = items.length === limit;
    return { items, hasMore, offset, limit, page };
  } catch (e: any) {
    const message = e?.response?.data?.message || e?.message || 'Unknown error';
    return rejectWithValue(message);
  }
});

const teamsSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {
    reset(state) {
      state.items = [];
      state.error = undefined;
      state.offset = 0;
      state.page = 1;
      state.hasMore = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTeams.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(fetchTeams.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.offset = action.payload.offset;
        state.limit = action.payload.limit;
        state.hasMore = action.payload.hasMore;
        state.page = action.payload.page;
      })
      .addCase(fetchTeams.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message;
      });
  },
});

export const { reset } = teamsSlice.actions;

export const selectTeams = (state: RootState) => state.teams.items;
export const selectTeamsLoading = (state: RootState) => state.teams.loading;
export const selectTeamsError = (state: RootState) => state.teams.error;
export const selectTeamsPagination = (state: RootState) => ({
  offset: state.teams.offset,
  limit: state.teams.limit,
  hasMore: state.teams.hasMore,
  page: state.teams.page,
});

export default teamsSlice.reducer;
