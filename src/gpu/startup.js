// Limit the work we hand to the browser. GPU work already handed off may
// outlive a stop or timeout. Check elapsed time too, in case a browser task
// held up the timer itself. Each checkpoint is a boundary between jobs.
export async function guardedStartup(work, {
  report, drain, page = document, now = () => performance.now(),
  stepMs = 10000, totalMs = 60000,
}) {
  const controller = new AbortController();
  const { signal } = controller;
  const end = now() + totalMs;
  let timer, deadline, stage = 'Starting';
  const stop = (error) => controller.abort(error);
  const cancelled = new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });
  const timeout = () => stop(new Error('Loading took too long during ' + stage + '.'));
  function arm(limit = stepMs) {
    clearTimeout(timer);
    deadline = Math.min(end, now() + limit);
    timer = setTimeout(timeout, deadline - now());
  }
  function check() {
    if (now() >= deadline) timeout();
    signal.throwIfAborted();
  }
  async function checkpoint(name, waitForGPU = false) {
    check();
    stage = name;
    report(name);
    arm();
    if (waitForGPU) {
      await drain();
      check();
    }
    // Give the browser a turn for input and paint, even on a warm cache.
    await new Promise((resume) => setTimeout(resume, 4));
    check();
    while (page.hidden) {
      arm(totalMs);
      const visible = new Promise((resume) => page.addEventListener('visibilitychange', resume, { once: true, signal }));
      await Promise.race([visible, cancelled]);
      check();
    }
    arm();
  }
  try {
    arm();
    const result = await Promise.race([cancelled, work({ signal, check, checkpoint, stop })]);
    check();
    return result;
  } catch (error) {
    stop(error);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
