import json
from datetime import date, timedelta
from urllib.parse import quote

from django.conf import settings
from django.contrib import messages
from django.contrib.auth.decorators import user_passes_test
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.views import LoginView, PasswordChangeView
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.core.paginator import Paginator
from django.db.models import Q
from django.forms import ImageField
from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse_lazy
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.http import require_POST

from properties import cadence, importer, reminders
from properties.ip import client_ip
from properties.leads import add_lead, add_note, find_open_duplicate, set_status
from properties.models import Inquiry, MessageTemplate, Property, PropertyImage, ReminderRule
from . import analytics
from .forms import LeadForm, PropertyForm

LOCK_AFTER = 5  # failed sign-ins per IP before a 15 minute lock

staff_required = user_passes_test(lambda u: u.is_authenticated and u.is_active and u.is_staff, login_url=settings.LOGIN_URL)


# ---------- sign in ----------
class DeskAuthForm(AuthenticationForm):
    error_messages = {"invalid_login": "Incorrect username or password.", "inactive": "This account is disabled."}

    def confirm_login_allowed(self, user):
        super().confirm_login_allowed(user)
        if not user.is_staff:  # same message as a wrong password, so accounts are not revealed
            raise ValidationError(self.error_messages["invalid_login"], code="invalid_login")


class DeskLogin(LoginView):
    template_name = "desk/login.html"
    authentication_form = DeskAuthForm

    def _key(self):
        return f"login:{client_ip(self.request)}"

    def dispatch(self, request, *args, **kwargs):
        if request.user.is_authenticated and request.user.is_staff:
            return redirect("desk:dashboard")
        return super().dispatch(request, *args, **kwargs)

    def post(self, request, *args, **kwargs):
        if cache.get(self._key(), 0) >= LOCK_AFTER:
            form = self.get_form()
            form.add_error(None, "Too many attempts. Please try again in 15 minutes.")
            return self.render_to_response(self.get_context_data(form=form), status=429)
        return super().post(request, *args, **kwargs)

    def form_invalid(self, form):
        cache.set(self._key(), cache.get(self._key(), 0) + 1, 900)
        return super().form_invalid(form)

    def form_valid(self, form):
        cache.delete(self._key())
        return super().form_valid(form)


@method_decorator(staff_required, name="dispatch")
class DeskPassword(PasswordChangeView):
    template_name = "desk/account.html"
    success_url = reverse_lazy("desk:dashboard")

    def form_valid(self, form):
        messages.success(self.request, "Password updated.")
        return super().form_valid(form)

    def get_context_data(self, **kw):
        return super().get_context_data(active="account", **kw)


# ---------- dashboard ----------
@staff_required
def dashboard(request):
    days = int(request.GET.get("range", 30)) if request.GET.get("range") in ("7", "30", "90") else 30
    return render(request, "desk/dashboard.html", {"active": "dash", "days": days, **analytics.dashboard(days)})


# ---------- leads ----------
def _lead_qs(request):
    qs = Inquiry.objects.select_related("property", "property__locality")
    q = request.GET.get("q", "").strip()
    if q:
        qs = qs.filter(Q(name__icontains=q) | Q(phone__icontains=q) | Q(email__icontains=q)
                       | Q(message__icontains=q) | Q(property__title__icontains=q))
    for field in ("interest", "source", "status"):
        v = request.GET.get(field, "")
        if v:
            qs = qs.filter(**{field: v})
    if request.GET.get("prop", "").isdigit():
        qs = qs.filter(property_id=int(request.GET["prop"]))
    if request.GET.get("due"):
        qs = qs.filter(follow_up_on__lte=timezone.localdate()).exclude(status__in=["won", "lost"])
    return qs


@staff_required
def leads(request):
    view = "table" if request.GET.get("view") == "table" else "board"
    qs = _lead_qs(request)
    keep = request.GET.copy()
    keep.pop("page", None)
    keep.pop("view", None)
    ctx = {"active": "leads", "view": view, "total": qs.count(), "keep": keep.urlencode(),
           "statuses": Inquiry.STATUS, "interests": Inquiry.INTEREST, "sources": Inquiry.SOURCE, "today": timezone.localdate(), "lost_reasons": Inquiry.LOST,
           "props": Property.objects.order_by("title").only("id", "title"), "f": request.GET}
    if view == "table":
        ctx["page"] = Paginator(qs.order_by("-created_at"), 25).get_page(request.GET.get("page"))
    else:
        items = list(qs.order_by("-updated_at")[:300])
        ctx["cols"] = [{"key": k, "label": l, "rows": [i for i in items if i.status == k]} for k, l in Inquiry.STATUS]
    return render(request, "desk/leads.html", ctx)


