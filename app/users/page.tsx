import { Suspense } from "react";
import { connection } from "next/server";
import { users } from "@/lib/grpc-client";
import { createUserAction } from "@/app/actions/user";

async function UserList() {
  await connection(); // render at request time — gRPC server isn't running at build time
  const { users: list } = await users.list({ limit: 50 });

  return (
    <ul className="space-y-2">
      {list.map((u) => (
        <li key={u.id} className="border rounded p-3">
          <p className="font-medium">{u.name}</p>
          <p className="text-sm text-gray-500">{u.email}</p>
        </li>
      ))}
    </ul>
  );
}

export default function UsersPage() {
  return (
    <main className="mx-auto max-w-xl p-8 space-y-6">
      <form action={createUserAction} className="flex gap-2">
        <input name="name" placeholder="Name" className="border px-3 py-2 rounded" required />
        <input name="email" type="email" placeholder="Email" className="border px-3 py-2 rounded" required />
        <button className="bg-black text-white px-4 py-2 rounded">Add</button>
      </form>

      <Suspense fallback={<p className="text-sm text-gray-500">Loading users…</p>}>
        <UserList />
      </Suspense>
    </main>
  );
}
