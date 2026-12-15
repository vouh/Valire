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
- `/signup` — create account
- `/account` — protected (requires session)
- `/auth/callback` — email confirmation / OAuth callback
- `/auth/signout` — sign out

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
