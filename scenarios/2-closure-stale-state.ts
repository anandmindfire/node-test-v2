// Scenario 2: Closure and stale state in asynchronous callbacks
// Difficulty: Hard · Closures

let count = 0;

export async function incrementLater(): Promise<number> {
  await new Promise<void>((resolve) => setTimeout(resolve, 1000));

  // Read and write the shared value together, after the async wait.
  // Do not capture count before the wait and later write that stale value.
  count += 1;
  return count;
}

export function getCount() {
  return count;
}

if (require.main === module) {
  void Promise.all([
    incrementLater(),
    incrementLater(),
    incrementLater(),
  ]).then((results) => {
    console.log({ results, finalCount: getCount() });
  });
}