@staff_required
def lead_detail(request, pk):
    lead = get_object_or_404(Inquiry.objects.select_related("property", "property__locality"), pk=pk)
    if request.method == "POST":
        action = request.POST.get("action")
        if action == "note":
            text = request.POST.get("text", "").strip()[:2000]
            if text:
                add_note(lead, text, request.user)
        elif action == "status":
            try:
                set_status(lead, request.POST.get("status", ""), request.user, request.POST.get("reason", ""))
            except ValueError as e:
                messages.error(request, str(e))
        elif action == "followup":
            raw = request.POST.get("days", "")
            if raw == "clear":
                lead.follow_up_on = None
            elif raw.isdigit():
                lead.follow_up_on = timezone.localdate() + timedelta(days=int(raw))
            else:
                try:
                    lead.follow_up_on = date.fromisoformat(request.POST.get("date", ""))
                except ValueError:
                    messages.error(request, "Choose a valid date.")
                    return redirect("desk:lead", pk=pk)
            lead.save(update_fields=["follow_up_on", "updated_at"])
            add_note(lead, "Follow-up cleared" if not lead.follow_up_on else f"Follow-up set for {lead.follow_up_on:%d %b %Y}", request.user, True)
        elif action == "property":
            lead.property = Property.objects.filter(pk=request.POST.get("property") or None).first()
            lead.save(update_fields=["property", "updated_at"])
            add_note(lead, f"Linked property: {lead.property.title if lead.property else 'none'}", request.user, True)
        return redirect("desk:lead", pk=pk)
    due, why, due_at, rule = reminders.lead_state(lead)
    about = lead.property.title if lead.property else "your enquiry"
    msg = f"Hello {lead.name}, this is Dream Properties regarding {about}. Is this a good time to talk?"
    return render(request, "desk/lead.html", {
        "active": "leads", "lead": lead, "notes": lead.notes_log.select_related("author"),
        "statuses": Inquiry.STATUS, "props": Property.objects.order_by("title").only("id", "title"),
        "wa": f"https://wa.me/91{lead.phone}?text={quote(msg)}",
        "lost_reasons": Inquiry.LOST, "can_message": rule is not None, "msg": reminders.message_for(lead, request.user) if rule else "",
        "due": due, "why": why,
    })


@staff_required
@require_POST
def lead_status(request, pk):
    lead = get_object_or_404(Inquiry, pk=pk)
    try:
        data = json.loads(request.body.decode("utf-8")) if request.content_type == "application/json" else request.POST
        changed = set_status(lead, data.get("status", ""), request.user, data.get("reason", "") or "")
    except ValueError as e:
        return JsonResponse({"ok": False, "error": str(e)}, status=400)
    except (UnicodeDecodeError, AttributeError):
        return JsonResponse({"ok": False}, status=400)
    return JsonResponse({"ok": True, "changed": changed, "status": lead.status})


@staff_required
def lead_new(request):
    form = LeadForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        d = form.cleaned_data
        lead, created = add_lead(user=request.user, name=d["name"].strip(), phone=d["phone"], interest=d["interest"], source=d["source"],
                                 prop=d["listing"], email=d["email"], budget=d["budget"], message=d["message"],
                                 follow_up_on=d["follow_up_on"], received_on=d["received_on"], spoke=d["spoke"])
        if created:
            messages.success(request, f"Added {lead.name}.")
        else:
            messages.warning(request, f"{lead.name} is already in your pipeline ({lead.get_status_display()}). We added a note to that lead instead of making a duplicate.")
        if request.POST.get("again") and created:
            return redirect("desk:lead_new")
        return redirect("desk:lead", pk=lead.pk)
    return render(request, "desk/lead_form.html", {"active": "leads", "form": form})


def _match_property(text):
    if not text:
        return None
    return Property.objects.filter(title__iexact=text).first() or Property.objects.filter(title__icontains=text).first()


