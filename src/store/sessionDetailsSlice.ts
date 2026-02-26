import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../api/client';

export type SessionDetailsState = {
  id?: string;
  loading: boolean;
  error?: string;
};

const initialState: SessionDetailsState = {
  id: undefined,
  loading: false,
  error: undefined,
};

export const fetchSessionDetails = createAsyncThunk<
  { id: string },
  { id: string }
>('sessionsDetails/fetchSession', async ({ id }, { rejectWithValue }) => {
  try {
    const res = await api.get(`/session/${id}`);

    console.log('res: ', res.data);

    return { id };
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || 'Error');
  }
});

const sessionDetailsSlice = createSlice({
  name: 'sessionsDetails',
  initialState,
  reducers: {
    reset(state) {
      state.id = undefined;
      state.loading = false;
      state.error = undefined;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchSessionDetails.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(fetchSessionDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.id = action.payload.id;
      })
      .addCase(fetchSessionDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message;
      });
  },
});

export const { reset } = sessionDetailsSlice.actions;
export default sessionDetailsSlice.reducer;
