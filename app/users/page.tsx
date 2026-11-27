import { Suspense } from "react";
import { UserForm, UserList } from "@/features/users";

export default function UsersPage() {
  return (
    <main className="mx-auto max-w-xl space-y-6 p-8">
      <UserForm />
      <Suspense fallback={<p className="text-sm text-gray-500">Loading users…</p>}>
        <UserList />
      </Suspense>
    </main>
  );
}
