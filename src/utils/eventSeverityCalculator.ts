import { SessionEvent } from '../types/session';

interface EventCounters {
  jsErrors: number;
  consoleErrors: number;
  failedRequests: number;
  pendingRequests: number;
  rageClicks: number;
  deadClicks: number;
  p95RequestMs: number;
}

export class EventSeverityCalculator {
  private lastSeverity = 0;
  private counters: EventCounters = {
    jsErrors: 0,
    consoleErrors: 0,
    failedRequests: 0,
    pendingRequests: 0,
    rageClicks: 0,
    deadClicks: 0,
    p95RequestMs: 0,
  };

  private requestDurations: number[] = [];
  private readonly P95_WINDOW = 20;

  private updateCounters(event: SessionEvent) {
    if (event.type === 'js_error' || event.type.includes('error')) {
      this.counters.jsErrors++;
    }

    if (event.type === 'console.error') {
      this.counters.consoleErrors++;
    }

    if (event.type === 'net.response' && event.data?.status >= 400) {
      this.counters.failedRequests++;
    }

    if (
      event.type === 'ui.rage_click' ||
      (event.type === 'ui.click' && event.data?.isRage)
    ) {
      this.counters.rageClicks++;
    }

    if (event.type === 'ui.dead_click') {
      this.counters.deadClicks++;
    }

    if (event.type === 'net.response' && event.data?.durationMs) {
      this.requestDurations.push(event.data.durationMs);
      if (this.requestDurations.length > this.P95_WINDOW) {
        this.requestDurations.shift();
      }
      this.updateP95();
    }
  }

  private updateP95() {
    if (this.requestDurations.length === 0) {
      this.counters.p95RequestMs = 0;
      return;
    }

    const sorted = [...this.requestDurations].sort((a, b) => a - b);
    const index = Math.floor(sorted.length * 0.95);
    this.counters.p95RequestMs = sorted[index] || 0;
  }

  private calculateCurrentSeverity(corrupted: boolean): number {
    let severity = 0;

    severity += Math.min(30 * this.counters.jsErrors, 60);
    severity += Math.min(20 * this.counters.consoleErrors, 40);
    severity += Math.min(15 * this.counters.failedRequests, 45);

    if (this.counters.p95RequestMs > 1000) {
      severity += Math.min(
        10 * ((this.counters.p95RequestMs - 1000) / 500),
        30,
      );
    }

    severity += Math.min(8 * this.counters.rageClicks, 40);
    severity += Math.min(5 * this.counters.deadClicks, 25);

    if (corrupted) {
      severity = severity * 1.5 + 30;
    }

    return Math.min(Math.round(severity), 200);
  }

  calculateSeverity(event: SessionEvent, corrupted: boolean): number {
    this.updateCounters(event);
    const currentSeverity = this.calculateCurrentSeverity(corrupted);
    this.lastSeverity = Math.max(this.lastSeverity, currentSeverity);
    return this.lastSeverity;
  }

  reset() {
    this.lastSeverity = 0;
    this.counters = {
      jsErrors: 0,
      consoleErrors: 0,
      failedRequests: 0,
      pendingRequests: 0,
      rageClicks: 0,
      deadClicks: 0,
      p95RequestMs: 0,
    };
    this.requestDurations = [];
  }
}
