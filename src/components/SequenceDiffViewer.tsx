import React, { FC,  } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { DiffResult } from '../types/session.ts';

interface Props {
  sessionIdA: string;
  sessionIdB: string;
  diff: DiffResult[];
  similarity: number;
  onSelectEvent?: (eventIndex: number, sessionId: string) => void;
}

const SequenceDiffViewer: FC<Props> = ({
  sessionIdA,
  sessionIdB,
  diff,
  similarity,
  onSelectEvent,
}) => {
  const formatEventValue = (value: string): string => {
    if (value.length > 30) {
      return value.substring(0, 27) + '...';
    }
    return value;
  };

  const renderDiffItem = (item: DiffResult, index: number) => {
    const leftStyle = [styles.diffItem];
    const rightStyle = [styles.diffItem];

    if (item.type === 'same') {
      leftStyle.push(styles.sameItem);
      rightStyle.push(styles.sameItem);
    } else if (item.type === 'delete') {
      leftStyle.push(styles.deleteItem);
    } else if (item.type === 'insert') {
      rightStyle.push(styles.insertItem);
    } else if (item.type === 'replace') {
      leftStyle.push(styles.replaceItem);
      rightStyle.push(styles.replaceItem);
    }

    return (
      <View key={index} style={styles.diffRow}>
        <TouchableOpacity
          style={leftStyle}
          onPress={() =>
            item.positionA !== undefined &&
            onSelectEvent?.(item.positionA, sessionIdA)
          }
          disabled={!item.positionA || !onSelectEvent}
        >
          <Text style={styles.diffText}>
            {item.valueA ? formatEventValue(item.valueA) : '-'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={rightStyle}
          onPress={() =>
            item.positionB !== undefined &&
            onSelectEvent?.(item.positionB, sessionIdB)
          }
          disabled={!item.positionB || !onSelectEvent}
        >
          <Text style={styles.diffText}>
            {item.valueB ? formatEventValue(item.valueB) : '-'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Сравнение сессий</Text>
        <Text style={styles.similarity}>
          Схожесть: {(similarity * 100).toFixed(1)}%
        </Text>
      </View>

      <View style={styles.subHeader}>
        <Text style={styles.sessionLabel}>Сессия {sessionIdA}</Text>
        <Text style={styles.sessionLabel}>Сессия {sessionIdB}</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        <View>
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.diffList}
          >
            {diff.map((item, index) => renderDiffItem(item, index))}
          </ScrollView>
        </View>
      </ScrollView>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, styles.sameItem]} />
          <Text style={styles.legendText}>Совпадают</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, styles.deleteItem]} />
          <Text style={styles.legendText}>Только в A</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, styles.insertItem]} />
          <Text style={styles.legendText}>Только в B</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, styles.replaceItem]} />
          <Text style={styles.legendText}>Разные</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  similarity: {
    fontSize: 14,
    color: '#2196f3',
    fontWeight: '500',
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  sessionLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  scrollView: {
    maxHeight: 400,
  },
  diffList: {
    minWidth: 600,
  },
  diffRow: {
    flexDirection: 'row',
    marginVertical: 2,
  },
  diffItem: {
    flex: 1,
    padding: 8,
    marginHorizontal: 2,
    borderRadius: 4,
    minHeight: 40,
    justifyContent: 'center',
  },
  diffText: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  sameItem: {
    backgroundColor: '#e8f5e8',
  },
  insertItem: {
    backgroundColor: '#e3f2fd',
  },
  deleteItem: {
    backgroundColor: '#ffebee',
  },
  replaceItem: {
    backgroundColor: '#fff3e0',
  },
  defaultItem: {
    backgroundColor: '#fafafa',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 4,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
  },
});

export default SequenceDiffViewer;
