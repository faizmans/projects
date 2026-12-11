"""Reads a broker's lead spreadsheet (CSV). Pure Python, no database, so it is easy to test.
It guesses column names and values, and reports every problem per row instead of failing the whole file."""
import csv
import io
import re
from datetime import date, datetime, timedelta

from .utils import normalize_phone

MAX_ROWS = 2000
ALIASES = {
    "name": ["name", "full name", "customer", "customer name", "contact name", "buyer name", "lead name", "client", "client name"],
    "phone": ["phone", "mobile", "mobile number", "mobile no", "phone number", "contact", "contact number", "whatsapp", "cell"],
    "email": ["email", "e-mail", "email id", "mail"],
    "interest": ["interest", "type", "looking for", "requirement", "enquiry type", "inquiry type", "intent", "need"],
    "source": ["source", "portal", "channel", "lead source", "came from"],
    "property": ["property", "listing", "project", "property title", "property name"],
    "budget": ["budget", "price range"],
    "message": ["message", "notes", "note", "remarks", "comments", "requirements", "details"],
    "date": ["date", "received", "received on", "enquiry date", "inquiry date", "created", "created on", "lead date"],
    "status": ["status", "stage"],
    "lost_reason": ["lost reason", "reason lost", "reason"],
}
SOURCE_WORDS = [("99", "99acres"), ("magic", "magicbricks"), ("housing", "housing"), ("insta", "instagram"), ("face", "facebook"),
                ("walk", "walkin"), ("call", "phone"), ("phone", "phone"), ("refer", "referral"), ("website", "form"), ("web", "form")]
INTEREST_WORDS = [("sell", "Sell"), ("owner", "Sell"), ("rent", "Rent"), ("lease", "Rent"), ("tenant", "Rent"),
                  ("invest", "Invest"), ("buy", "Buy"), ("purchase", "Buy"), ("sale", "Buy")]
STATUS_WORDS = [("negotiat", "negotiation"), ("visit", "visit"), ("contact", "contacted"), ("won", "won"), ("convert", "won"),
                ("lost", "lost"), ("dead", "lost"), ("new", "new"), ("open", "new"), ("fresh", "new")]
LOST_WORDS = [("price", "price"), ("expens", "price"), ("elsewhere", "went_elsewhere"), ("bought", "went_elsewhere"), ("rented", "went_elsewhere"),
              ("respon", "no_response"), ("reach", "no_response"), ("serious", "not_serious"), ("brows", "not_serious"),
              ("budget", "budget"), ("locat", "location"), ("later", "timing"), ("postpone", "timing"), ("timing", "timing")]
DATE_FORMATS = ["%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%d.%m.%Y", "%d %b %Y", "%d %B %Y", "%d/%m/%y", "%d-%m-%y"]

SAMPLE = ("Name,Phone,Email,Interest,Source,Property,Budget,Notes,Date,Status\n"
          "Asha Patel,98250 11111,asha@example.com,Buy,99acres,Skyline 3 BHK,1 Cr,Wants a visit on Saturday,2026-12-01,Contacted\n"
          "Rohan Shah,+91 79840 78909,,Rent,Walk-in,,35000 per month,Needs by January,03/12/2026,New\n")


def _norm(h):
    return re.sub(r"[^a-z0-9 ]", " ", str(h).lower()).strip()


def _find(words, text, default=""):
    t = str(text).lower()
    return next((v for w, v in words if w in t), default)


def parse_date(text):
    t = str(text).strip()
    if not t:
        return None
    if re.match(r"^\d{4}-\d{2}-\d{2}", t):  # Excel often adds a time: 2026-12-10 14:30:00
        t = t[:10]
    for f in DATE_FORMATS:
        try:
            return datetime.strptime(t, f).date()
        except ValueError:
            pass
    raise ValueError(f"Date '{text}' not understood. Use 2026-12-31 or 31/12/2026.")


def decode(data):
    for enc in ("utf-8-sig", "cp1252"):
        try:
            return data.decode(enc)
        except UnicodeDecodeError:
            pass
    raise ValueError("Could not read the file. Save it as CSV (UTF-8) and try again.")


def parse(data, *, default_source="other", default_interest="Buy", today=None):
    """Returns {'rows': [...], 'unmapped': [...], 'columns': {...}}. Each row has 'problems' (empty means importable)."""
    today = today or date.today()
    text = decode(data)
    try:
        dialect = csv.Sniffer().sniff(text[:4096], delimiters=",;\t")
    except csv.Error:
        dialect = csv.excel
    reader = csv.reader(io.StringIO(text), dialect)
    raw = [r for r in reader if any(c.strip() for c in r)]
    if len(raw) < 2:
        raise ValueError("The file has no rows. The first row must be column names.")
    if len(raw) - 1 > MAX_ROWS:
        raise ValueError(f"Too many rows ({len(raw) - 1}). Import {MAX_ROWS} at a time.")
    heads = [_norm(h) for h in raw[0]]
    cols, used = {}, set()
    for key, names in ALIASES.items():
        for i, h in enumerate(heads):
            if i not in used and h in names:
                cols[key] = i
                used.add(i)
                break
    if "name" not in cols or "phone" not in cols:
        raise ValueError("Could not find a Name column and a Phone column. Found: " + ", ".join(h for h in raw[0] if h.strip()))
    unmapped = [raw[0][i] for i in range(len(raw[0])) if i not in used and raw[0][i].strip()]
    seen, rows = set(), []
    for n, r in enumerate(raw[1:], start=2):
        def get(k):
            i = cols.get(k)
            return r[i].strip() if i is not None and i < len(r) else ""
        row = {"n": n, "name": get("name")[:100], "email": get("email")[:254], "budget": get("budget")[:60],
               "message": get("message")[:2000], "property_text": get("property"), "problems": []}
        p = row["problems"]
        if not row["name"]:
            p.append("Name is missing.")
        try:
            row["phone"] = normalize_phone(get("phone"))
        except ValueError:
            row["phone"] = get("phone")
            p.append("Phone is not a valid 10-digit mobile number.")
        if row["email"] and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", row["email"]):
            p.append("Email looks wrong.")
        row["interest"] = _find(INTEREST_WORDS, get("interest"), default_interest) if get("interest") else default_interest
        row["source"] = _find(SOURCE_WORDS, get("source"), default_source) if get("source") else default_source
        row["status"] = _find(STATUS_WORDS, get("status"), "new") if get("status") else "new"
        row["lost_reason"] = _find(LOST_WORDS, get("lost_reason"), "other") if row["status"] == "lost" else ""
        try:
            d = parse_date(get("date"))
        except ValueError as e:
            d = None
            p.append(str(e))
        if d and d > today:
            p.append("Date is in the future.")
        elif d and d < today - timedelta(days=730):
            p.append("Date is more than 2 years ago.")
        row["received"] = (d or today).isoformat()
        if row["phone"] and not p and row["phone"] in seen:
            p.append("Same phone number appears earlier in this file.")
        if not p:
            seen.add(row["phone"])
        rows.append(row)
    return {"rows": rows, "unmapped": unmapped, "columns": {k: raw[0][i] for k, i in cols.items()}}
