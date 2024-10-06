type MiddlewareFn = (event: string, data: unknown, next: () => void) => void;

export class MiddlewareEmitter {
  private _middlewares: MiddlewareFn[] = [];
  private _listeners: Map<string, Function[]> = new Map();

  use(fn: MiddlewareFn): this {
    this._middlewares.push(fn); return this;
  }

  on(event: string, listener: Function): this {
    (this._listeners.get(event) ?? this._listeners.set(event, []).get(event)!).push(listener);
    return this;
  }

  emit(event: string, data?: unknown): void {
    let i = 0;
    const fns = this._middlewares;
    const run = () => {
      if (i < fns.length) fns[i++](event, data, run);
      else this._listeners.get(event)?.forEach(fn => fn(data));
    };
    run();
  }
}
