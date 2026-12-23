# Rise Real Estate — Setup & Deployment Guide

This guide walks you through connecting **Rise Real Estate** to a live Supabase backend (Postgres, Auth, Google OAuth, Storage, Realtime) and Stripe test mode.

> **Note:** Out of the box in preview mode, Rise Real Estate runs with a fully seeded local data store (60+ global properties across Dubai, Istanbul, London, New York, Paris, Algiers, and Mallorca, 12 agents, 10 top locations, reviews, notifications, and realtime-style messaging) so every screen, filter, Leaflet map, checkout receipt, listing form, and support ticket works immediately.

---

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and click **New Project**.
2. Choose a region close to your users and save the database password.
3. Open **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL` / `VITE_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (keep strictly server-side)

---

## 2. Enable Google OAuth

1. Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials**.
2. Configure the **OAuth consent screen** (External, add your email as a test user).
3. Click **Create Credentials → OAuth client ID → Web application**.
4. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000`
   - Your production domain (e.g. `https://rise-realestate.vercel.app`)
5. Under **Authorized redirect URIs**, add:
   - `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`
   - Your site redirect URL (e.g. `https://rise-realestate.vercel.app/auth/callback`)
6. Copy the generated **Client ID** and **Client Secret**.
7. In Supabase Dashboard → **Authentication → Providers → Google**, toggle **Enable**, paste the Client ID & Secret, and save.
8. Under **Authentication → URL Configuration**, set **Site URL** to your `NEXT_PUBLIC_SITE_URL` and add `/auth/callback` under **Redirect URLs**.

---

## 3. Run the SQL Migration & Seed Script

1. Open **Supabase Dashboard → SQL Editor**.
2. Paste the contents of `supabase/migrations/001_initial_schema.sql` and click **Run**.
   - Creates all tables with UUID keys, indexes, RLS policies on every table, auth signup trigger for `profiles`, rating aggregation triggers for `properties` & `agents`, and Storage buckets (`avatars`, `property-images`).
3. Paste the contents of `supabase/seed.sql` and click **Run**.
   - Seeds 10 top global locations, 12 verified agents, amenities, 60 architectural properties across Dubai, Istanbul, London, New York, Paris, Algiers, and Mallorca, reviews, sample notifications, and conversations.

---

## 4. Configure Stripe (Test Mode)

1. Sign in to [dashboard.stripe.com](https://dashboard.stripe.com) and switch **Test mode** ON.
2. Under **Developers → API keys**, copy:
   - Publishable key (`pk_test_...`) → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - Secret key (`sk_test_...`) → `STRIPE_SECRET_KEY`
3. Create a webhook endpoint pointing to `/api/webhooks/stripe` listening for `checkout.session.completed` and copy `whsec_...` to `STRIPE_WEBHOOK_SECRET`.
4. Never store raw card numbers — tokenize through Stripe Checkout / Elements so only Stripe `payment_method_id`, `brand`, and `last4` persist in `payment_methods`.

---

## 5. Deploy

1. Push the repository to GitHub.
2. Import into Vercel or Cloud Run and set all variables from `.env.example`.
3. Build command: `npm run build` · Output directory: `dist`.
4. Verify the test checklist:
   - [ ] Splash → Onboarding → Google / Email sign-in works
   - [ ] Profile completion wizard saves location, preferences, and payment token
   - [ ] Home displays Featured Estates, Top Locations, and Top Agents from data store
   - [ ] Search & Filter bottom sheet returns matching estates + Leaflet price markers
   - [ ] Property Detail gallery, favorite toggle, reviews, and transaction receipt work
   - [ ] Favorites persist after refresh
   - [ ] Add / Edit / Delete Listing with photo upload & reorder works
   - [ ] Messages thread & Notifications mark-as-read work in realtime
   - [ ] Support tickets submit cleanly with inline validation
   - [ ] PWA installs cleanly on mobile & desktop
