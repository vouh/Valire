"use client";

export function SignOutButton() {
  return (
    <form action="/auth/signout" method="post">
      <button type="submit" className="btn-ghost w-full sm:w-auto">
        Sign out
      </button>
    </form>
  );
}
