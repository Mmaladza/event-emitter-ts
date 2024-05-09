# event-emitter-ts

Typed EventEmitter for TypeScript.

```ts
import { EventEmitter } from './src';
const ee = new EventEmitter<{ login: { userId: string }; logout: void }>();
ee.on('login', e => console.log(e.userId));
ee.emit('login', { userId: '42' });
```
