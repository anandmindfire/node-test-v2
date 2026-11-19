// Scenario 4: TypeScript type safety disappears at runtime
// Difficulty: Hard · Type system

export interface User {
  id: number;
  name: string;
}

function parseUser(payload: unknown): User {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("id" in payload) ||
    typeof payload.id !== "number" ||
    !Number.isFinite(payload.id) ||
    !("name" in payload) ||
    typeof payload.name !== "string"
  ) {
    throw new TypeError("Invalid user payload");
  }

  return { id: payload.id, name: payload.name };
}

export function runTypeSafetyScenario() {
  const payload: unknown = JSON.parse('{"id":"101","name":null}');
  const user = parseUser(payload);
  console.log(user.id.toFixed(2));
  console.log(user.name.toUpperCase());
  return user;
}

if (require.main === module) {
  try {
    runTypeSafetyScenario();
  } catch (error) {
    console.error("Runtime error caught:", error);
  }
}

