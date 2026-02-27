import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  SessionCluster,
  SessionDetailsType,
  SessionSequence,
} from '../types/session';
import { LCSDiff } from '../utils/lcsDiff';
import type { RootState } from './rootReducer';

interface ClusteringState {
  sequences: Record<string, SessionSequence>;
  clusters: Record<string, SessionCluster[]>;
  loading: boolean;
  error?: string;
  selectedSessionId?: string;
}

const initialState: ClusteringState = {
  sequences: {},
  clusters: {},
  loading: false,
};

const extractEventSequence = (details: SessionDetailsType): string[] => {
  return details.events.map(event => {
    // Создаем более информативное представление события
    switch (event.type) {
      case 'net.request':
        return `req:${event.data?.method || 'GET'}:${event.data?.url || ''}`;
      case 'net.response':
        return `resp:${event.data?.status || 200}`;
      case 'net.error':
        return `err:${event.data?.message || 'network'}`;
      case 'error':
        return `js:${event.data?.message?.substring(0, 30) || 'error'}`;
      case 'click':
        return `click:${event.data?.selector || 'unknown'}`;
      case 'input':
        return `input:${event.data?.field || 'unknown'}`;
      case 'navigation':
        return `nav:${event.data?.to || 'unknown'}`;
      case 'perf.metric':
        return `perf:${event.data?.metric || 'unknown'}`;
      default:
        return event.type;
    }
  });
};

export const findSimilarSessions = createAsyncThunk<
  {
    targetSessionId: string;
    clusters: SessionCluster[];
  },
  {
    targetSessionId: string;
    targetSessionDetails: SessionDetailsType;
    allSessionsDetails: SessionDetailsType[];
    threshold?: number;
  },
  { state: RootState }
>(
  'clustering/findSimilarSessions',
  async (
    {
      targetSessionId,
      targetSessionDetails,
      allSessionsDetails,
      threshold = 0.3,
    },
    { rejectWithValue },
  ) => {
    try {
      const targetSequence = extractEventSequence(targetSessionDetails);

      const similarities: SessionCluster[] = [];

      for (const session of allSessionsDetails) {
        if (session.id === targetSessionId) continue;

        const sessionSequence = extractEventSequence(session);

        const similarity = LCSDiff.calculateSimilarity(
          targetSequence,
          sessionSequence,
        );

        if (similarity >= threshold) {
          const diff = LCSDiff.generateDiff(targetSequence, sessionSequence);
          similarities.push({
            sessionId: session.id,
            similarity,
            diff: diff.slice(0, 50),
          });
        }
      }

      return {
        targetSessionId,
        clusters: similarities.sort((a, b) => b.similarity - a.similarity),
      };
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

const clusteringSlice = createSlice({
  name: 'clustering',
  initialState,
  reducers: {
    addSessionSequence(state, action: PayloadAction<SessionSequence>) {
      const { sessionId } = action.payload;
      state.sequences[sessionId] = action.payload;
    },
    clearClusters(state) {
      state.clusters = {};
    },
    setSelectedSession(state, action: PayloadAction<string>) {
      state.selectedSessionId = action.payload;
    },
    clearSelectedSession(state) {
      state.selectedSessionId = undefined;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(findSimilarSessions.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(findSimilarSessions.fulfilled, (state, action) => {
        state.loading = false;
        const { targetSessionId, clusters } = action.payload;
        state.clusters[targetSessionId] = clusters;
      })
      .addCase(findSimilarSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  addSessionSequence,
  clearClusters,
  setSelectedSession,
  clearSelectedSession,
} = clusteringSlice.actions;

export const selectSessionClusters = (state: RootState, sessionId: string) =>
  state.clustering.clusters[sessionId];
export const selectClusteringLoading = (state: RootState) =>
  state.clustering.loading;
export const selectClusteringError = (state: RootState) =>
  state.clustering.error;
export const selectSelectedSession = (state: RootState) =>
  state.clustering.selectedSessionId;

export default clusteringSlice.reducer;
