export interface HlcTimestamp {
  wallMs: number;
  logical: number;
  node: string;
}

export class HybridLogicalClock {
  private lastWall = 0;
  private lastLogical = 0;

  constructor(private nodeId: string) {}

  now(physicalMs: number): HlcTimestamp {
    const wall = Math.max(physicalMs, this.lastWall);
    if (wall === this.lastWall) {
      this.lastLogical += 1;
    } else {
      this.lastWall = wall;
      this.lastLogical = 0;
    }
    return { wallMs: this.lastWall, logical: this.lastLogical, node: this.nodeId };
  }

  update(remote: HlcTimestamp, physicalMs: number): HlcTimestamp {
    const wall = Math.max(physicalMs, this.lastWall, remote.wallMs);
    if (wall === this.lastWall && wall === remote.wallMs) {
      this.lastLogical = Math.max(this.lastLogical, remote.logical) + 1;
    } else if (wall === this.lastWall) {
      this.lastLogical += 1;
    } else if (wall === remote.wallMs) {
      this.lastLogical = remote.logical + 1;
    } else {
      this.lastLogical = 0;
    }
    this.lastWall = wall;
    return { wallMs: this.lastWall, logical: this.lastLogical, node: this.nodeId };
  }

  current(): HlcTimestamp {
    return { wallMs: this.lastWall, logical: this.lastLogical, node: this.nodeId };
  }
}

export function compareHlc(a: HlcTimestamp, b: HlcTimestamp): -1 | 0 | 1 {
  if (a.wallMs !== b.wallMs) return a.wallMs < b.wallMs ? -1 : 1;
  if (a.logical !== b.logical) return a.logical < b.logical ? -1 : 1;
  if (a.node === b.node) return 0;
  return a.node < b.node ? -1 : 1;
}

export function formatHlc(ts: HlcTimestamp): string {
  return `${String(ts.wallMs).padStart(16, '0')}.${String(ts.logical).padStart(6, '0')}.${ts.node}`;
}

export function parseHlc(text: string): HlcTimestamp {
  const match = /^(\d+)\.(\d+)\.([^.]+)$/.exec(text.trim());
  if (!match) throw new Error(`invalid HLC timestamp: ${text}`);
  return { wallMs: Number(match[1]), logical: Number(match[2]), node: match[3]! };
}
