import React, { FC, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import { TimelineEvent } from './Timeline.tsx';

interface Props {
  events: TimelineEvent[];
  filteredEvents: TimelineEvent[];
  onFilterChange: (filters: FilterState) => void;
  onNavigate: (event: TimelineEvent) => void;
  selectedEventId?: string;
  categories: CategoryState;
  onCategoryToggle: (category: string) => void;
}

interface FilterState {
  search: string;
  severityMin: number;
  severityMax: number;
  showOnlyCorrupted: boolean;
  showOnlyPending: boolean;
}

interface CategoryState {
  network: boolean;
  errors: boolean;
  performance: boolean;
  unknown: boolean;
}

export const EventFilters: FC<Props> = ({
  events,
  filteredEvents,
  onFilterChange,
  onNavigate,
  selectedEventId,
  categories,
  onCategoryToggle,
}) => {
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    severityMin: 0,
    severityMax: 200,
    showOnlyCorrupted: false,
    showOnlyPending: false,
  });

  const [showFilters, setShowFilters] = useState(false);

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const navigateToNext = (type: 'error' | 'failed' | 'pending') => {
    if (!selectedEventId || filteredEvents.length === 0) return;

    const currentIndex = filteredEvents.findIndex(
      e => e.eventId === selectedEventId,
    );
    if (currentIndex === -1) return;

    let targetEvent: TimelineEvent | undefined;

    if (type === 'error') {
      targetEvent = filteredEvents
        .slice(currentIndex + 1)
        .find(e => e.lane === 'errors' || e.type.includes('error'));
    } else if (type === 'failed') {
      targetEvent = filteredEvents
        .slice(currentIndex + 1)
        .find(e => e.type === 'net.response' && e.data?.status >= 400);
    } else if (type === 'pending') {
      targetEvent = filteredEvents
        .slice(currentIndex + 1)
        .find(e => e.type === 'net.request' && e.data?.pending);
    }

    if (targetEvent) {
      onNavigate(targetEvent);
    }
  };

  const getCategoryCount = (category: string) => {
    return events.filter(e => {
      if (category === 'network') return e.type.startsWith('net.');
      if (category === 'errors')
        return e.lane === 'errors' || e.type.includes('error');
      if (category === 'performance') return e.type.startsWith('perf.');
      if (category === 'unknown') return e.lane === 'unknown';
      return false;
    }).length;
  };

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity
          style={styles.filterToggle}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Text style={styles.filterToggleText}>
            {showFilters ? '▲ Скрыть фильтры' : '▼ Показать фильтры'}
          </Text>
        </TouchableOpacity>

        <View style={styles.navButtons}>
          <TouchableOpacity
            style={[
              styles.navButton,
              !selectedEventId && styles.navButtonDisabled,
            ]}
            onPress={() => navigateToNext('error')}
            disabled={!selectedEventId}
          >
            <Text style={styles.navButtonText}>Error</Text>
            <Text style={styles.navButtonCount}>
              {getCategoryCount('errors')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.navButton,
              !selectedEventId && styles.navButtonDisabled,
            ]}
            onPress={() => navigateToNext('failed')}
            disabled={!selectedEventId}
          >
            <Text style={styles.navButtonText}>Failed</Text>
            <Text style={styles.navButtonCount}>
              {
                events.filter(
                  e => e.type === 'net.response' && e.data?.status >= 400,
                ).length
              }
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.navButton,
              !selectedEventId && styles.navButtonDisabled,
            ]}
            onPress={() => navigateToNext('pending')}
            disabled={!selectedEventId}
          >
            <Text style={styles.navButtonText}>Pending</Text>
            <Text style={styles.navButtonCount}>
              {
                events.filter(e => e.type === 'net.request' && e.data?.pending)
                  .length
              }
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.eventsCount}>
          {filteredEvents.length} / {events.length} events
        </Text>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.categoriesRow}>
            <Text style={styles.filterLabel}>Категории:</Text>
            {Object.entries(categories).map(([key, value]) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.categoryChip,
                  value && styles.categoryChipActive,
                  { borderColor: getCategoryColor(key) },
                ]}
                onPress={() => onCategoryToggle(key)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    value && styles.categoryChipTextActive,
                  ]}
                >
                  {key} ({getCategoryCount(key)})
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Поиск:</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Filter events..."
              value={filters.search}
              onChangeText={text => handleFilterChange('search', text)}
            />
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Severity:</Text>
            <View style={styles.severityRange}>
              <TextInput
                style={styles.severityInput}
                keyboardType="numeric"
                placeholder="Min"
                value={filters.severityMin.toString()}
                onChangeText={text =>
                  handleFilterChange('severityMin', parseInt(text) || 0)
                }
              />
              <Text style={styles.severitySeparator}>-</Text>
              <TextInput
                style={styles.severityInput}
                keyboardType="numeric"
                placeholder="Max"
                value={filters.severityMax.toString()}
                onChangeText={text =>
                  handleFilterChange('severityMax', parseInt(text) || 200)
                }
              />
            </View>
          </View>

          <View style={styles.filterRow}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() =>
                handleFilterChange(
                  'showOnlyCorrupted',
                  !filters.showOnlyCorrupted,
                )
              }
            >
              <View
                style={[
                  styles.checkboxBox,
                  filters.showOnlyCorrupted && styles.checkboxChecked,
                ]}
              >
                {filters.showOnlyCorrupted && (
                  <Text style={styles.checkboxMark}>✓</Text>
                )}
              </View>
              <Text style={styles.checkboxLabel}>Показать только Corrupted</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkbox}
              onPress={() =>
                handleFilterChange('showOnlyPending', !filters.showOnlyPending)
              }
            >
              <View
                style={[
                  styles.checkboxBox,
                  filters.showOnlyPending && styles.checkboxChecked,
                ]}
              >
                {filters.showOnlyPending && (
                  <Text style={styles.checkboxMark}>✓</Text>
                )}
              </View>
              <Text style={styles.checkboxLabel}>Показать только Pending</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const getCategoryColor = (category: string): string => {
  const colors = {
    network: '#9c27b0',
    errors: '#f44336',
    performance: '#ff9800',
    unknown: '#9e9e9e',
  };
  return colors[category as keyof typeof colors] || '#999';
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    zIndex: 100,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#f8f8f8',
  },
  filterToggle: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginRight: 10,
  },
  filterToggleText: {
    fontSize: 12,
    fontWeight: '500',
  },
  navButtons: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    gap: 4,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 10,
    fontWeight: '500',
  },
  navButtonCount: {
    fontSize: 10,
    backgroundColor: 'rgba(0,0,0,0.1)',
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  eventsCount: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    minWidth: 80,
    textAlign: 'right',
  },
  filtersPanel: {
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  categoriesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 10,
    gap: 6,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginRight: 6,
    minWidth: 70,
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: '#f5f5f5',
  },
  categoryChipActive: {
    backgroundColor: '#e0e0e0',
  },
  categoryChipText: {
    fontSize: 11,
    color: '#666',
  },
  categoryChipTextActive: {
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 12,
    backgroundColor: '#fff',
  },
  severityRange: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  severityInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 12,
    textAlign: 'center',
  },
  severitySeparator: {
    fontSize: 14,
    color: '#666',
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 3,
    marginRight: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#2196f3',
    borderColor: '#2196f3',
  },
  checkboxMark: {
    color: '#fff',
    fontSize: 12,
  },
  checkboxLabel: {
    fontSize: 12,
    color: '#333',
  },
});
