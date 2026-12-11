"""Finds who is due a nudge and records it when one is sent."""
from datetime import timedelta

from django.core.cache import cache
from django.utils import timezone

from . import cadence
from .leads import add_note, set_status
from .models import Inquiry, LeadNote, MessageTemplate, ReminderRule

CACHE_KEY = "desk:due_count"


def get_rules():
    """Rules for each stage. Missing ones are created with sensible defaults."""
    rules = {r.stage: r for r in ReminderRule.objects.all()}
    for stage, (gap, mx) in cadence.DEFAULT_RULES.items():
        if stage not in rules:
            rules[stage] = ReminderRule.objects.create(stage=stage, gap_hours=gap, max_nudges=mx)
    return rules


def get_body(aud, stage):
    t = MessageTemplate.objects.filter(audience=aud, stage=stage).first()
    return t.body if t else cadence.DEFAULT_TEMPLATES[(aud, stage)]


def message_for(lead, user=None):
    aud = cadence.audience(lead.interest)
    prop = lead.property.title if lead.property else ("your property" if aud == "seller" else "your enquiry")
    broker = (getattr(user, "first_name", "") or "Dream Properties") if user else "Dream Properties"
    return cadence.render(get_body(aud, lead.status), name=lead.name.split()[0] if lead.name else "",
                          property=prop, locality=lead.property.locality.name if lead.property else "", broker=broker)


def lead_state(lead, rules=None, now=None):
    rules = rules or get_rules()
    rule = rules.get(lead.status)
    now = now or timezone.now()
    if rule is None:
        return False, "closed", None, None
    anchor = lead.last_contact_at or lead.created_at
    due, why = cadence.due_state(
        now=now, anchor=anchor, gap_hours=rule.gap_hours, nudges=lead.nudge_count, max_nudges=rule.max_nudges,
        active=rule.active, snoozed_until=lead.snoozed_until, optout=lead.do_not_contact,
        followup_due=bool(lead.follow_up_on and lead.follow_up_on <= timezone.localdate()))
    return due, why, anchor + timedelta(hours=rule.gap_hours), rule


def due_leads(stage=None, aud=None, interest=None, now=None):
    """Open leads whose silence has outlasted their stage's gap, most overdue first."""
    rules, now, out = get_rules(), now or timezone.now(), []
    qs = Inquiry.objects.filter(status__in=list(rules), do_not_contact=False).select_related("property", "property__locality")
    for lead in qs:
        due, why, due_at, rule = lead_state(lead, rules, now)
        if not due:
            continue
        lead.reason, lead.audience = why, cadence.audience(lead.interest)
        lead.overdue_hours = (now - due_at).total_seconds() / 3600
        lead.nudge_label = f"Message {lead.nudge_count + 1} of {rule.max_nudges}"
        if (stage and lead.status != stage) or (aud and lead.audience != aud) or (interest and lead.interest != interest):
            continue
        out.append(lead)
    out.sort(key=lambda l: -l.overdue_hours)
    return out


def summary():
    leads = due_leads()
    labels = dict(Inquiry.STATUS)
    by_stage = [{"key": s, "label": labels[s], "n": sum(1 for l in leads if l.status == s)} for s in cadence.STAGE_ORDER]
    sent = LeadNote.objects.filter(channel__in=["whatsapp", "email"], created_at__gte=timezone.now() - timedelta(days=7)).count()
    return {"total": len(leads), "by_stage": by_stage, "sent_7d": sent,
            "buyers": sum(1 for l in leads if l.audience == "buyer"), "sellers": sum(1 for l in leads if l.audience == "seller"),
            "quiet": cadence.is_quiet(timezone.localtime().hour)}


def mark_sent(lead, channel, body, user=None):
    """Record a message. A first reply moves a New lead to Contacted; otherwise it counts as a nudge."""
    if lead.status == "new":
        set_status(lead, "contacted", user)
    else:
        lead.last_contact_at = timezone.now()
        lead.nudge_count += 1
        lead.snoozed_until = None
        lead.save(update_fields=["last_contact_at", "nudge_count", "snoozed_until", "updated_at"])
    add_note(lead, f"Reminder sent by {channel}: {body}", user, system=True, channel=channel)
    cache.delete(CACHE_KEY)


def snooze(lead, days, user=None):
    lead.snoozed_until = timezone.now() + timedelta(days=days)
    lead.save(update_fields=["snoozed_until", "updated_at"])
    add_note(lead, f"Reminders snoozed for {days} day(s)", user, system=True)
    cache.delete(CACHE_KEY)
