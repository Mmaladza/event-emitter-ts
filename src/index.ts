type Listener<T> = T extends void ? () => void | Promise<void>
                                  : (event: T) => void | Promise<void>;
type EventMap = Record<string, any>;

export class EventEmitter<Events extends EventMap> {
  private _listeners: Map<string, Set<Function>> = new Map();
  private _once:      Map<string, Set<Function>> = new Map();
  private _wildcards: Set<Function>              = new Set();

  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    const key = String(event);
    if (!this._listeners.has(key)) this._listeners.set(key, new Set());
    this._listeners.get(key)!.add(listener as Function);
    return this;
  }

  once<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    const key = String(event);
    if (!this._once.has(key)) this._once.set(key, new Set());
    this._once.get(key)!.add(listener as Function);
    return this;
  }

  onAny(listener: (event: string, data: unknown) => void): this {
    this._wildcards.add(listener); return this;
  }

  off<K extends keyof Events>(event: K, listener: Function): this {
    const key = String(event);
    this._listeners.get(key)?.delete(listener);
    this._once.get(key)?.delete(listener);
    return this;
  }

  emit<K extends keyof Events>(event: K, ...args: Events[K] extends void ? [] : [Events[K]]): boolean {
    const key = String(event);
    let fired = false;
    this._listeners.get(key)?.forEach(fn => { fn(...args); fired = true; });
    this._once.get(key)?.forEach(fn => { fn(...args); fired = true; });
    this._once.delete(key);
    this._wildcards.forEach(fn => fn(key, args[0]));
    return fired;
  }

  async emitAsync<K extends keyof Events>(event: K, ...args: Events[K] extends void ? [] : [Events[K]]): Promise<boolean> {
    const key = String(event);
    const fns = [
      ...(this._listeners.get(key) ?? []),
      ...(this._once.get(key) ?? []),
    ];
    this._once.delete(key);
    await Promise.all(fns.map(fn => fn(...args)));
    this._wildcards.forEach(fn => fn(key, args[0]));
    return fns.length > 0;
  }

  removeAllListeners<K extends keyof Events>(event?: K): this {
    if (event) { const k = String(event); this._listeners.delete(k); this._once.delete(k); }
    else { this._listeners.clear(); this._once.clear(); this._wildcards.clear(); }
    return this;
  }

  listenerCount<K extends keyof Events>(event: K): number {
    const k = String(event);
    return (this._listeners.get(k)?.size ?? 0) + (this._once.get(k)?.size ?? 0);
  }

  eventNames(): string[] {
    return [...new Set([...this._listeners.keys(), ...this._once.keys()])];
  }
}
