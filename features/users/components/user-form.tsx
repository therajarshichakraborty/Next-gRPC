import { createUserAction } from "../users.actions";

export function UserForm() {
  return (
    <form action={createUserAction} className="flex gap-2">
      <input name="name" placeholder="Name" className="rounded border px-3 py-2" required />
      <input
        name="email"
        type="email"
        placeholder="Email"
        className="rounded border px-3 py-2"
        required
      />
      <button className="rounded bg-black px-4 py-2 text-white">Add</button>
    </form>
  );
}
