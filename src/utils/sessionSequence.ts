import { SessionDetailsType } from '../types/session';

export const extractEventTypes = (session: SessionDetailsType): string[] => {
  return session.events.map(event => event.type);
};

export const createSessionSequence = (
  session: SessionDetailsType,
): string[] => {
  return session.events.map(event => {
    switch (event.type) {
      case 'click':
        return `click:${event.data.selector || 'unknown'}`;
      case 'input':
        return `input:${event.data.field || 'unknown'}`;
      case 'navigation':
        return `nav:${event.data.to || 'unknown'}`;
      case 'error':
        return `error:${event.data.message?.substring(0, 20) || 'unknown'}`;
      case 'request':
        return `request:${event.data.method || 'GET'}`;
      default:
        return event.type;
    }
  });
};
