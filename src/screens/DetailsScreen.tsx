import React, { FC, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { TimelineEvent, TimelineLanes } from './components/Timeline.tsx';
import { RootStackScreenProps } from '../navigation/types';
import { PendingRequestsView } from './components/PendingRequestsView.tsx';
import { SessionDetailsType } from '../types/session.ts';
import { EventDetailPanel } from './components/EventDetailPanel.tsx';
import { useAppDispatch } from '../store/hooks';
import { EventFilters } from './components/EventFilters.tsx';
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

  useEffect(() => {
    if (id) {
      (async () => {
        setLoading(true);

        const res = await api.get(`/session/${id}`);

        setSessionData(res.data);
        setLoading(false);
      })();
    }
  }, [dispatch, id]);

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
    categories.errors,
    categories.network,
    categories.performance,
    categories.unknown,
    filters.search,
    filters.severityMax,
    filters.severityMin,
    filters.showOnlyCorrupted,
    filters.showOnlyPending,
    session.flags.corrupted,
    session.severity,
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

  const selectedIndex = selectedEvent
    ? filteredEvents.findIndex(e => e.eventId === selectedEvent.eventId)
    : -1;

  console.log('sessionData: ', sessionData);

  return (
    <View style={styles.container}>
      {isLoading && <ActivityIndicator size="large" />}

      {!isLoading && sessionData && (
        <>
          <EventFilters
            events={sessionData.events}
            filteredEvents={filteredEvents}
            onFilterChange={handleFilterChange}
            onNavigate={handleEventSelect}
            selectedEventId={selectedEvent?.eventId}
            categories={categories}
            onCategoryToggle={handleCategoryToggle}
          />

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
  content: {
    flex: 1,
    flexDirection: 'column',
  },
  timelineContainer: {
    flex: 1,
  },
});

export default DetailsScreen;
