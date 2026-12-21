// A slow driver can still finish the current job. Wait for it without
// retrying or starting another job, and let the player stop at any time.
export async function guardedStartup(work, {
  report, drain, yieldAfterDrain, page = document, now = () => performance.now(),
  slowMs = 10000,
}) {
  const controller = new AbortController();
  const { signal } = controller;
  let timer, started = now();
  const stop = (error) => controller.abort(error);
  const cancelled = new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });
  function watch(name) {
    started = now();
    timer = setTimeout(() => {
      timer = undefined;
      report('Still loading · ' + name);
    }, slowMs);
  }
  // If the timer ran, the browser already had a chance to handle input.
  function blocked() {
    clearTimeout(timer);
    return timer !== undefined && now() - started >= slowMs;
  }
  const check = () => signal.throwIfAborted();
  async function checkpoint(name, waitForGPU = false) {
    check();
    let yieldLonger = blocked();
    report(name);
    if (waitForGPU) {
      watch(name);
      await drain();
      check();
      if (blocked()) yieldLonger = true;
      if (timer === undefined) report(name);
    }
    // A synchronous shader or driver call can also block the timer and
    // input. Give Stop and Escape extra time before issuing more work.
    // A completed queue drain already bounds GPU work. Where supported,
    // yield a browser task for input without sleeping after each batch.
    // Keep the original delay between compiles and after a blocked call.
    if (waitForGPU && !yieldLonger && yieldAfterDrain) await yieldAfterDrain();
    else await new Promise((resume) => setTimeout(resume, yieldLonger ? 1000 : 4));
    check();
    while (page.hidden) {
      const visible = new Promise((resume) => page.addEventListener('visibilitychange', resume, { once: true, signal }));
      await Promise.race([visible, cancelled]);
      check();
    }
    watch(name);
  }
  try {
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
