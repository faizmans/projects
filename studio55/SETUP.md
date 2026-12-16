# Studio55 by Saniya Khan: setup guide

## What is in this folder
| File | Purpose |
|---|---|
| index.html, style.css, app.js, hero.js | Customer storefront |
| links.html, links.js | Instagram bio links page |
| studio-s55x9k.html, admin.css, admin.js | Private owner dashboard |
| config.js | The only file you edit (brand, WhatsApp, UPI, Supabase keys) |
| supabase.sql | Database, security rules and storage bucket |
| manifest.json, manifest-s55x9k.json, favicon.svg | App install and icon |
| .github/workflows/supabase-keepalive.yml | Pings Supabase every 4 days so the free plan never pauses |

## Step 1. Create the Supabase project
1. Go to supabase.com, sign in, click **New project**, name it `studio55`, choose a region close to India (Mumbai or Singapore), set a database password and create it.
2. Wait about two minutes until the project is ready.

## Step 2. Run the database setup
1. Left menu: **SQL Editor** > **New query**.
2. Open `supabase.sql`, copy everything, paste it, click **Run**. You should see "Success".
3. Check: **Table Editor** shows a `products` table, and **Storage** shows a public bucket `product-images`.

## Step 3. Create Saniya Khan's login (and close sign-ups)
1. **Authentication** > **Users** > **Add user** > **Create new user**. Enter Saniya Khan's email and a strong password. Tick **Auto Confirm User**.
2. **Authentication** > **Sign In / Providers** (older dashboards: Settings) and turn **Allow new users to sign up** OFF, so nobody else can ever create an account.

## Step 4. Fill in `config.js`
Open **Project Settings** > **API** (or the **Connect** button) and copy:
- **Project URL** goes in `supabaseUrl` (looks like `https://abcd1234.supabase.co`)
- **anon / public key** (long text starting `eyJ`) **or the Publishable key** (starts `sb_publishable_`) goes in `supabaseKey`. Either works.

Never use the `service_role` key anywhere in this site. The anon key is meant to be public; the security rules in step 2 protect the data.

Also set in `config.js`:
- `whatsapp`: country code plus number, digits only, e.g. `919876543210`
- `upiId` and `upiName`: Saniya Khan's UPI ID and the name shown in the payment app
- `instagram`: handle without the @

## Step 5. Test on your computer
The site must be served over http, not opened by double-click.
```
cd studio55
python3 -m http.server 8080
```
Open `http://localhost:8080/studio-s55x9k.html`, sign in, add a dress with photos, then open `http://localhost:8080/` to see it live.

## Step 6. Put it online (free)
Any static host works: Netlify (drag the folder onto app.netlify.com/drop), Cloudflare Pages, Vercel, or GitHub Pages.
- Storefront: `https://your-site/`
- Instagram bio link: `https://your-site/links.html`
- Private studio: `https://your-site/studio-s55x9k.html` (not linked anywhere, `noindex`). On her phone, open it in Safari or Chrome and choose **Add to Home Screen**.

## Step 7. Keep Supabase awake (GitHub Actions)
1. Push the folder to a GitHub repository (keep the `.github` folder).
2. Repo > **Settings** > **Secrets and variables** > **Actions** > add two secrets: `SUPABASE_URL` (the Project URL) and `SUPABASE_ANON_KEY` (the anon key).
3. Repo > **Actions** tab > enable workflows > run **supabase-keepalive** once with **Run workflow** to confirm it passes.
Note: GitHub pauses scheduled workflows after 60 days with no repo activity; open the Actions tab now and then, or make a small commit.

## Troubleshooting
- **Login says "Invalid login credentials"**: the user was not created in step 3, or "Auto Confirm" was not ticked.
- **Collection shows "unavailable"**: wrong `supabaseUrl` or `supabaseKey` in `config.js`, or `supabase.sql` was not run.
- **Save or upload fails**: re-run `supabase.sql` (it fixes the bucket and policies), and make sure you are signed in.
- **Blank page or blocked requests**: the security policy allows `https://*.supabase.co`. If you add a custom Supabase domain, add it to `connect-src`, `img-src` and `media-src` in each HTML file.
- **Shared dress link opens the shop but not the dress**: the dress id must exist; links are `https://your-site/?item=<id>`.
