import { api } from "../api";
import type { UpdateUser } from "@server/schemas/accounts";


export async function listUsersFn() {
  const res = await api.auth.users.$get()
  const data = await res.json();
  return data;
}
export type ListUsersResponse = Awaited<ReturnType<typeof listUsersFn>>;
export type ListUsersResponseItem = ListUsersResponse["users"][number];

export async function updateUserFn({ id, user }: { id: string, user: UpdateUser }) {
  const res = await api.auth.users[":id{[a-zA-Z0-9]+}"].$put({
    param: { id },
    json: user,
  })
  const data = await res.json();
  return data;
}

export async function resetPasswordFn({ userId, newPassword }: { userId: string, newPassword: string }) {
  const res = await api.auth["reset-password"].$post({
    json: {
      userId,
      newPassword
    }
  })
  const data = await res.json();
  return data;
}
