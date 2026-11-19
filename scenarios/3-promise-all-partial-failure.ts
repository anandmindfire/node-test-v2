// Scenario 3: Promise.all silently creates partial failure
// Difficulty: Hard · Promise handling

import axios from "axios";

export async function fetchUser(id: number | string) {
  const response = await axios.get(`http://localhost:4004/users/${id}`);
  return response.data;
}

export async function processUsers() {
  const outcomes = await Promise.allSettled([
    fetchUser(1),
    fetchUser(2),
    fetchUser(3),
  ]);

  const users: unknown[] = [];
  const failures: { index: number; reason: unknown }[] = [];

  outcomes.forEach((outcome, index) => {
    if (outcome.status === "fulfilled") {
      users.push(outcome.value);
    } else {
      failures.push({ index, reason: outcome.reason });
    }
  });

  if (failures.length > 0) {
    throw new AggregateError(
      failures.map(({ reason }) => reason),
      `${failures.length} user request(s) failed; ${users.length} succeeded`
    );
  }

  return users;
}

if (require.main === module) {
  processUsers().catch(console.error);
}

