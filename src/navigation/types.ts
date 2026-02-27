import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SessionItem } from '../types/session.ts';

export type RootStackParamList = {
  HomeScreen: undefined;
  DetailsScreen: {
    session: SessionItem;
    id: string;
  };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

export type RootStackScreenProps<Screen extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, Screen>;
