"""Lead rules in one place so the website, desk and tests all behave the same."""
from datetime import datetime, time, timedelta

from django.utils import timezone

from .models import Inquiry, LeadNote, Property

LABEL = dict(Inquiry.STATUS)
LOST_LABEL = dict(Inquiry.LOST)
SOURCE_LABEL = dict(Inquiry.SOURCE)
WEB_SOURCES = ("form", "valuation", "property")  # system-timed leads; used for response-time stats


def add_note(lead, text, author=None, system=False, channel=""):
    return LeadNote.objects.create(inquiry=lead, text=text, author=author, is_system=system, channel=channel)


def set_status(lead, new, user=None, reason=""):
    """Move a lead through the pipeline. Losing a lead needs a reason, so we learn why deals die."""
    if new not in LABEL:
        raise ValueError("Unknown status.")
    if new == "lost" and reason not in LOST_LABEL:
        raise ValueError("Choose why this lead was lost.")
    if new == lead.status:
        return False
    old = lead.status
    lead.status = new
    lead.lost_reason = reason if new == "lost" else ""
    fields = ["status", "lost_reason", "updated_at", "last_contact_at", "nudge_count", "snoozed_until"]
    lead.last_contact_at = None if new == "new" else timezone.now()  # a stage change restarts the reminder clock
    lead.nudge_count = 0
    lead.snoozed_until = None
    if old == "new" and lead.first_response_at is None:
        lead.first_response_at = timezone.now()
        fields.append("first_response_at")
    lead.save(update_fields=fields)
    extra = f" ({LOST_LABEL[reason]})" if new == "lost" else ""
    add_note(lead, f"Status changed: {LABEL[old]} to {LABEL[new]}{extra}", user, system=True)
    return True


def find_open_duplicate(phone, days=14):
    """An open lead for the same mobile number from the last `days` days, if any."""
    since = timezone.now() - timedelta(days=days)
    return (Inquiry.objects.filter(phone=phone, created_at__gte=since).exclude(status__in=["won", "lost"])
            .order_by("-created_at").first())


def add_lead(*, user, name, phone, interest, source, prop=None, email="", budget="", message="", status="new",
             lost_reason="", follow_up_on=None, received_on=None, spoke=False, import_mode=False):
    """Create a lead by hand or from an import. A repeat person is merged into their open lead, never duplicated.
    Returns (lead, created)."""
    now = timezone.now()
    label = SOURCE_LABEL.get(source, source)
    dup = find_open_duplicate(phone)
    if dup:
        if prop and not dup.property_id:
            dup.property = prop
        if follow_up_on:
            dup.follow_up_on = follow_up_on
        if spoke or import_mode:
            dup.last_contact_at = now
        else:  # they reached out again and we have not spoken: due now
            dup.last_contact_at, dup.nudge_count, dup.snoozed_until = None, 0, None
        dup.save()
        add_note(dup, f"Contacted again via {label}. {message}".strip(), user, system=True)
        return dup, False
    if status == "lost" and lost_reason not in LOST_LABEL:
        raise ValueError("Choose why this lead was lost.")
    lead = Inquiry.objects.create(name=name, phone=phone, email=email, interest=interest, source=source, budget=budget,
                                  message=message, property=prop, status="contacted" if (spoke and status == "new") else status,
                                  lost_reason=lost_reason if status == "lost" else "", follow_up_on=follow_up_on)
    updates = {}
    if received_on and received_on < timezone.localdate():  # real arrival date, not the day it was typed in
        updates["created_at"] = timezone.make_aware(datetime.combine(received_on, time(12, 0)))
    if spoke or import_mode:
        updates["last_contact_at"] = now  # imported or just-spoken leads start their reminder clock now
    if updates:
        Inquiry.objects.filter(pk=lead.pk).update(**updates)
        lead.refresh_from_db()
    add_note(lead, ("Imported from CSV" if import_mode else "Added by hand") + f" ({label})", user, system=True)
    return lead, True


def register_enquiry(*, name, phone, interest, email="", budget="", message="", source="form", property_id=None):
    """Create a lead, or attach a repeat enquiry to the same person's open lead (last 14 days)."""
    prop = Property.objects.filter(pk=property_id, is_published=True).first() if property_id else None
    recent = timezone.now() - timedelta(days=14)
    existing = (Inquiry.objects.filter(phone=phone, created_at__gte=recent)
                .exclude(status__in=["won", "lost"]).order_by("-created_at").first())
    if existing:
        about = f"{prop.title}" if prop else interest
        add_note(existing, f"Enquired again ({source}): {about}. {message}".strip(), system=True)
        if prop and not existing.property_id:
            existing.property = prop
        existing.last_contact_at = None  # they reached out again: they are waiting on us, so due now
        existing.nudge_count = 0
        existing.snoozed_until = None
        existing.save()  # bumps updated_at so it rises on the board
        return existing, False
    lead = Inquiry.objects.create(name=name, phone=phone, email=email, interest=interest, budget=budget,
                                  message=message, source=source, property=prop)
    return lead, True
