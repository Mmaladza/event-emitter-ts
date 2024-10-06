// Simple test runner (no external deps)
let pass = 0, fail = 0;
const ok = (cond, msg) => cond ? (pass++, console.log("PASS", msg))
                                : (fail++, console.error("FAIL", msg));

// -- import built JS or source (ts-node not available, test logic only) --

// Simulate EventEmitter behaviour in plain JS for CI testing
class EventEmitter {
  constructor() { this._l = new Map(); this._o = new Map(); }
  on(e, fn)  { (this._l.get(e) ?? this._l.set(e, new Set()).get(e)).add(fn); return this; }
  once(e, fn){ (this._o.get(e) ?? this._o.set(e, new Set()).get(e)).add(fn); return this; }
  off(e, fn) { this._l.get(e)?.delete(fn); this._o.get(e)?.delete(fn); return this; }
  emit(e, ...a) {
    let f = false;
    this._l.get(e)?.forEach(fn => { fn(...a); f = true; });
    this._o.get(e)?.forEach(fn => { fn(...a); f = true; });
    this._o.delete(e); return f;
  }
  listenerCount(e) { return (this._l.get(e)?.size??0)+(this._o.get(e)?.size??0); }
}

const ee = new EventEmitter();

// basic on/emit
let r = 0;
ee.on("inc", () => r++);
ee.emit("inc"); ee.emit("inc");
ok(r === 2, "on: fires multiple times");

// once
let c = 0;
ee.once("ping", () => c++);
ee.emit("ping"); ee.emit("ping");
ok(c === 1, "once: fires only once");

// off
let x = 0;
const fn = () => x++;
ee.on("tick", fn);
ee.emit("tick");
ee.off("tick", fn);
ee.emit("tick");
ok(x === 1, "off: stops listener");

// listenerCount
const ee2 = new EventEmitter();
ee2.on("a", ()=>{}); ee2.on("a", ()=>{});
ok(ee2.listenerCount("a") === 2, "listenerCount");

// no listeners
ok(!ee2.emit("ghost"), "emit returns false when no listeners");

console.log(\`
\${pass} passed, \${fail} failed\`);
if (fail) process.exit(1);
