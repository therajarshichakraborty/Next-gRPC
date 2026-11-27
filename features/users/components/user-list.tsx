import { connection } from "next/server";
import { usersClient } from "../users.client";

export async function UserList() {
  await connection();
  const { users } = await usersClient.list({ limit: 50 });

  return (
    <ul className="space-y-2">
      {users.map((u) => (
        <li key={u.id} className="rounded border p-3">
          <p className="font-medium">{u.name}</p>
          <p className="text-sm text-gray-500">{u.email}</p>
        </li>
      ))}
    </ul>
  );
}
