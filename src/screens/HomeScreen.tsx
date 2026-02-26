import React, { FC, useEffect, useState } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {
  fetchSessions,
  selectFilterUrlValue,
  selectFilterValue,
  selectSessions,
  selectSessionsLoading,
  selectSessionsPagination,
  selectSortValue,
  setFilter,
} from '../store/sessionsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { RootStackScreenProps } from '../navigation/types';
import { SheetManager } from 'react-native-actions-sheet';
import { SessionItem } from '../types/session.ts';
import ListItem from './components/ListItem.tsx';
import modals from '../constants/modals.ts';

const HomeScreen: FC<RootStackScreenProps<'HomeScreen'>> = ({}) => {
  const dispatch = useAppDispatch();
  const sessions = useAppSelector(selectSessions);
  const sortValue = useAppSelector(selectSortValue);
  const filterValue = useAppSelector(selectFilterValue);
  const filterUrlValue = useAppSelector(selectFilterUrlValue);
  const loading = useAppSelector(selectSessionsLoading);

  const { page, hasMore } = useAppSelector(selectSessionsPagination);

  const [sessionsData, setSessionsData] = useState<SessionItem[]>([]);

  useEffect(() => {
    dispatch(fetchSessions({ page: 1 }));
  }, [dispatch]);

  useEffect(() => {
    if (!filterValue && !sortValue) {
      setSessionsData(sessions);
    } else {
      let finalList: SessionItem[] = [];

      if (filterValue) {
        finalList = [...sessions].filter(f => {
          switch (filterValue) {
            case 'jsErrors':
              return f.stats.jsErrors > 0;
            case 'failedRequests':
              return f.stats.failedRequests > 0;
            case 'pendingRequests':
              return f.stats.pendingRequests > 0;
            case 'rageClicks':
              return f.stats.rageClicks > 0;
            case 'deadClicks':
              return f.stats.deadClicks > 0;
            case 'corrupted':
              return f.flags.corrupted;
            case 'url':
              return (
                filterUrlValue &&
                (f.entryUrl.includes(filterUrlValue) ||
                  f.lastRoute.includes(filterUrlValue))
              );
            default:
              return false;
          }
        });
      }

      if (sortValue) {
        finalList = [...(!filterValue ? sessions : finalList)].sort((a, b) => {
          const { by, type } = sortValue;
          const modifier = type === 'ASC' ? 1 : -1;

          switch (by) {
            case 'time':
              return modifier * (a.startedAt - b.startedAt);
            case 'severity':
              return modifier * (a.severity - b.severity);
            default:
              return 0;
          }
        });
      }

      setSessionsData(finalList);
    }
  }, [sessions, filterValue, sortValue, filterUrlValue]);

  const onNext = () => {
    dispatch(fetchSessions({ page: page + 1 }));
  };

  const onPrev = () => {
    if (page > 1) {
      dispatch(fetchSessions({ page: page - 1 }));
    }
  };

  const onClearFilters = () => {
    setSessionsData(sessions);
    dispatch(setFilter({ filterBy: undefined, filterUrlValue: '' }));
  };

  const onOpenSortModal = async () => {
    await SheetManager.show(modals.Sort, {
      payload: {
        onClear: () => {},
        onClose: () => SheetManager.hide(modals.Sort),
        onApply: () => {},
      },
    });
  };

  const onOpenFilterModal = async () => {
    await SheetManager.show(modals.Filter, {
      payload: {
        onClear: () => {},
        onClose: () => SheetManager.hide(modals.Filter),
        onApply: () => {},
      },
    });
  };

  const isLoading = loading && sessionsData.length === 0;
  const isEmpty = !loading && sessionsData.length === 0;

  return (
    <View style={styles.container}>
      {isLoading && <ActivityIndicator size="large" />}
      {isEmpty && (
        <View style={styles.emptyView}>
          <Text style={styles.emptyText}>Список пуст</Text>
          {filterValue && (
            <TouchableOpacity
              style={styles.clearButtonTouch}
              onPress={onClearFilters}
            >
              <Text style={styles.clearButtonText}>Сбросить фильтры</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      {!isLoading && !isEmpty && (
        <>
          <FlatList
            data={sessionsData}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <View style={styles.filtersView}>
                <TouchableOpacity
                  activeOpacity={0.88}
                  style={styles.filterButton}
                  onPress={onOpenSortModal}
                >
                  <Text style={styles.filterButtonText}>Сортировать</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.88}
                  style={styles.filterButton}
                  onPress={onOpenFilterModal}
                >
                  <Text style={styles.filterButtonText}>Фильтровать</Text>
                </TouchableOpacity>
              </View>
            }
            renderItem={item => <ListItem item={item} />}
          />
          <View style={styles.pagination}>
            <Button
              title="Пред."
              onPress={onPrev}
              disabled={loading || page <= 1}
            />
            <Text style={styles.pageCounter}>Страница {page}</Text>
            <Button
              title="След."
              onPress={onNext}
              disabled={loading || !hasMore}
            />
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  emptyView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 20,
  },
  filtersView: {
    flex: 1,
    flexDirection: 'row',
    marginBottom: 8,
    columnGap: 16,
  },
  filterButton: {
    flex: 1,
    backgroundColor: '#8c8c8c',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
  },
  filterButtonText: {
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 20,
    marginBottom: 12,
  },
  listContent: {
    padding: 16,
    rowGap: 4,
  },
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
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    columnGap: 10,
  },
  pageIndicator: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
  },
  pageCounter: {
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 20,
    textAlign: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '400',
    textAlign: 'center',
  },
  clearButtonTouch: {
    justifyContent: 'center',
    backgroundColor: '#000000',
    paddingHorizontal: 16,
    marginTop: 16,
    height: 43,
    borderRadius: 90,
    borderColor: '#000000',
    borderWidth: 1,
  },
});

export default HomeScreen;
