import { describe, expect, it } from 'vitest';
import { HybridLogicalClock, compareHlc, formatHlc, parseHlc } from '../src/hlc';

describe('hybrid logical clock', () => {
  it('increments logical counter within the same millisecond', () => {
    const clock = new HybridLogicalClock('n1');
    const a = clock.now(1000);
    const b = clock.now(1000);
    const c = clock.now(900);
    expect(a).toEqual({ wallMs: 1000, logical: 0, node: 'n1' });
    expect(b.logical).toBe(1);
    expect(c.wallMs).toBe(1000);
    expect(compareHlc(a, b)).toBe(-1);
  });

  it('merges remote timestamps causally and formats sortable strings', () => {
    const left = new HybridLogicalClock('n1');
    const right = new HybridLogicalClock('n2');
    const sent = right.now(2000);
    const received = left.update(sent, 1500);
    expect(received.wallMs).toBe(2000);
    expect(compareHlc(received, sent)).toBe(1);
    const formatted = formatHlc(received);
    expect(parseHlc(formatted)).toEqual(received);
    expect(formatHlc(left.now(3000)) > formatted).toBe(true);
  });
});
