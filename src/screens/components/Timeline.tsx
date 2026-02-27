import React, { useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { colorBySeverity } from '../../utils/colorBySeverity.ts';
import { SessionEvent, SessionItem } from '../../types/session.ts';
import { EventSeverityCalculator } from '../../utils/eventSeverityCalculator.ts';

export interface TimelineEvent extends SessionEvent {
  severity: number;
  lane: 'navigation' | 'network' | 'errors' | 'performance' | 'ui' | 'unknown';
  corrupted: boolean;
  duration?: number;
  entryRoute?: string;
  lastRoute?: string;
}

interface TimelineLanesProps {
  session: SessionItem;
  events: SessionEvent[];
  currentPage?: string;
  filters?: EventFilter;
  sortOrder?: 'asc' | 'desc';
  onEventSelect?: (event: TimelineEvent) => void;
  selectedEventId?: string;
}

interface EventFilter {
  lanes?: string[];
  severityMin?: number;
  severityMax?: number;
  search?: string;
}

const EVENT_MIN_WIDTH = 80;
const EVENT_HEIGHT = 40;
const LANE_HEIGHT = EVENT_HEIGHT + 8;

export const TimelineLanes: React.FC<TimelineLanesProps> = ({
  session,
  events,
  currentPage = '/',
  filters = {},
  sortOrder = 'asc',
  onEventSelect,
  selectedEventId,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  const getEventLane = (event: TimelineEvent) => {
    if (event.type.startsWith('nav.')) return 'navigation';
    if (event.type.startsWith('net.')) return 'network';
    if (event.type.includes('error') || event.type.startsWith('console.'))
      return 'errors';
    if (event.type.startsWith('perf.')) return 'performance';
    if (event.type.startsWith('ui.')) return 'ui';
    return 'unknown';
  };

  const isEventCorrupted = useCallback(
    (event: SessionEvent): boolean => {
      return (
        session.flags.corrupted ||
        event.type === 'ui.dead_click' ||
        (event.type === 'net.response' && event.data?.status >= 500)
      );
    },
    [session.flags.corrupted],
  );

  const timelineEvents = useMemo(() => {
    const sortedEvents = [...events].sort((a, b) => a.ts - b.ts);

    const calculator = new EventSeverityCalculator();

    const eventsWithSeverity = sortedEvents.map(event => ({
      ...event,
      lane: getEventLane(event),
      corrupted: isEventCorrupted(event),
      severity: calculator.calculateSeverity(event, isEventCorrupted(event)),
    }));

    let filtered = eventsWithSeverity;

    if (filters.lanes?.length) {
      filtered = filtered.filter(e => filters.lanes?.includes(e.lane));
    }

    if (filters.severityMin !== undefined) {
      filtered = filtered.filter(e => e.severity >= filters.severityMin!);
    }

    if (filters.severityMax !== undefined) {
      filtered = filtered.filter(e => e.severity <= filters.severityMax!);
    }

    if (filters.search) {
      filtered = filtered.filter(
        e =>
          e.type.toLowerCase().includes(filters.search!.toLowerCase()) ||
          JSON.stringify(e.data)
            .toLowerCase()
            .includes(filters.search!.toLowerCase()),
      );
    }

    return filtered.sort((a, b) =>
      sortOrder === 'asc' ? a.ts - b.ts : b.ts - a.ts,
    );
  }, [
    events,
    filters.lanes,
    filters.search,
    filters.severityMax,
    filters.severityMin,
    isEventCorrupted,
    sortOrder,
  ]);

  const uniqueTimestamps = useMemo(() => {
    const timestamps = timelineEvents.map(e => e.ts);
    return [...new Set(timestamps)].sort((a, b) => a - b);
  }, [timelineEvents]);

  const eventsByTimestamp = useMemo(() => {
    const map = new Map<number, TimelineEvent[]>();
    timelineEvents.forEach(event => {
      if (!map.has(event.ts)) {
        map.set(event.ts, []);
      }
      map.get(event.ts)!.push(event);
    });
    return map;
  }, [timelineEvents]);

  const lanes: TimelineEvent['lane'][] = [
    'navigation',
    'network',
    'errors',
    'performance',
    'ui',
    'unknown',
  ];

  const getLaneColor = (lane: TimelineEvent['lane']) => {
    const colors = {
      navigation: '#2196f3',
      network: '#9c27b0',
      errors: '#f44336',
      performance: '#ff9800',
      ui: '#4caf50',
      unknown: '#9e9e9e',
    };
    return colors[lane];
  };

  const navigateToEvent = (direction: 'next' | 'prev') => {
    if (!selectedEventId || timelineEvents.length === 0) return;

    const currentIndex = timelineEvents.findIndex(
      e => e.eventId === selectedEventId,
    );
    if (currentIndex === -1) return;

    let targetIndex;
    if (direction === 'next') {
      targetIndex = currentIndex + 1;
    } else {
      targetIndex = currentIndex - 1;
    }

    if (targetIndex >= 0 && targetIndex < timelineEvents.length) {
      const targetEvent = timelineEvents[targetIndex];
      onEventSelect?.(targetEvent);

      const timestampIndex = uniqueTimestamps.indexOf(targetEvent.ts);
      if (timestampIndex !== -1) {
        scrollViewRef.current?.scrollTo({
          x: timestampIndex * EVENT_MIN_WIDTH - 100,
          animated: true,
        });
      }
    }
  };

  const timelineWidth = uniqueTimestamps.length * EVENT_MIN_WIDTH;

  const renderEvent = (event: TimelineEvent) => {
    const laneIndex = lanes.indexOf(event.lane);
    if (laneIndex === -1) return null;

    const duration = event.data?.durationMs || 0;
    const width = Math.max(EVENT_MIN_WIDTH, Math.min(200, 50 + duration / 5));

    return (
      <TouchableOpacity
        key={event.eventId}
        style={[
          styles.event,
          {
            width,
            backgroundColor: event.corrupted
              ? '#ff5252'
              : colorBySeverity(event.severity),
            borderLeftColor: getLaneColor(event.lane),
            top: laneIndex * LANE_HEIGHT + 9,
          },
          selectedEventId === event.eventId && styles.selectedEvent,
        ]}
        onPress={() => onEventSelect?.(event)}
      >
        <View style={styles.eventContent}>
          <Text style={styles.eventType} numberOfLines={1}>
            {event.type.split('.').pop()}
          </Text>
          {event.data?.status && (
            <Text style={styles.eventStatus}>{event.data.status}</Text>
          )}
          <Text style={styles.eventTime}>
            {new Date(event.ts).getMilliseconds()}ms
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (timelineEvents.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Событий не найдено</Text>
        <Text style={styles.emptySubtext}>Попробуйте изменить фильтры</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <Text style={styles.currentPage}>ТЕКУЩИЙ URL: {currentPage}</Text>
        <View style={styles.navButtons}>
          <TouchableOpacity
            style={[
              styles.navButton,
              !selectedEventId && styles.navButtonDisabled,
            ]}
            onPress={() => navigateToEvent('prev')}
            disabled={!selectedEventId}
          >
            <Text style={!selectedEventId ? styles.disabledText : undefined}>
              ПРЕД.
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.navButton,
              !selectedEventId && styles.navButtonDisabled,
            ]}
            onPress={() => navigateToEvent('next')}
            disabled={!selectedEventId}
          >
            <Text style={!selectedEventId ? styles.disabledText : undefined}>
              СЛЕД.
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={true}
        scrollEventThrottle={16}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={styles.timelineWrapper}>
          <View style={styles.lanesContainer}>
            <View style={{ height: 30 }} />

            {lanes.map(lane => (
              <View key={lane} style={[styles.laneHeader, { height: 44 }]}>
                <Text style={styles.laneHeaderText}>{lane}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.timelineContent, { width: timelineWidth }]}>
            <View style={[styles.timeScale, { width: timelineWidth }]}>
              {uniqueTimestamps.map((timestamp, index) => (
                <View
                  key={timestamp}
                  style={[styles.timeMarker, { left: index * EVENT_MIN_WIDTH }]}
                >
                  <Text style={styles.timeText}>
                    {new Date(timestamp).toLocaleTimeString('ru-RU', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.eventsArea}>
              {uniqueTimestamps.map((timestamp, timestampIndex) => (
                <View
                  key={timestamp}
                  style={[
                    styles.timestampColumn,
                    {
                      left: timestampIndex * EVENT_MIN_WIDTH,
                      width: EVENT_MIN_WIDTH,
                    },
                  ]}
                >
                  {eventsByTimestamp
                    .get(timestamp)
                    ?.map(event => renderEvent(event))}
                </View>
              ))}

              {lanes.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.laneGrid,
                    {
                      top: 30 + index * LANE_HEIGHT + EVENT_HEIGHT / 2,
                      width: timelineWidth,
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#d32f2f' }]} />
          <Text style={styles.legendText}>High severity (120+)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#ff5252' }]} />
          <Text style={styles.legendText}>Corrupted</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#2196f3' }]} />
          <Text style={styles.legendText}>Navigation</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#9c27b0' }]} />
          <Text style={styles.legendText}>Network</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    overflow: 'hidden',
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    zIndex: 10,
  },
  currentPage: {
    fontSize: 14,
    color: '#666',
  },
  navButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  navButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  disabledText: {
    color: '#999',
  },
  laneHeaderText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    textTransform: 'capitalize',
  },
  timeMarker: {
    position: 'absolute',
    bottom: 4,
    transform: [{ translateX: -20 }],
    width: 40,
  },
  timeText: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  selectedEvent: {
    borderWidth: 2,
    borderColor: '#fff',
    elevation: 4,
    zIndex: 20,
  },
  eventContent: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  eventType: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  eventStatus: {
    color: '#fff',
    fontSize: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 2,
    borderRadius: 2,
    alignSelf: 'flex-start',
  },
  eventTime: {
    color: '#fff',
    fontSize: 7,
    opacity: 0.8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
  },
  detailPanel: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 320,
    backgroundColor: '#fff',
    borderLeftWidth: 1,
    borderLeftColor: '#e0e0e0',
    elevation: 5,
    zIndex: 100,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 18,
    color: '#666',
    padding: 4,
  },
  detailContent: {
    padding: 16,
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 12,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
  },
  detailData: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#f5f5f5',
    padding: 8,
    borderRadius: 4,
    fontFamily: 'monospace',
  },
  severityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  severityText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  corrupted: {
    color: '#d32f2f',
    fontWeight: 'bold',
  },
  eventsContainer: {
    position: 'relative',
  },
  timelineWrapper: {
    flexDirection: 'row',
  },
  lanesContainer: {
    width: 100,
    backgroundColor: '#f5f5f5',
    paddingTop: 0,
    rowGap: 4,
  },
  laneHeader: {
    justifyContent: 'center',
    paddingHorizontal: 8,
    backgroundColor: '#e0e0e0',
    borderRightWidth: 1,
    borderRightColor: '#ccc',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    width: '100%',
  },
  timelineContent: {
    position: 'relative',
  },
  timeScale: {
    height: 30,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    position: 'relative',
  },
  eventsArea: {
    position: 'relative',
    height: 6 * LANE_HEIGHT,
  },
  timestampColumn: {
    position: 'absolute',
    top: 0,
    height: '100%',
    borderRightWidth: 1,
    borderRightColor: '#eee',
  },
  event: {
    position: 'absolute',
    left: 2,
    height: EVENT_HEIGHT - 6,
    borderRadius: 4,
    borderLeftWidth: 3,
    padding: 4,
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    zIndex: 10,
  },
  laneGrid: {
    position: 'absolute',
    left: 0,
    height: 1,
    backgroundColor: '#ddd',
    zIndex: 1,
  },
});
