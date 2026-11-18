/** Yield to the event loop so pending I/O and incoming requests can run. */
export function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}

/** Run a bounded number of reconciliation steps without monopolizing the event loop. */
export async function runReconciliation(
  totalItems: number,
  processItem: (index: number) => void | Promise<void>,
  batchSize = 100
): Promise<void> {
  if (!Number.isSafeInteger(totalItems) || totalItems < 0) {
    throw new RangeError("totalItems must be a non-negative safe integer");
  }
  if (!Number.isSafeInteger(batchSize) || batchSize < 1) {
    throw new RangeError("batchSize must be a positive safe integer");
  }

  for (let start = 0; start < totalItems; start += batchSize) {
    const end = Math.min(start + batchSize, totalItems);
    for (let index = start; index < end; index += 1) {
      await processItem(index);
    }

    if (end < totalItems) {
      await yieldToEventLoop();
    }
  }
}

/** Keep the existing route's response contract while yielding before its work. */
export async function triggerStarvation(): Promise<void> {
  await yieldToEventLoop();
}

