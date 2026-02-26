import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from './rootReducer';
import api from '../api/client';

export type Player = { id: number; name: string; position?: string };
export type MatchItem = {
  id: number;
  utcDate: string;
  competitionName?: string;
  opponentName?: string;
};

export type TeamDetailsState = {
  teamId?: number;
  teamName?: string;
  crest?: string;
  players: Player[];
  futureMatches: MatchItem[];
  loading: boolean;
  error?: string;
};

const initialState: TeamDetailsState = {
  players: [],
  futureMatches: [],
  loading: false,
};

export const fetchTeamDetails = createAsyncThunk<
  { teamId: number; teamName?: string; crest?: string; players: Player[] },
  { teamId: number }
>('teamDetails/fetchTeam', async ({ teamId }, { rejectWithValue }) => {
  try {
    const res = await api.get(`/teams/${teamId}`);
    const players: Player[] = (res.data?.squad ?? []).map((p: any) => ({
      id: p.id,
      name: p.name,
      position: p.position,
    }));
    return {
      teamId,
      teamName: res.data?.name,
      crest: res.data?.crest,
      players,
    };
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || 'Error');
  }
});

export const fetchTeamFutureMatches = createAsyncThunk<
  { matches: MatchItem[] },
  { teamId: number }
>('teamDetails/fetchFutureMatches', async ({ teamId }, { rejectWithValue }) => {
  try {
    const res = await api.get(`/teams/${teamId}/matches`, {
      params: { status: 'SCHEDULED' },
    });
    const matches: MatchItem[] = (res.data?.matches ?? []).map((m: any) => {
      const isHome = m?.homeTeam?.id === teamId;
      const opponent = isHome ? m?.awayTeam : m?.homeTeam;
      return {
        id: m.id,
        utcDate: m.utcDate,
        competitionName: m?.competition?.name,
        opponentName: opponent?.name,
      };
    });
    return { matches };
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || 'Error');
  }
});

const teamDetailsSlice = createSlice({
  name: 'teamDetails',
  initialState,
  reducers: {
    reset(state) {
      state.teamId = undefined;
      state.teamName = undefined;
      state.crest = undefined;
      state.players = [];
      state.futureMatches = [];
      state.error = undefined;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTeamDetails.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(fetchTeamDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.teamId = action.payload.teamId;
        state.teamName = action.payload.teamName;
        state.crest = action.payload.crest;
        state.players = action.payload.players;
      })
      .addCase(fetchTeamDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message;
      })
      .addCase(fetchTeamFutureMatches.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(fetchTeamFutureMatches.fulfilled, (state, action) => {
        state.loading = false;
        state.futureMatches = action.payload.matches;
      })
      .addCase(fetchTeamFutureMatches.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message;
      });
  },
});

export const { reset } = teamDetailsSlice.actions;
export default teamDetailsSlice.reducer;

export const selectTeamDetails = (state: RootState) => state.teamDetails;