@staff_required
def lead_import(request):
    ctx = {"active": "leads", "sources": Inquiry.SOURCE, "interests": Inquiry.INTEREST}
    if request.method == "POST":
        action = request.POST.get("action")
        if action == "cancel":
            request.session.pop("lead_import", None)
            return redirect("desk:lead_import")
        if action == "preview":
            upload = request.FILES.get("file")
            if not upload:
                messages.error(request, "Choose a CSV file first.")
            elif upload.size > 2 * 1024 * 1024:
                messages.error(request, "That file is over 2 MB.")
            else:
                src = request.POST.get("source", "other")
                interest = request.POST.get("interest", "Buy")
                try:
                    parsed = importer.parse(upload.read(), default_source=src if src in dict(Inquiry.SOURCE) else "other",
                                            default_interest=interest if interest in dict(Inquiry.INTEREST) else "Buy", today=timezone.localdate())
                except ValueError as e:
                    messages.error(request, str(e))
                else:
                    rows, dup = parsed["rows"], 0
                    for r in rows:
                        if not r["problems"] and find_open_duplicate(r["phone"]):
                            r["problems"].append("Already an open lead in your pipeline (this row is skipped).")
                            dup += 1
                    ok = [r for r in rows if not r["problems"]]
                    for r in ok:
                        p = _match_property(r["property_text"])
                        r["property_id"] = p.pk if p else None
                        r["property_name"] = p.title if p else ""
                        if r["property_text"] and not p:
                            r["message"] = (r["message"] + f" Property in file: {r['property_text']}").strip()
                    request.session["lead_import"] = {"rows": [{k: r[k] for k in ("name", "phone", "email", "interest", "source", "property_id", "budget", "message", "received", "status", "lost_reason")} for r in ok]}
                    ctx["preview"] = {"filename": upload.name, "total": len(rows), "ok": len(ok), "dup": dup, "bad": [r for r in rows if r["problems"]][:25],
                                      "bad_count": len(rows) - len(ok), "sample": ok[:8], "columns": ", ".join(parsed["columns"].values()),
                                      "unmapped": ", ".join(parsed["unmapped"]) or "none"}
        elif action == "confirm":
            data = request.session.pop("lead_import", None)
            if not data:
                messages.error(request, "That import expired. Upload the file again.")
            else:
                made = merged = 0
                for r in data["rows"]:
                    try:
                        lead, created = add_lead(user=request.user, name=r["name"], phone=r["phone"], interest=r["interest"], source=r["source"],
                                                 prop=Property.objects.filter(pk=r["property_id"]).first(), email=r["email"], budget=r["budget"],
                                                 message=r["message"], status=r["status"], lost_reason=r["lost_reason"],
                                                 received_on=date.fromisoformat(r["received"]), import_mode=True)
                    except ValueError:
                        continue
                    made += created
                    merged += not created
                messages.success(request, f"Imported {made} lead{'s' if made != 1 else ''}." + (f" {merged} matched an open lead and were added as notes." if merged else ""))
                return redirect("desk:leads")
    return render(request, "desk/lead_import.html", ctx)


@staff_required
def lead_import_sample(request):
    resp = HttpResponse(importer.SAMPLE, content_type="text/csv; charset=utf-8")
    resp["Content-Disposition"] = 'attachment; filename="leads-sample.csv"'
    return resp


# ---------- properties ----------
@staff_required
def properties(request):
    start = analytics.window(30)[2]
    qs = Property.objects.select_related("locality").prefetch_related("images")
    q = request.GET.get("q", "").strip()
    if q:
        qs = qs.filter(Q(title__icontains=q) | Q(locality__name__icontains=q))
    show = request.GET.get("show", "")
    if show == "live":
        qs = qs.filter(is_published=True)
    elif show == "hidden":
        qs = qs.filter(is_published=False)
    if request.GET.get("type"):
        qs = qs.filter(property_type=request.GET["type"])
    rows = list(analytics.annotate_interest(qs, start))
    for p in rows:
        p.score = analytics.score(p)
        imgs = list(p.images.all())
        p.cover = imgs[0].image.url if imgs else ""
    sort = request.GET.get("sort", "new")
    key = {"interest": lambda p: -p.score, "views": lambda p: -p.views, "leads": lambda p: -p.lead_n,
           "price": lambda p: -p.price}.get(sort)
    if key:
        rows.sort(key=key)
    return render(request, "desk/properties.html", {
        "active": "props", "rows": rows, "f": request.GET, "sort": sort,
        "types": [t[0] for t in Property._meta.get_field("property_type").choices]})


