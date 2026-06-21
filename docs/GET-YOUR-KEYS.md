# Getting your keys

Work top to bottom. Paste each value into `.env.local` (in the project root) on the
matching line. **Don't paste secrets into chat** — they live in this file only.

> After you save `.env.local`, tell Claude **"done"** and it'll run the migration,
> wire auth, and test. The dev server picks up new keys on restart (Claude handles that).

---

## 1. Supabase — auth + database (do this first)

This one unblocks everything (real login **and** payments).

1. Go to **https://supabase.com** → **Sign in** (GitHub login is easiest).
2. Click **New project**.
   - **Name:** `origyn`
   - **Database Password:** click *Generate a password* and **copy it somewhere safe** — you need it in step 6.
   - **Region:** pick the one closest to you.
   - Click **Create new project**. Wait ~2 minutes for it to finish setting up.
3. In the left sidebar click the **gear icon (Project Settings)** → **API**.
4. Copy **Project URL** → paste into `NEXT_PUBLIC_SUPABASE_URL`.
5. Under **Project API keys**:
   - Copy the **`anon` / `public`** key → paste into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Click **Reveal** on the **`service_role`** key → copy → paste into `SUPABASE_SERVICE_ROLE_KEY`.
     *(This one is powerful — keep it secret.)*
6. Still in **Project Settings**, click **Database** → scroll to **Connection string**:
   - Choose the **URI** tab.
   - In the connection-type dropdown pick **Session pooler** (works on home wifi + migrations).
   - Copy the string. It looks like:
     `postgresql://postgres.abcd:[YOUR-PASSWORD]@aws-0-xx.pooler.supabase.com:5432/postgres`
   - **Replace `[YOUR-PASSWORD]`** with the database password from step 2.
   - Paste the finished string into `DATABASE_URL`.

✅ That's the 4 Supabase values. Save `.env.local` and you can say **done** here —
Stripe and AI can come later.

---

## 2. Stripe — payments (when we build billing)

Everything here is **Test mode**, which is 100% free (no real charges, test card
`4242 4242 4242 4242`). We flip to live keys only when you're ready to charge real money.

1. Go to **https://stripe.com** → **Sign up** (or sign in).
2. Top-right, make sure the **Test mode** toggle is **ON**.
3. Left sidebar → **Developers** → **API keys**.
4. Copy the **Publishable key** (`pk_test_…`) → paste into `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
5. Click **Reveal test key** on the **Secret key** (`sk_test_…`) → copy → paste into `STRIPE_SECRET_KEY`.
6. Leave `STRIPE_WEBHOOK_SECRET` **blank for now** — Claude generates it when wiring the
   webhook (using the Stripe CLI, which prints a `whsec_…`).

> You do **not** need to create products or prices by hand — Claude creates them from
> `lib/billing/plans.ts` using your secret key.

---

## 3. AI — real plan + chat edits (optional, later)

The editor already works for free via the built-in simulator. Do this only when you
want real AI. Cheapest/free options:

- **Anthropic Claude:** https://console.anthropic.com → **Settings → API keys → Create Key**
  → paste into `ANTHROPIC_API_KEY` and uncomment `AI_PROVIDER=anthropic`. New accounts
  usually get trial credit; Haiku is very cheap.
- **OpenAI:** https://platform.openai.com → **API keys → Create** → `OPENAI_API_KEY`,
  set `AI_PROVIDER=openai`.
- **Free for testing:** Google **AI Studio** (aistudio.google.com) and **Groq**
  (console.groq.com) both have generous free tiers — tell Claude and it'll wire either
  one into the same provider abstraction.

---

## Where the file is

`C:\Users\pappu\Origyn\.env.local`

Open it in any editor (VS Code, Notepad), paste, save. It's already gitignored so it
never gets committed.
