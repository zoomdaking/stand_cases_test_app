import React, { FC, useCallback } from 'react';
import {
  ListRenderItemInfo,
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/core';
import { SessionItem } from '../../types/session.ts';

interface Props {
  item: ListRenderItemInfo<SessionItem>;
}

const ListItem: FC<Props> = ({ item: { item } }) => {
  const navigation = useNavigation();

  const severity = item.severity;
  const severityColor =
    severity > 120
      ? 'red'
      : severity > 70 && severity <= 120
      ? 'orange'
      : severity > 30 && severity <= 70
      ? 'yellow'
      : 'green';

  const onOpenDetails = useCallback(() => {
    navigation.navigate('DetailsScreen', { id: item.id, session: item });
  }, [item, navigation]);

  return (
    <TouchableOpacity style={styles.item} onPress={onOpenDetails}>
      <View style={styles.itemColumn}>
        <Text style={styles.itemText}>ID: {item.id}</Text>
        <Text style={styles.itemText}>
          failedRequests: {item.stats.failedRequests}
        </Text>
        <Text style={styles.itemText}>rageClicks: {item.stats.rageClicks}</Text>
        <Text style={styles.itemText}>
          corrupted: {String(item.flags.corrupted)}
        </Text>
      </View>

      <View style={styles.itemColumn}>
        <Text style={styles.itemText}>jsErrors: {item.stats.jsErrors}</Text>
        <Text style={styles.itemText}>
          pendingRequests: {item.stats.pendingRequests}
        </Text>
        <Text style={styles.itemText}>deadClicks: {item.stats.deadClicks}</Text>
        <Text style={styles.itemText}>entryUrl: {item.entryUrl}</Text>
      </View>

      <View style={styles.itemColumn}>
        <Text style={styles.itemText}>eventCount: {item.eventCount}</Text>
        <Text style={styles.itemText}>
          severity: <Text style={{ color: severityColor }}>{severity}</Text>
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 8,
    columnGap: 24,
    backgroundColor: '#e5e5e5',
    borderRadius: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#ddd',
  },
  itemColumn: {
    flexDirection: 'column',
  },
  itemText: {
    fontSize: 16,
    flexShrink: 1,
  },
});

export default ListItem;