def _save_photos(request, prop):
    remove = [int(i) for i in request.POST.getlist("remove") if i.isdigit()]
    for im in prop.images.filter(pk__in=remove):
        im.image.delete(save=False)
        im.delete()
    uploaded, skipped = 0, 0
    room = max(0, 20 - prop.images.count())
    for f in request.FILES.getlist("photos")[:room]:
        try:
            ImageField().clean(f)  # real image check (Pillow), not just the file name
            if f.size > 5 * 1024 * 1024:
                raise ValidationError("too big")
        except ValidationError:
            skipped += 1
            continue
        PropertyImage.objects.create(property=prop, image=f, order=999)
        uploaded += 1
    imgs = list(prop.images.all())
    cover = request.POST.get("cover", "")
    imgs.sort(key=lambda i: (str(i.pk) != cover, i.order, i.pk))
    for n, im in enumerate(imgs):
        if im.order != n:
            im.order = n
            im.save(update_fields=["order"])
    if skipped:
        messages.warning(request, f"{skipped} file(s) skipped: they were not valid images under 5 MB.")
    return uploaded


@staff_required
def property_edit(request, pk=None):
    obj = get_object_or_404(Property, pk=pk) if pk else None
    form = PropertyForm(request.POST or None, instance=obj, user=request.user)
    if request.method == "POST" and form.is_valid():
        prop = form.save()
        n = _save_photos(request, prop)
        messages.success(request, f"Saved \"{prop.title}\"" + (f" with {n} new photo(s)." if n else "."))
        return redirect("desk:properties")
    layout = [("Basics", ["title", "locality", "listing_type", "property_type", "status", "bedrooms", "area_sqft", "price"]),
              ("Details", ["description", "floor", "total_floors", "facing", "furnishing", "age_years", "parking", "address_line"]),
              ("Amenities", ["amenities"]),
              ("Visibility", ["is_published", "is_featured", "is_verified"])]
    sections = [(t, [form[n] for n in names if n in form.fields]) for t, names in layout]
    return render(request, "desk/property_form.html", {
        "active": "props", "form": form, "obj": obj, "sections": sections,
        "images": list(obj.images.all()) if obj else []})


@staff_required
@require_POST
def property_toggle(request, pk, field):
    if field not in ("is_published", "is_featured", "is_verified"):
        return JsonResponse({"ok": False}, status=400)
    if field == "is_verified" and not request.user.is_superuser:
        return JsonResponse({"ok": False, "error": "Only the owner can verify."}, status=403)
    obj = get_object_or_404(Property, pk=pk)
    setattr(obj, field, not getattr(obj, field))
    obj.save(update_fields=[field, "updated_at"])
    return JsonResponse({"ok": True, "value": getattr(obj, field)})


@staff_required
@require_POST
def property_delete(request, pk):
    obj = get_object_or_404(Property, pk=pk)
    title = obj.title
    for im in obj.images.all():
        im.image.delete(save=False)
    obj.delete()
    messages.success(request, f"Deleted \"{title}\". Leads that mentioned it were kept.")
    return redirect("desk:properties")


# ---------- reminders ----------
def _body(request):
    try:
        data = json.loads(request.body.decode("utf-8"))
        return data if isinstance(data, dict) else {}
    except (ValueError, UnicodeDecodeError):
        return {}


@staff_required
def reminders_page(request):
    aud = request.GET.get("aud", "") if request.GET.get("aud") in ("buyer", "seller") else ""
    interest = request.GET.get("interest", "")
    due = reminders.due_leads(aud=aud or None, interest=interest or None)
    labels = dict(Inquiry.STATUS)
    counts = {s: sum(1 for l in due if l.status == s) for s in cadence.STAGE_ORDER}
    stage = request.GET.get("stage", "")
    if stage not in cadence.STAGE_ORDER:
        stage = next((s for s in cadence.STAGE_ORDER if counts[s]), "new")
    rows = [l for l in due if l.status == stage]
    for l in rows:
        l.msg = reminders.message_for(l, request.user)
    rule = reminders.get_rules()[stage]
    return render(request, "desk/reminders.html", {
        "active": "remind", "stage": stage, "stage_label": labels[stage], "aud": aud, "interest": interest, "interests": Inquiry.INTEREST,
        "tabs": [{"key": s, "label": labels[s], "n": counts[s]} for s in cadence.STAGE_ORDER], "rows": rows, "total": len(due),
        "rule_text": f"A {labels[stage]} lead is due a nudge after {cadence.humanize_hours(rule.gap_hours)} without contact, up to {rule.max_nudges} message(s)." if rule.active else "Reminders are switched off for this stage.",
        "quiet": cadence.is_quiet(timezone.localtime().hour), "email_live": bool(settings.EMAIL_HOST),
        "email_any": any(l.email for l in rows)})


