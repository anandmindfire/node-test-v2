export async function loadUser(id: string | number) {
  const response = await fetch(`http://localhost:4004/users/${id}`);
  if (!response.ok) {
    throw new Error(`User lookup failed with status ${response.status}`);
  }

  return response.json() as Promise<unknown>;
}

