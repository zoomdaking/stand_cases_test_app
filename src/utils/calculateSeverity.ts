import { SessionData } from '../types/session.ts';

const calculateSeverity = (session: SessionData) => {
  const { stats, flags } = session;

  let severity = 0;

  severity += Math.min(30 * stats.jsErrors, 60);
  severity += Math.min(20 * stats.consoleErrors, 40);
  severity += Math.min(15 * stats.failedRequests, 45);

  if (stats.p95RequestMs > 1000) {
    severity += Math.min(10 * ((stats.p95RequestMs - 1000) / 500), 30);
  }

  severity += Math.min(8 * stats.rageClicks, 40);
  severity += Math.min(5 * stats.deadClicks, 25);

  if (flags.corrupted) {
    severity = severity * 1.5 + 30;
  }

  return Math.min(Math.round(severity), 200);
};

export default calculateSeverity;
