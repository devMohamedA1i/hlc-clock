# rt-hlc-clock

Hybrid Logical Clock generating monotonic causal timestamps that blend physical time with a logical counter. Built with TypeScript for realtime sync, state machines, and presence, it runs locally in the browser and its test suite is fully testable offline.

## Problem

Lamport clocks lose wall-time meaning; wall clocks skew. HLC keeps both: timestamps sort causally and track physical time within clock-skew bounds.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { HybridLogicalClock } from 'rt-hlc-clock';

const clock = new HybridLogicalClock('node-1');
const ts = clock.now(Date.now());
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

`now(physical)` stamps max(physical, lastWall) with logical++ on ties. `update(remote, physical)` merges remote wall/logical causally. Formatting zero-pads wall and logical fields so strings sort like timestamps.

## Usage

```ts
import { HybridLogicalClock, formatHlc } from 'rt-hlc-clock';

console.log(formatHlc(clock.now(Date.now())));
```

## License

Apache-2.0. See [LICENSE](LICENSE).