@staff_required
@require_POST
def reminder_sent(request, pk):
    lead = get_object_or_404(Inquiry, pk=pk)
    body = str(_body(request).get("body", "")).strip()[:1000]
    if lead.do_not_contact or not body or lead.status not in cadence.STAGE_ORDER:
        return JsonResponse({"ok": False, "error": "This lead cannot be messaged right now."}, status=400)
    reminders.mark_sent(lead, "whatsapp", body, request.user)
    return JsonResponse({"ok": True})


@staff_required
@require_POST
def reminder_email(request, pk):
    lead = get_object_or_404(Inquiry.objects.select_related("property"), pk=pk)
    body = str(_body(request).get("body", "")).strip()[:1000]
    if lead.do_not_contact or not lead.email or not body or lead.status not in cadence.STAGE_ORDER:
        return JsonResponse({"ok": False, "error": "This lead has no email or cannot be messaged."}, status=400)
    subject = f"Following up: {lead.property.title}" if lead.property else "Following up on your enquiry"
    try:
        send_mail(subject, f"{body}\n\n{settings.EMAIL_SIGNATURE}", settings.DEFAULT_FROM_EMAIL, [lead.email], fail_silently=False)
    except Exception:  # SMTP down, wrong password, bad address: tell the broker, do not log a message that never left
        return JsonResponse({"ok": False, "error": "The email could not be sent. Check the email settings."}, status=502)
    reminders.mark_sent(lead, "email", body, request.user)
    return JsonResponse({"ok": True})


@staff_required
@require_POST
def reminder_snooze(request, pk):
    lead = get_object_or_404(Inquiry, pk=pk)
    days = _body(request).get("days")
    if str(days) not in ("1", "3", "7"):
        return JsonResponse({"ok": False}, status=400)
    reminders.snooze(lead, int(days), request.user)
    return JsonResponse({"ok": True})


@staff_required
@require_POST
def lead_optout(request, pk):
    lead = get_object_or_404(Inquiry, pk=pk)
    lead.do_not_contact = not lead.do_not_contact
    lead.save(update_fields=["do_not_contact", "updated_at"])
    add_note(lead, "Marked do not contact" if lead.do_not_contact else "Messages allowed again", request.user, True)
    reminders.cache.delete(reminders.CACHE_KEY)
    return redirect("desk:lead", pk=pk)


@staff_required
def reminder_settings(request):
    rules, labels = reminders.get_rules(), dict(Inquiry.STATUS)
    if request.method == "POST":
        action = request.POST.get("action")
        if action == "rules":
            ok = True
            for s in cadence.STAGE_ORDER:
                try:
                    gap, mx = int(request.POST.get(f"gap_{s}", "")), int(request.POST.get(f"max_{s}", ""))
                except ValueError:
                    ok = False
                    continue
                if not (1 <= gap <= 24 * 90 and 1 <= mx <= 10):
                    ok = False
                    continue
                ReminderRule.objects.filter(stage=s).update(gap_hours=gap, max_nudges=mx, active=f"on_{s}" in request.POST)
            messages.success(request, "Rules saved.") if ok else messages.error(request, "Some values were not valid and were skipped. Gaps are 1 to 2160 hours, limits 1 to 10.")
        elif action == "templates":
            for aud in ("buyer", "seller"):
                for s in cadence.STAGE_ORDER:
                    text = request.POST.get(f"tpl_{aud}_{s}", "").strip()[:1000]
                    if text and text != cadence.DEFAULT_TEMPLATES[(aud, s)]:
                        MessageTemplate.objects.update_or_create(audience=aud, stage=s, defaults={"body": text})
                    else:
                        MessageTemplate.objects.filter(audience=aud, stage=s).delete()
            messages.success(request, "Wording saved.")
        elif action == "reset":
            MessageTemplate.objects.all().delete()
            messages.success(request, "Wording reset to the built-in messages.")
        reminders.cache.delete(reminders.CACHE_KEY)
        return redirect("desk:reminder_settings")
    rows = [{"stage": s, "label": labels[s], "rule": rules[s], "buyer": reminders.get_body("buyer", s), "seller": reminders.get_body("seller", s)}
            for s in cadence.STAGE_ORDER]
    return render(request, "desk/reminder_settings.html", {"active": "remind", "rows": rows})
