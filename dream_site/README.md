# Dream Properties (Django) with Broker Desk

Public website plus a private **Broker Desk**: a dashboard, a lead pipeline and property management.

## Run it on your computer
```bash
python -m venv venv
source venv/bin/activate             
pip install -r requirements.txt
python manage.py makemigrations properties
python manage.py migrate
python manage.py createsuperuser      
python manage.py seed_demo           
python manage.py seed_leads         
python manage.py test                
python manage.py runserver
```
- Website: http://127.0.0.1:8000/
- Broker Desk: http://127.0.0.1:8000/desk/login/ (the path is configurable, see below)
- Demo data is only for trying things out. Remove it with `python manage.py seed_leads --clear`.

## The private login URL
The desk lives under a path only you know. `/admin/` does not exist (it returns 404).
In production you **must** set it, and the app refuses to start without it:
```bash
python -c "import secrets; print('broker-' + secrets.token_urlsafe(6))"   # e.g. broker-k3x9q2ab
export DJANGO_ADMIN_URL=broker-k3x9q2ab
```
Then sign in at `https://yourdomain.com/broker-k3x9q2ab/login/`. The raw data admin is at `/broker-k3x9q2ab/manage/`.
A secret path is one layer, not the only one. The protections below do the real work.

## Security built in
- Username and password sign-in only for staff accounts. Wrong passwords and non-staff accounts get the same message.
- 5 failed sign-ins from one address lock sign-in for 15 minutes.
- Sessions last 8 hours, are HttpOnly, SameSite, and Secure (HTTPS only) when DEBUG is off.
- All changes need a signed-in staff user and a CSRF token. Sign-out is POST only.
- Everything under the private path is sent with no-store, noindex and a strict Content-Security-Policy.
- Only the owner (superuser) can tick **Verified** on a listing.
- Website forms: phone numbers are validated, a hidden spam field is checked, and submissions are rate limited.
- Visitor tracking stores a random ID and the action only. No names or phone numbers.

Do these too: use HTTPS only, use a long unique password (change it in Account), back up `db.sqlite3` and `media/`,
and keep Django updated. For two-step login add `django-otp` later.

**Behind a proxy or host like Render/Railway:** set `DJANGO_TRUST_PROXY=1` (only if exactly one proxy is in front),
otherwise every visitor looks like the same address and the lockout and rate limits would hit everyone.

## Using the Broker Desk
**Overview** (7, 30 or 90 days): new leads (vs the previous period), win rate, average time to first reply, listing views,
leads over time, pipeline, **most wanted properties**, who is asking (Buy/Rent/Sell/Invest), leads by area, lead sources,
follow-ups due, latest leads. A banner shows leads still waiting for a first reply.

*Interest score* for a property = views x1 + shortlists x3 + WhatsApp/visit taps x5 + leads x10 (last N days).
It shows which properties people actually care about, and how many turn into real leads.

**Leads**: a board you drag between New, Contacted, Site visit, Negotiation, Won, Lost (or use the menu on a card; there is also a table view with search and filters).
Open a lead to call, WhatsApp, add notes, set a follow-up, link a property and move its stage. Every change is logged.
Someone who enquires again within 14 days is added to their open lead instead of creating a duplicate.

**Properties**: add and edit with live price check, several photos at once (drop or choose, pick the cover), Live and Featured switches,
and each listing's views, saves, WhatsApp taps and leads for the last 30 days.
Rules enforced: homes need 1+ BHK, plots/shops/offices 0 BHK, floor cannot exceed total floors, and price versus area is sanity-checked.

## Adding leads by hand and importing them
Not every enquiry comes from the website. **Leads > Add lead** records calls, walk-ins, 99acres, MagicBricks, Housing.com, Instagram, Facebook and referrals,
with the property, budget, the date they really contacted you, and a follow-up date. Tick "I have already spoken to them" to put them straight into Contacted.
If the mobile number is already an open lead (last 14 days), the desk adds a note to that lead instead of creating a duplicate.

