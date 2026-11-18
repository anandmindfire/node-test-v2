// Scenario 1: Async race condition — stale API response
// Difficulty: Hard · Concurrency

let user: unknown = null;
let latestRequestId = 0;
let activeRequest: AbortController | undefined;

export async function loadUser(id: string | number) {
  const requestId = ++latestRequestId;
  activeRequest?.abort();

  const controller = new AbortController();
  activeRequest = controller;

  try {
    const response = await fetch(`http://localhost:4004/users/${id}`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`User lookup failed with status ${response.status}`);
    }

    const result: unknown = await response.json();
    if (requestId !== latestRequestId) {
      return null;
    }

    user = result;
    return user;
  } catch (error) {
    if (controller.signal.aborted || requestId !== latestRequestId) {
      return null;
    }
    throw error;
  } finally {
    if (activeRequest === controller) {
      activeRequest = undefined;
    }
  }
}

export function getCurrentUser() {
  return user;
}

if (require.main === module) {
  void Promise.all([loadUser(1), loadUser(2)]).catch(console.error);
}

