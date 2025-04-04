# event-emitter-ts

Typed EventEmitter for TypeScript with async support, wildcards, middleware and priority listeners.

## Usage

```ts
import { EventEmitter } from './src/index.js';

type Events = {
  login:   { userId: string; ip: string };
  logout:  { userId: string };
  error:   Error;
};

const ee = new EventEmitter<Events>();

// Subscribe
ee.on('login', ({ userId }) => console.log(`User ${userId} logged in`));
ee.once('error', err => console.error(err.message));

// Wildcard — fires on every event
ee.onAny((event, data) => logger.log(event, data));

// Emit
ee.emit('login', { userId: '42', ip: '1.2.3.4' });

// Async emit — awaits all async listeners
await ee.emitAsync('login', { userId: '43', ip: '5.6.7.8' });

// Cleanup
ee.off('login', myHandler);
ee.removeAllListeners();
```

## Middleware

```ts
import { MiddlewareEmitter } from './src/middleware.js';
const me = new MiddlewareEmitter();
me.use((event, data, next) => {
  console.log(`[${event}]`, data);
  next();
});
me.on('click', data => handle(data));
me.emit('click', { x: 10, y: 20 });
```

## Build & Test

```bash
npm run build
npm test
```