**Leads > Import CSV** takes a spreadsheet exported as CSV (a Name and a Phone column are needed; Email, Interest, Source, Property, Budget, Notes, Date and Status are optional and
column names are matched loosely). You always see a **preview first**: how many rows are ready, which are skipped and why (bad phone, missing name, future date,
duplicate in the file, already in your pipeline). Nothing is saved until you press Import. Imported leads keep their real date, and their reminder clock starts on import day so old leads do not flood your queue.
A "Sample CSV" button shows the format.

**Lost reasons:** moving a lead to Lost (drag it, use its menu, or the lead page) asks why: price, bought elsewhere, no response, not serious, budget, wrong area, postponed, other.
The Overview then shows **Why deals are lost** and a **Lead sources** table with the win rate of each source.
Average response time counts only website leads, because the time on hand-entered or imported leads is when you typed them, not when they arrived.

## Reminders: nudging buyers and sellers at the right time
Open **Reminders** (or the Nudge queue on the Overview). Each stage tab (New, Contacted, Site visit, Negotiation) lists only the leads
that have been silent longer than that stage's gap, most overdue first. Filter by Everyone / Buyers / Sellers and by interest.
- **Who is "due":** an open lead whose last contact (or arrival, if never contacted) is older than the stage gap, who has not hit that stage's message limit,
  is not snoozed, and has not been marked "do not contact". Defaults: New 4 hours (max 2), Contacted 3 days (max 3), Site visit 2 days (max 3), Negotiation 2 days (max 4).
  Change them under **Rules and wording**.
- **Follow-up dates win:** a date you set always makes the lead due, even past the limit.
- **Moving a lead to another stage restarts its clock and message count.** A repeat enquiry makes the lead due again straight away.
- **Wording:** buyers/tenants/investors and sellers get different messages per stage. Edit them under Rules and wording; {name}, {property}, {locality} and {broker} are filled in.
  You can also edit any single message before sending.
- **Sending:** *WhatsApp* opens WhatsApp with the message ready (you press send, and the desk records it). *Send next on WhatsApp* walks the queue one tap at a time.
  *Email* sends from the server and records it only if it really went. Every message appears in the lead's activity log.
- WhatsApp cannot be sent automatically without the WhatsApp Business API, so each message is one tap by you. That also keeps you in control of what goes out.
- Only message people who contacted you. "Do not contact" removes someone from every queue. Mornings (9 am to 9 pm) are suggested; outside that a warning shows.

**Email setup** (otherwise emails print to the server console, as a test mode):
```
DJANGO_EMAIL_HOST=smtp.gmail.com
DJANGO_EMAIL_PORT=587
DJANGO_EMAIL_USER=you@gmail.com
DJANGO_EMAIL_PASSWORD=<app password>
DJANGO_FROM_EMAIL="Dream Properties <you@gmail.com>"
```

## What gets counted
Opening a listing (view), tapping the heart (shortlist), tapping WhatsApp or Book visit buttons, and the call-back form on each property
(creates a lead tied to that property). Views and shortlists are counted once per visitor per 30 minutes.

## Going live (not GitHub Pages: Django needs a server)
```
DJANGO_DEBUG=0
DJANGO_SECRET_KEY=<long random string>
DJANGO_ALLOWED_HOSTS=yourdomain.com
DJANGO_CSRF_TRUSTED_ORIGINS=https://yourdomain.com
DJANGO_ADMIN_URL=<your private path>
DJANGO_TRUST_PROXY=1        # only behind exactly one proxy
```
Then `python manage.py collectstatic --noinput` and run `gunicorn config.wsgi`.
Uploaded photos live in `media/`. With DEBUG off Django does not serve them, so serve `/media/` from your web server or a
persistent disk. If you move photos to a CDN, add its address to `img-src` in `desk/middleware.py`.
The default database is SQLite; use PostgreSQL for heavier traffic. Lead data is personal data: protect backups.

## Not included yet
Two-step login, email/WhatsApp alerts for new leads, a per-property shareable page, CSV export/import, thumbnails.
