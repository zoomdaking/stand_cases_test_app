import React, { FC, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  fetchTeams,
  selectTeams,
  selectTeamsLoading,
  selectTeamsPagination,
} from '../store/teamsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { RootStackScreenProps } from '../navigation/types';
import { useNavigation } from '@react-navigation/native';

const HomeScreen: FC<RootStackScreenProps<'HomeScreen'>> = ({}) => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const teams = useAppSelector(selectTeams);
  const loading = useAppSelector(selectTeamsLoading);

  const { page, hasMore } = useAppSelector(selectTeamsPagination);

  useEffect(() => {
    dispatch(fetchTeams({ page: 1 }));
  }, [dispatch]);

  const onOpenTeam = useCallback(
    (id: number) => {
      navigation.navigate('DetailsScreen', { id });
    },
    [navigation],
  );

  const onNext = useCallback(() => {
    dispatch(fetchTeams({ page: page + 1 }));
  }, [dispatch, page]);

  const onPrev = useCallback(() => {
    if (page > 1) {
      dispatch(fetchTeams({ page: page - 1 }));
    }
  }, [dispatch, page]);

  return (
    <View style={styles.container}>
      {loading && teams.length === 0 ? (
        <ActivityIndicator size="large" />
      ) : (
        <>
          <FlatList
            data={teams}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.item}
                onPress={() => onOpenTeam(item.id)}
              >
                {item.crest ? (
                  <Image
                    source={{ uri: item.crest }}
                    style={styles.logo}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={[styles.logo, styles.logoPlaceholder]} />
                )}
                <Text style={styles.itemTitle}>{item.name}</Text>
              </TouchableOpacity>
            )}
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
  title: {
    fontSize: 20,
    marginBottom: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#ddd',
  },
  itemTitle: {
    fontSize: 16,
    marginLeft: 12,
    flexShrink: 1,
  },
  logo: {
    width: 32,
    height: 32,
  },
  logoPlaceholder: {
    backgroundColor: '#eee',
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
});

export default HomeScreen;
