import React, { FC, useEffect } from 'react';
import { RootStackScreenProps } from '../navigation/types';
import { fetchSessionDetails } from '../store/sessionDetailsSlice.ts';
import { View, StyleSheet } from 'react-native';
import { useAppDispatch } from '../store/hooks';

const DetailsScreen: FC<RootStackScreenProps<'DetailsScreen'>> = ({
  route: {
    params: { id },
  },
}) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (id) {
      dispatch(fetchSessionDetails({ id }));
    }
  }, [dispatch, id]);

  return <View style={styles.container}></View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default DetailsScreen;
