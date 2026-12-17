/**
 * Plays a folder of stills like film, at any speed and in both directions.
 *
 * Files arrive coarse-to-fine (every 16th, then 8th, …) so the whole film is scrubbable
 * after the first few, then sharpens. Only frames near the playhead stay decoded.
 */
type Options = { count: number; url: (index: number) => string; loop?: boolean; reach?: number; anchorEvery?: number; onFrame?: () => void };

export class FrameSequence {
  private blobs = new Map<number, Blob>();
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  private abort = new AbortController();
  private started = false;
  private head = 0;
  private readonly reach: number;
  private readonly anchorEvery: number;

  constructor(private options: Options) {
    this.reach = options.reach ?? 10;
    this.anchorEvery = options.anchorEvery ?? 12;
  }

  async load() {
    if (this.started) return;
    this.started = true;
    const { count, url } = this.options;
    const order: number[] = [];
    const listed = new Set<number>();
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < count; i += step) if (!listed.has(i)) { listed.add(i); order.push(i); }
    const worker = async () => {
      for (let i = order.shift(); i !== undefined; i = order.shift()) {
        try {
          const response = await fetch(url(i), { signal: this.abort.signal });
          if (!response.ok) continue;
          this.blobs.set(i, await response.blob());
          if (this.keep(i)) this.decode(i);
        } catch {
          if (this.abort.signal.aborted) return;
        }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  }

  private distance(i: number) {
    const gap = Math.abs(i - this.head);
    return this.options.loop ? Math.min(gap, this.options.count - gap) : gap;
  }

  private keep(i: number) {
    return i % this.anchorEvery === 0 || this.distance(i) <= this.reach;
  }

  private async decode(i: number) {
    const blob = this.blobs.get(i);
    if (!blob || this.bitmaps.has(i) || this.decoding.has(i)) return;
    this.decoding.add(i);
    try {
      const bitmap = await createImageBitmap(blob);
      if (this.abort.signal.aborted || !this.keep(i)) bitmap.close();
      else { this.bitmaps.set(i, bitmap); this.options.onFrame?.(); }
    } catch { /* a broken frame is skipped; its neighbour is drawn instead */ }
    this.decoding.delete(i);
  }

  /** Move the playhead: decode what is close, release what is not. */
  seek(position: number) {
    const next = Math.round(position);
    if (next === this.head && this.bitmaps.size > this.reach) return;
    this.head = next;
    const { count, loop } = this.options;
    for (let d = 0; d <= this.reach; d++) for (const i of [next + d, next - d]) {
      const index = loop ? (i + count) % count : i;
      if (index >= 0 && index < count) this.decode(index);
    }
    for (const [i, bitmap] of this.bitmaps) if (!this.keep(i)) { bitmap.close(); this.bitmaps.delete(i); }
  }

  /** The decoded frame at, or nearest to, an index. */
  nearest(index: number) {
    const { count, loop } = this.options;
    for (let d = 0; d < count; d++) for (const i of [index - d, index + d]) {
      const hit = this.bitmaps.get(loop ? (i + count) % count : i);
      if (hit) return hit;
    }
    return null;
  }

  exact(index: number) {
    const { count, loop } = this.options;
    return this.bitmaps.get(loop ? (index + count) % count : index) ?? null;
  }

  destroy() {
    this.abort.abort();
    this.bitmaps.forEach((b) => b.close());
    this.bitmaps.clear();
    this.blobs.clear();
  }
}
