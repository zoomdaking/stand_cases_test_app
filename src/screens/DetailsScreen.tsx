import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { TimelineEvent, TimelineLanes } from './components/Timeline.tsx';
import { RootStackScreenProps } from '../navigation/types';
import { PendingRequestsView } from './components/PendingRequestsView.tsx';
import { SessionDetailsType } from '../types/session.ts';
import { EventDetailPanel } from './components/EventDetailPanel.tsx';
import { selectSessions } from '../store/sessionsSlice';
import { EventFilters } from './components/EventFilters.tsx';
import SimilarSessionsModal from './components/SimilarSessionsModal';
import api from '../api/client.ts';

const DetailsScreen: FC<RootStackScreenProps<'DetailsScreen'>> = ({
  route: {
    params: { session, id },
  },
}) => {
  const dispatch = useAppDispatch();

  const [sessionData, setSessionData] = useState<SessionDetailsType | null>(
    null,
  );
  const [isLoading, setLoading] = useState<boolean>(false);
  const [similarModalVisible, setSimilarModalVisible] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(
    null,
  );
  const [filters, setFilters] = useState({
    search: '',
    severityMin: 0,
    severityMax: 200,
    showOnlyCorrupted: false,
    showOnlyPending: false,
  });

  const [categories, setCategories] = useState({
    network: true,
    errors: true,
    performance: true,
    unknown: true,
  });

  const sessionsList = useAppSelector(selectSessions);
  const [allSessionsDetails, setAllSessionsDetails] = useState<
    SessionDetailsType[]
  >([]);

  const loadAllSessionsDetails = useCallback(async () => {
    const otherSessions = sessionsList.filter(s => s.id !== id);
    const details: SessionDetailsType[] = [];

    for (const session of otherSessions.slice(0, 10)) {
      try {
        const res = await api.get(`/session/${session.id}`);
        details.push(res.data);
      } catch (error) {
        console.error(`Failed to load session ${session.id} details:`, error);
      }
    }

    setAllSessionsDetails(details);
  }, [id, sessionsList]);

  const loadSessionDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/session/${id}`);
      setSessionData(res.data);
    } catch (error) {
      console.error('Failed to load session details:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadSessionDetails();
    }
  }, [dispatch, id, loadSessionDetails]);

  useEffect(() => {
    if (sessionsList.length > 0 && sessionData) {
      loadAllSessionsDetails();
    }
  }, [sessionsList, sessionData, loadAllSessionsDetails]);

  const filteredEvents = useMemo(() => {
    if (!sessionData) {
      return [];
    }

    return sessionData.events.filter(event => {
      if (!categories.network && event.type.startsWith('net.')) return false;
      if (
        !categories.errors &&
        (event.lane === 'errors' || event.type.includes('error'))
      )
        return false;
      if (!categories.performance && event.type.startsWith('perf.'))
        return false;
      if (!categories.unknown && event.lane === 'unknown') return false;

      if (
        session.severity < filters.severityMin ||
        session.severity > filters.severityMax
      )
        return false;

      if (filters.showOnlyCorrupted && !session.flags.corrupted) return false;

      if (filters.showOnlyPending) {
        if (event.type !== 'net.request') return false;
        const hasResponse = sessionData.events.some(
          e =>
            (e.type === 'net.response' || e.type === 'net.error') &&
            e.data?.requestId === event.data?.requestId,
        );
        if (hasResponse) return false;
      }

      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        return (
          event.type.toLowerCase().includes(searchLower) ||
          JSON.stringify(event.data).toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }, [
    categories,
    filters,
    session.severity,
    session.flags.corrupted,
    sessionData,
  ]);

  const handleCategoryToggle = (category: string) => {
    setCategories(prev => ({
      ...prev,
      [category]: !prev[category as keyof typeof prev],
    }));
  };

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
  };

  const handleEventSelect = (event: TimelineEvent) => {
    setSelectedEvent(event);
  };

  const handleNavigate = (direction: 'prev' | 'next') => {
    if (!selectedEvent || filteredEvents.length === 0) return;

    const currentIndex = filteredEvents.findIndex(
      e => e.eventId === selectedEvent.eventId,
    );
    if (currentIndex === -1) return;

    const targetIndex =
      direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (targetIndex >= 0 && targetIndex < filteredEvents.length) {
      setSelectedEvent(filteredEvents[targetIndex]);
    }
  };

  const handleSelectEventFromDiff = (eventId: string, sessionId: string) => {
    setSimilarModalVisible(false);
    console.log(
      'Selected event from diff:',
      eventId,
      'from session:',
      sessionId,
    );
  };

  const selectedIndex = selectedEvent
    ? filteredEvents.findIndex(e => e.eventId === selectedEvent.eventId)
    : -1;

  return (
    <View style={styles.container}>
      {isLoading && <ActivityIndicator size="large" />}

      {!isLoading && sessionData && (
        <>
          <View style={styles.header}>
            <EventFilters
              events={sessionData.events}
              filteredEvents={filteredEvents}
              onFilterChange={handleFilterChange}
              onNavigate={handleEventSelect}
              selectedEventId={selectedEvent?.eventId}
              categories={categories}
              onCategoryToggle={handleCategoryToggle}
            />

            <TouchableOpacity
              style={styles.similarButton}
              onPress={() => setSimilarModalVisible(true)}
            >
              <Text style={styles.similarButtonText}>🔍 Похожие сессии</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.timelineContainer}>
              <TimelineLanes
                session={session}
                events={filteredEvents}
                currentPage={session.entryUrl}
                filters={filters}
                sortOrder="asc"
                onEventSelect={handleEventSelect}
                selectedEventId={selectedEvent?.eventId}
              />
            </View>

            <PendingRequestsView
              events={sessionData.events}
              onEventSelect={handleEventSelect}
            />
          </View>

          {selectedEvent && (
            <EventDetailPanel
              event={selectedEvent}
              onClose={() => setSelectedEvent(null)}
              onNavigate={handleNavigate}
              hasPrev={selectedIndex > 0}
              hasNext={
                selectedIndex < filteredEvents.length - 1 &&
                selectedIndex !== -1
              }
            />
          )}

          <SimilarSessionsModal
            visible={similarModalVisible}
            onClose={() => setSimilarModalVisible(false)}
            targetSessionId={id}
            targetSessionDetails={sessionData}
            allSessionsDetails={[sessionData, ...allSessionsDetails]}
            onSelectEvent={handleSelectEventFromDiff}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 8,
  },
  content: {
    flex: 1,
    flexDirection: 'column',
  },
  timelineContainer: {
    flex: 1,
  },
  similarButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  similarButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default DetailsScreen;
