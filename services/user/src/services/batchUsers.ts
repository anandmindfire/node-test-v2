import axios from "axios";

export async function fetchUser(id: string | number) {
  const response = await axios.get(`http://localhost:4004/users/${id}`);
  return response.data;
}

export async function processUsers(ids: (string | number)[] = [1, 2, 3]) {
  const settled = await Promise.allSettled(ids.map((id) => fetchUser(id)));

  return settled.map((result, index) =>
    result.status === "fulfilled"
      ? { id: ids[index], status: "fulfilled" as const, user: result.value }
      : {
          id: ids[index],
          status: "rejected" as const,
          error:
            result.reason instanceof Error
              ? result.reason.message
              : "User lookup failed",
        }
  );
}

