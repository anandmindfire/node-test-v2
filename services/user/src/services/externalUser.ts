import { z } from "zod";

const externalUserSchema = z.object({
  id: z.number(),
  name: z.string(),
});

export interface User {
  id: number;
  name: string;
}

export function parseAndFormatExternalUser(
  rawJson: string = '{"id":"101","name":null}'
): User {
  let payload: unknown;
  try {
    payload = JSON.parse(rawJson);
  } catch {
    throw new Error("External user payload is not valid JSON");
  }

  const parsedUser = externalUserSchema.safeParse(payload);
  if (!parsedUser.success) {
    throw new Error("External user payload has an invalid shape");
  }

  const user = parsedUser.data;
  console.log(user.id.toFixed(2));
  console.log(user.name.toUpperCase());
  return user;
}

