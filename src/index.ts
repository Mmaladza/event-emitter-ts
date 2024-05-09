type Listener<T> = T extends void ? () => void : (event: T) => void;
type EventMap = Record<string, any>;

export class EventEmitter<Events extends EventMap> {
  private _listeners: Map<string, Set<Function>> = new Map();
  private _once:      Map<string, Set<Function>> = new Map();

  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    const key = String(event);
    if (!this._listeners.has(key)) this._listeners.set(key, new Set());
    this._listeners.get(key)!.add(listener);
    return this;
  }

  once<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    const key = String(event);
    if (!this._once.has(key)) this._once.set(key, new Set());
    this._once.get(key)!.add(listener);
    return this;
  }

  off<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    const key = String(event);
    this._listeners.get(key)?.delete(listener);
    this._once.get(key)?.delete(listener);
    return this;
  }

  emit<K extends keyof Events>(event: K, ...args: Events[K] extends void ? [] : [Events[K]]): boolean {
    const key      = String(event);
    const regular  = this._listeners.get(key);
    const once     = this._once.get(key);
    let fired = false;
    regular?.forEach(fn => { fn(...args); fired = true; });
    once?.forEach(fn => { fn(...args); fired = true; });
    this._once.delete(key);
    return fired;
  }

  removeAllListeners<K extends keyof Events>(event?: K): this {
    if (event) {
      const key = String(event);
      this._listeners.delete(key);
      this._once.delete(key);
    } else {
      this._listeners.clear();
      this._once.clear();
    }
    return this;
  }

  listenerCount<K extends keyof Events>(event: K): number {
    const key = String(event);
    return (this._listeners.get(key)?.size ?? 0) + (this._once.get(key)?.size ?? 0);
  }
}
