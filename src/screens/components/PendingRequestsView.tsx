import React, { FC } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { TimelineEvent } from './Timeline.tsx';

interface Props {
  events: TimelineEvent[];
  onEventSelect: (event: TimelineEvent) => void;
}

export const PendingRequestsView: FC<Props> = ({ events, onEventSelect }) => {
  const pendingRequests = events.filter(e => {
    if (e.type !== 'net.request') return false;

    const hasResponse = events.some(
      ev =>
        (ev.type === 'net.response' || ev.type === 'net.error') &&
        ev.data?.requestId === e.data?.requestId,
    );

    return !hasResponse;
  });

  if (pendingRequests.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>✅</Text>
        <Text style={styles.emptyTitle}>Нет запросов со статусом Pending</Text>
        <Text style={styles.emptyText}>
          Все запросы успешно выполнены
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Запросы со статусом Pending</Text>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{pendingRequests.length}</Text>
        </View>
      </View>

      <ScrollView style={styles.list} horizontal={false}>
        {pendingRequests.map(request => (
          <TouchableOpacity
            key={request.eventId}
            style={styles.requestCard}
            onPress={() => onEventSelect(request)}
          >
            <View style={styles.requestHeader}>
              <View
                style={[
                  styles.methodBadge,
                  { backgroundColor: getMethodColor(request.data?.method) },
                ]}
              >
                <Text style={styles.methodText}>
                  {request.data?.method || 'GET'}
                </Text>
              </View>
              <Text style={styles.requestUrl} numberOfLines={1}>
                {request.data?.url || 'Неизвестный URL'}
              </Text>
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingText}>⌛ Pending</Text>
              </View>
            </View>

            <View style={styles.requestDetails}>
              <Text style={styles.requestId}>
                ID: {request.data?.requestId || 'Нет ID'}
              </Text>
              <Text style={styles.requestTime}>
                {new Date(request.ts).toLocaleTimeString()}
              </Text>
            </View>

            {request.data?.bodyBytes && (
              <View style={styles.requestMeta}>
                <Text style={styles.metaText}>
                  📦 {request.data.bodyBytes} bytes
                </Text>
              </View>
            )}

            {Date.now() - request.ts > 5000 && (
              <View style={styles.warningBadge}>
                <Text style={styles.warningText}>
                  ⚠ Долгая загрузка ({Math.round((Date.now() - request.ts) / 1000)}s)
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const getMethodColor = (method: string): string => {
  const colors: Record<string, string> = {
    GET: '#4caf50',
    POST: '#2196f3',
    PUT: '#ff9800',
    DELETE: '#f44336',
    PATCH: '#9c27b0',
  };
  return colors[method] || '#9e9e9e';
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    maxHeight: 300,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff3e0',
    borderBottomWidth: 1,
    borderBottomColor: '#ffe0b2',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e65100',
    flex: 1,
  },
  headerBadge: {
    backgroundColor: '#ff9800',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  headerBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  list: {
    maxHeight: 250,
  },
  requestCard: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  methodBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    minWidth: 45,
    alignItems: 'center',
  },
  methodText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  requestUrl: {
    flex: 1,
    fontSize: 12,
    color: '#333',
  },
  pendingBadge: {
    backgroundColor: '#ff9800',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  pendingText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  requestDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  requestId: {
    fontSize: 10,
    color: '#999',
    fontFamily: 'monospace',
  },
  requestTime: {
    fontSize: 10,
    color: '#999',
  },
  requestMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  metaText: {
    fontSize: 10,
    color: '#666',
  },
  warningBadge: {
    backgroundColor: '#ffebee',
    padding: 4,
    borderRadius: 3,
    marginTop: 6,
  },
  warningText: {
    color: '#c62828',
    fontSize: 10,
    fontWeight: '500',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4caf50',
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
