import React, { FC, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import {
  fetchTeamDetails,
  fetchTeamFutureMatches,
  selectTeamDetails,
} from '../store/teamDetailsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { RootStackScreenProps } from '../navigation/types';

const DetailsScreen: FC<RootStackScreenProps<'DetailsScreen'>> = ({
  route: {
    params: { id },
  },
}) => {
  const dispatch = useAppDispatch();
  const { teamId, teamName, crest, players, futureMatches, loading, error } =
    useAppSelector(selectTeamDetails);

  useEffect(() => {
    if (id) {
      dispatch(fetchTeamDetails({ teamId: id }));
      dispatch(fetchTeamFutureMatches({ teamId: id }));
    }
  }, [dispatch, id]);

  return (
    <View style={styles.container}>
      {loading && !teamId ? (
        <ActivityIndicator size="large" />
      ) : (
        <View style={{ flex: 1, width: '100%' }}>
          <View style={styles.headerRow}>
            {crest ? (
              <Image
                source={{ uri: crest }}
                style={styles.logo}
                resizeMode="contain"
              />
            ) : (
              <View style={[styles.logo, styles.logoPlaceholder]} />
            )}
            <Text style={styles.title}>{teamName || 'Команда'}</Text>
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Text style={styles.sectionTitle}>Игроки</Text>
          <FlatList
            data={players}
            keyExtractor={item => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.playerName}>{item.name}</Text>
                {!!item.position && (
                  <Text style={styles.dimmed}>{item.position}</Text>
                )}
              </View>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              !loading ? <Text style={styles.dimmed}>Нет данных</Text> : null
            }
            contentContainerStyle={styles.listContent}
          />

          <Text style={styles.sectionTitle}>Будущие матчи</Text>
          <FlatList
            data={futureMatches}
            keyExtractor={item => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.matchTitle}>
                  {item.opponentName || 'Оппонент неизвестен'}
                </Text>
                <Text style={styles.dimmed}>{item.competitionName}</Text>
                <Text style={styles.dimmed}>
                  {new Date(item.utcDate).toLocaleString()}
                </Text>
              </View>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              !loading ? <Text style={styles.dimmed}>Нет данных</Text> : null
            }
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    marginTop: 16,
    marginBottom: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
  },
  listContent: {
    paddingHorizontal: 16,
  },
  row: {
    paddingVertical: 8,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#ddd',
  },
  playerName: {
    fontSize: 16,
  },
  dimmed: {
    color: '#666',
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  logoPlaceholder: {
    backgroundColor: '#eee',
  },
  matchTitle: {
    fontSize: 16,
    marginBottom: 4,
  },
  error: {
    color: 'red',
    marginBottom: 8,
  },
});

export default DetailsScreen;
