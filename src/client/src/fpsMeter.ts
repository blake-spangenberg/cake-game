/** The span the readout counts frames over and finds the longest in. */
const WINDOW_MS = 3000;
/** How often the readout's text changes, slow enough to read. */
const REFRESH_MS = 250;

/**
 * A corner readout of the frames drawn per second and the longest time one frame spent working
 * over the past `WINDOW_MS`, both rounded to whole numbers. The work excludes the wait for the
 * next display refresh, so a frame that finishes early does not read as a full interval. Made for
 * `?debug` pages only.
 */
export class FpsMeter {
  private readonly readout = document.createElement("div");
  /** Each drawn frame's start, the interval since the frame before it, and the time it worked, oldest first, within the window. */
  private readonly frames: { startMs: number; intervalMs: number; workMs: number }[] = [];
  private nextRefreshMs = 0;

  constructor() {
    this.readout.id = "fps";
    document.body.append(this.readout);
  }

  /** Counts a frame drawn at `startMs`, `intervalMs` after the one before it, which worked for `workMs`. */
  record(startMs: number, intervalMs: number, workMs: number): void {
    this.frames.push({ startMs, intervalMs, workMs });
    while (this.frames[0].startMs <= startMs - WINDOW_MS) this.frames.shift();
    if (startMs < this.nextRefreshMs) return;
    this.nextRefreshMs = startMs + REFRESH_MS;
    this.readout.textContent = this.formatReadout();
  }

  private formatReadout(): string {
    const intervalsMs = this.frames.map((frame) => frame.intervalMs);
    const spanMs = intervalsMs.reduce((sum, intervalMs) => sum + intervalMs, 0);
    const fps = Math.round((intervalsMs.length * 1000) / spanMs);
    const peakWorkMs = Math.max(...this.frames.map((frame) => frame.workMs));
    return `${fps} fps  peak ${Math.round(peakWorkMs)} ms`;
  }
}
