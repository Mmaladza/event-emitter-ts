type Handler = { fn: Function; priority: number };

export class PriorityEmitter {
  private _handlers: Map<string, Handler[]> = new Map();

  on(event: string, fn: Function, priority: number = 0): this {
    const handlers = this._handlers.get(event) ?? [];
    handlers.push({ fn, priority });
    handlers.sort((a, b) => b.priority - a.priority);
    this._handlers.set(event, handlers);
    return this;
  }

  off(event: string, fn: Function): this {
    const h = this._handlers.get(event);
    if (h) this._handlers.set(event, h.filter(x => x.fn !== fn));
    return this;
  }

  emit(event: string, data?: unknown): void {
    this._handlers.get(event)?.forEach(({ fn }) => fn(data));
  }
}
