export type AuditEvent = {
  ts: number;
  action: string;
  actor?: string;
  meta?: Record<string, unknown>;
};

class AuditTrail {
  private events: AuditEvent[] = [];

  record(action: string, meta?: Record<string, unknown>, actor?: string) {
    this.events.push({ ts: Date.now(), action, actor, meta });
    // In dev, also log to console for visibility
    if (import.meta.env?.DEV) {
      // eslint-disable-next-line no-console
      console.debug('[audit]', action, meta);
    }
  }

  getAll() {
    return [...this.events];
  }

  clear() {
    this.events = [];
  }
}

const audit = new AuditTrail();
export default audit;