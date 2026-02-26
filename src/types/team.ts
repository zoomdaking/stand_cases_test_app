export type Team = {
  id: number;
  name: string;
  shortName?: string;
  tla?: string;
  crest?: string;
};

export type TeamsState = {
  items: Team[];
  loading: boolean;
  error?: string;
  offset: number;
  limit: number;
  hasMore: boolean;
  page: number;
};
