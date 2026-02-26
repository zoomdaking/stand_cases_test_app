import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { TimelineEvent, EventCategory } from '../types/timeline';
import { styles } from '../DetailsScreen.tsx';

interface TimelineProps {
  events: any[]; // сырые события из API
}

export const Timeline: React.FC<TimelineProps> = ({ events }) => {
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(
    null,
  );
  const [visibleLanes, setVisibleLanes] = useState<Set<EventCategory>>(
    new Set(['navigation', 'ui', 'network', 'errors', 'performance']),
  );
  const [selectedEventIndex, setSelectedEventIndex] = useState(0);

  // Обрабатываем и группируем события
  const processedEvents = useMemo(() => {
    // Сортируем по времени (стабильная сортировка)
    const sorted = [...events].map(categorizeEvent).sort((a, b) => {
      if (a.ts !== b.ts) return a.ts - b.ts;
      // Стабильный порядок при равных ts
      return a.eventId.localeCompare(b.eventId);
    });

    // Группируем по дорожкам
    const lanes = new Map<EventCategory, TimelineEvent[]>();

    sorted.forEach(event => {
      if (!lanes.has(event.category)) {
        lanes.set(event.category, []);
      }
      lanes.get(event.category)!.push(event);
    });

    return {
      events: sorted,
      lanes: Array.from(lanes.entries()).map(([category, events]) => ({
        ...LANE_CONFIG[category],
        id: category,
        events,
        visible: visibleLanes.has(category),
      })),
      pendingRequests: findPendingRequests(sorted),
    };
  }, [events, visibleLanes]);

  // Навигация между событиями
  const navigateToEvent = (direction: 'prev' | 'next', filter?: string) => {
    // Ищем следующее событие по фильтру
    const currentIndex = selectedEventIndex;
    const filtered = processedEvents.events.filter(
      e => !filter || e.type.includes(filter),
    );

    if (direction === 'next' && currentIndex < filtered.length - 1) {
      setSelectedEvent(filtered[currentIndex + 1]);
      setSelectedEventIndex(currentIndex + 1);
    } else if (direction === 'prev' && currentIndex > 0) {
      setSelectedEvent(filtered[currentIndex - 1]);
      setSelectedEventIndex(currentIndex - 1);
    }
  };

  const toggleLane = (category: EventCategory) => {
    const newLanes = new Set(visibleLanes);
    if (newLanes.has(category)) {
      newLanes.delete(category);
    } else {
      newLanes.add(category);
    }
    setVisibleLanes(newLanes);
  };

  return (
    <View style={styles.container}>
      {/* Панель управления */}
      <View style={styles.controls}>
        <View style={styles.laneToggles}>
          {processedEvents.lanes.map(lane => (
            <TouchableOpacity
              key={lane.id}
              style={[
                styles.laneToggle,
                { backgroundColor: lane.visible ? lane.color : '#e5e5e5' },
              ]}
              onPress={() => toggleLane(lane.id)}
            >
              <Text>
                {lane.icon} {lane.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Навигация по событиям */}
        <View style={styles.navigation}>
          <TouchableOpacity
            onPress={() => navigateToEvent('prev', 'error')}
            style={styles.navButton}
          >
            <Text>← Prev Error</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigateToEvent('next', 'error')}
            style={styles.navButton}
          >
            <Text>Next Error →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Индикатор pending requests */}
      {processedEvents.pendingRequests.length > 0 && (
        <View style={styles.pendingWarning}>
          <Text style={styles.pendingText}>
            ⚠️ {processedEvents.pendingRequests.length} pending requests
          </Text>
        </View>
      )}

      {/* Таймлайн */}
      <FlatList
        data={processedEvents.lanes.filter(l => l.visible)}
        keyExtractor={item => item.id}
        renderItem={({ item: lane }) => (
          <View style={styles.lane}>
            <View
              style={[
                styles.laneHeader,
                { backgroundColor: lane.color + '20' },
              ]}
            >
              <Text style={styles.laneTitle}>
                {lane.icon} {lane.title} ({lane.events.length})
              </Text>
            </View>

            {lane.events.map(event => (
              <TouchableOpacity
                key={event.eventId}
                style={[
                  styles.eventItem,
                  selectedEvent?.eventId === event.eventId &&
                    styles.selectedEvent,
                  event.status === 'pending' && styles.pendingEvent,
                  event.status === 'error' && styles.errorEvent,
                ]}
                onPress={() => {
                  setSelectedEvent(event);
                  setSelectedEventIndex(processedEvents.events.indexOf(event));
                }}
              >
                <Text style={styles.eventTime}>
                  {new Date(event.ts).toLocaleTimeString()}
                </Text>
                <View style={styles.eventContent}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  {event.description && (
                    <Text style={styles.eventDesc}>{event.description}</Text>
                  )}
                  {event.duration && (
                    <Text style={styles.eventMeta}>⏱️ {event.duration}ms</Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text>No events to display</Text>
          </View>
        }
      />

      {selectedEvent && (
        <View style={styles.eventDetails}>
          <View style={styles.detailsHeader}>
            <Text style={styles.detailsTitle}>Event Details</Text>
            <TouchableOpacity onPress={() => setSelectedEvent(null)}>
              <Text>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.detailsContent}>
            <Text style={styles.detailField}>ID: {selectedEvent.eventId}</Text>
            <Text style={styles.detailField}>
              Time: {new Date(selectedEvent.ts).toLocaleString()}
            </Text>
            <Text style={styles.detailField}>Type: {selectedEvent.type}</Text>
            <Text style={styles.detailField}>
              Category: {selectedEvent.category}
            </Text>

            <Text style={styles.detailSubtitle}>Raw Data:</Text>
            <Text style={styles.rawJson}>
              {JSON.stringify(selectedEvent.data, null, 2)}
            </Text>
          </ScrollView>
        </View>
      )}
    </View>
  );
};
