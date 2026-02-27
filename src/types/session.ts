export type SortByValue = 'time' | 'severity';
export type SortTypeValue = 'ASC' | 'DESC';

export type SortType = {
  by: SortByValue;
  type: SortTypeValue;
};

export type FilterType =
  | 'jsErrors'
  | 'consoleErrors'
  | 'failedRequests'
  | 'pendingRequests'
  | 'rageClicks'
  | 'deadClicks'
  | 'corrupted'
  | 'url';

export type SessionsState = {
  items: SessionItem[];
  loading: boolean;
  error?: string;
  limit: number;
  hasMore: boolean;
  page: number;
  filterBy?: FilterType;
  filterUrlValue?: string;
  sort?: SortType;
};

export interface SessionResponseData {
  page: number;
  limit: number;
  total: number;
  items: SessionData[];
}

export interface SessionItem extends SessionData {
  severity: number;
}

export interface SessionData {
  id: string;
  startedAt: number;
  durationMs: number;
  entryUrl: string;
  lastRoute: string;
  eventCount: number;
  stats: Stats;
  flags: Flags;
}

export interface Stats {
  jsErrors: number;
  consoleErrors: number;
  failedRequests: number;
  pendingRequests: number;
  p95RequestMs: number;
  rageClicks: number;
  deadClicks: number;
}

export interface Flags {
  corrupted: boolean;
}

export interface SessionDetailsType {
  id: string;
  startedAt: number;
  endedAt: number;
  user: User;
  device: Device;
  events: SessionEvent[];
}

export interface SessionEvent {
  eventId: string;
  ts: number;
  type: string;
  data: EventData;
}

export interface EventData {
  url?: string;
  effectiveType?: string;
  downlinkMbps?: number;
  rttMs?: number;
  level?: number;
  charging?: boolean;
  title?: string;
  from?: string;
  to?: string;
  trigger?: string;
  requestId?: string;
  method?: string;
  bodyBytes?: number;
  status?: number;
  durationMs?: number;
  selector?: string;
  inputType?: string;
  valueLength?: number;
  isSensitive?: boolean;
  text?: string;
  button?: number;
  x?: number;
  y?: number;
  field?: string;
  message?: string;
  scope?: string;
  kind?: string;
  attribution?: string;
  state?: string;
  deltaY?: number;
  clickEventId?: string;
  timeoutMs?: number;
  targetHint?: string;
}

export interface Device {
  ua: string;
  viewport: string;
  os: string;
}

export interface User {
  id: string;
  locale: string;
}

export interface SessionCluster {
  sessionId: string;
  similarity: number;
  diff: DiffResult[];
}

export type DiffResult = {
  type: 'same' | 'insert' | 'delete' | 'replace';
  valueA?: string;
  valueB?: string;
  positionA?: number;
  positionB?: number;
};

export interface SessionSequence {
  sessionId: string;
  sequence: string[];
  startTime: number;
  duration: number;
}
