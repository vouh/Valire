# Valire Group

Luxury parent-company site for Kelmon Fashion, Spectre Tech Limited, and coming ventures.

Built with **Next.js**, **TypeScript**, and **Tailwind CSS**.

## Develop

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Auth (Supabase)

1. Create a project at [supabase.com](https://supabase.com)
2. Copy **Project URL** and **anon public** key into `.env.local`
3. In Supabase → Authentication → URL Configuration, set:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback`
4. Enable Email provider (Auth → Providers)

Routes:
- `/login` — sign in
- `/signup` — disabled; accounts are provisioned by a super admin
- `/admin/forgot-password` — staff password reset (single screen; Resend when configured)
- `/account` — protected (requires session)
- `/admin` — admin dashboard (companies, accounts, resets)
- `/admin/setup` — one-time setup for the configured initial super admin
- `/auth/callback` — email confirmation / OAuth callback
- `/auth/signout` — sign out

### Admin bootstrap
1. Apply `supabase/schema.sql` in the Supabase SQL editor. This creates the profile image bucket and restricts auth account creation to provisioned accounts.
2. Set `INITIAL_SUPER_ADMIN_EMAIL` in `.env.local` to the authorized first super admin account email.
3. Sign in with that account and open `/admin/setup` to claim initial super admin access. Existing admin profiles are upgraded to super admin by the schema migration.
4. Use `/admin/settings` to create user/admin accounts. Account creation requires `RESEND_API_KEY`, a temporary password, and a profile image. The recipient receives their sign-in details and must set a new password at first sign-in.

### Resend
Add `RESEND_API_KEY` (and optional `RESEND_FROM_EMAIL`) to `.env.local`. Password reset can fall back to Supabase Auth email; new account creation requires Resend so the temporary credentials reach the user.

## Build

```bash
npm run build
npm start
```

## Structure

- `app/` — App Router pages (Home, About, Companies, Coming Soon, Contact)
- `components/` — Header, Footer, Reveal, forms
- `public/` — logos, favicons, imagery
- `design.md` — brand colors, fonts, logo rules
