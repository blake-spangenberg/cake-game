/**
 * Resolves just after the `count`th next frame is drawn, so work awaiting it lands between frames
 * rather than stacking onto one. A page drawing no frames resolves without them, after at most
 * `MAX_FRAME_WAIT_MS` each, so loading a round in a background tab or a covered window still
 * finishes in time.
 */
export async function waitFrames(count: number): Promise<void> {
  for (let i = 0; i < count; i += 1) await waitFrame();
}

/** A page can read visible yet draw no frames, as a covered window or a sleeping display may. */
const MAX_FRAME_WAIT_MS = 250;

function waitFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (document.hidden) {
      resolve();
      return;
    }
    const finish = () => {
      clearTimeout(timeout);
      document.removeEventListener("visibilitychange", finish);
      resolve();
    };
    const timeout = setTimeout(finish, MAX_FRAME_WAIT_MS);
    document.addEventListener("visibilitychange", finish, { once: true });
    requestAnimationFrame(() => setTimeout(finish, 0));
  });
}
