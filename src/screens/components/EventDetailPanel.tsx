import { FC } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { colorBySeverity } from '../../utils/colorBySeverity.ts';
import { formatTimeValue } from '../../utils/formatTimeValue.ts';
import { TimelineEvent } from './Timeline.tsx';

interface Props {
  event: TimelineEvent | null;
  onClose: () => void;
}

export const EventDetailPanel: FC<Props> = ({ event, onClose }) => {
  if (!event) return null;

  const getEventCategory = (type: string): string => {
    if (type.startsWith('net.')) return 'Network';
    if (type.includes('error') || type.startsWith('console.')) return 'Errors';
    if (type.startsWith('perf.')) return 'Performance';
    return 'Unknown';
  };

  const getCategoryColor = (category: string): string => {
    const colors = {
      Network: '#9c27b0',
      Errors: '#f44336',
      Performance: '#ff9800',
      Unknown: '#9e9e9e',
    };
    return colors[category as keyof typeof colors] || '#999';
  };

  const category = getEventCategory(event.type);
  const categoryColor = getCategoryColor(category);

  return (
    <View style={styles.detailPanelOverlay}>
      <TouchableOpacity
        style={styles.detailPanelBackdrop}
        activeOpacity={1}
        onPress={onClose}
      />

      <View style={styles.detailPanel}>
        <View
          style={[
            styles.detailHeader,
            { borderLeftColor: categoryColor, borderLeftWidth: 4 },
          ]}
        >
          <View style={styles.detailHeaderContent}>
            <View>
              <Text style={styles.detailTitle}>Event Details</Text>
              <Text style={styles.detailSubtitle}>{event.eventId}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.detailHeaderMeta}>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: categoryColor + '20' },
              ]}
            >
              <Text style={[styles.categoryText, { color: categoryColor }]}>
                {category}
              </Text>
            </View>
            <Text style={styles.detailTime}>
              {new Date(event.ts).toLocaleTimeString()}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.detailContent}>
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Severity</Text>
            <View
              style={[
                styles.severityBadge,
                {
                  backgroundColor: colorBySeverity(event.severity),
                },
              ]}
            >
              <Text style={styles.severityText}>{event.severity}</Text>
            </View>
          </View>

          {event.corrupted && (
            <View style={[styles.detailSection, styles.corruptedSection]}>
              <Text style={styles.detailSectionTitle}>Status</Text>
              <View style={styles.corruptedBadge}>
                <Text style={styles.corruptedText}>⚠ Corrupted Event</Text>
              </View>
            </View>
          )}

          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Basic Info</Text>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailValue}>{event.type}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Lane:</Text>
              <Text style={styles.detailValue}>{event.lane}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Timestamp:</Text>
              <Text style={styles.detailValue}>
                {new Date(event.ts).toLocaleString()}
              </Text>
            </View>

            {event.data?.durationMs && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Duration:</Text>
                <Text style={styles.detailValue}>
                  {event.data.durationMs}ms
                </Text>
              </View>
            )}
          </View>

          {Object.keys(event.data).length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailSectionTitle}>Event Data</Text>
              {Object.entries(event.data).map(([key, value]) => (
                <View key={key} style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{key}:</Text>
                  <Text style={styles.detailValue} numberOfLines={2}>
                    {formatTimeValue(key, value)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Raw JSON</Text>
            <View style={styles.rawJsonContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                <Text style={styles.rawJson}>
                  {JSON.stringify(event, null, 2)}
                </Text>
              </ScrollView>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  detailPanelOverlay: {
    position: 'absolute',
    top: 0,
    zIndex: 100,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  detailPanelBackdrop: {
    flex: 1,
    height: '100%',
  },
  detailPanel: {
    width: 380,
    backgroundColor: '#fff',
    borderLeftWidth: 1,
    borderLeftColor: '#e0e0e0',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  detailHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fafafa',
  },
  detailHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  detailSubtitle: {
    fontSize: 11,
    color: '#999',
    fontFamily: 'monospace',
    marginTop: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: 'bold',
  },
  detailHeaderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  detailTime: {
    fontSize: 11,
    color: '#999',
  },
  detailContent: {
    flex: 1,
    padding: 16,
  },
  detailSection: {
    marginBottom: 20,
  },
  detailSectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  detailLabel: {
    width: 90,
    fontSize: 12,
    color: '#999',
  },
  detailValue: {
    flex: 1,
    fontSize: 12,
    color: '#333',
  },
  severityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  severityText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  corruptedSection: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 6,
  },
  corruptedBadge: {
    backgroundColor: '#ff5252',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  corruptedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  rawJsonContainer: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 6,
  },
  rawJson: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#333',
  },
});
