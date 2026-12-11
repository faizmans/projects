"""When is a lead due a nudge, and what do we say? Pure Python (no Django) so the rules are easy to test."""
import re
from datetime import timedelta

STAGE_ORDER = ["new", "contacted", "visit", "negotiation"]  # open stages that get reminders
# stage: (hours of silence before a nudge is due, maximum nudges in that stage)
DEFAULT_RULES = {"new": (4, 2), "contacted": (72, 3), "visit": (48, 3), "negotiation": (48, 4)}
QUIET_FROM, QUIET_UNTIL = 21, 9  # suggest no messages from 9 pm to 9 am local time


def audience(interest):
    """Sellers get seller wording; buyers, tenants and investors get buyer wording."""
    return "seller" if interest == "Sell" else "buyer"


def humanize_hours(h):
    if h < 1:
        return "under an hour"
    if h < 48:
        n = int(h)
        return f"{n} hour{'s' if n != 1 else ''}"
    d = int(h // 24)
    return f"{d} days"


def is_quiet(local_hour):
    return local_hour >= QUIET_FROM or local_hour < QUIET_UNTIL


def due_state(*, now, anchor, gap_hours, nudges, max_nudges, active=True, snoozed_until=None,
              optout=False, closed=False, followup_due=False):
    """Returns (is_due, reason). `anchor` is the last time we were in touch (or when the lead arrived)."""
    if closed:
        return False, "closed"
    if optout:
        return False, "asked not to be contacted"
    if not active:
        return False, "rule switched off"
    if snoozed_until is not None and snoozed_until > now:
        return False, "snoozed"
    if followup_due:  # the broker set this date himself, so the nudge limit does not apply
        return True, "Follow-up date reached"
    if nudges >= max_nudges:
        return False, "nudge limit reached"
    waited = (now - anchor).total_seconds() / 3600
    if waited >= gap_hours:
        return True, f"No contact for {humanize_hours(waited)}"
    return False, "not due yet"


def render(body, **values):
    """Fill {name}, {property}, {locality}, {broker}. Unknown placeholders become empty. Nothing else is evaluated."""
    return re.sub(r"\{(\w+)\}", lambda m: str(values.get(m.group(1), "")), body)


DEFAULT_TEMPLATES = {
    ("buyer", "new"): "Hello {name}, thank you for your interest in {property} with Dream Properties. I would love to understand what you are looking for. When is a good time to talk?",
    ("buyer", "contacted"): "Hello {name}, following up on our chat about {property}. Have you had a chance to think it over? I can share more options or arrange a visit whenever you like.",
    ("buyer", "visit"): "Hello {name}, I hope you liked {property} when you visited. Is there anything I can help with? I can arrange a second look or show you similar options.",
    ("buyer", "negotiation"): "Hello {name}, checking in about {property}. If you wish, I can speak with the owner again about the terms. Shall we find a time to talk?",
    ("seller", "new"): "Hello {name}, thank you for contacting Dream Properties about selling your property. I can arrange a free valuation this week. What time suits you?",
    ("seller", "contacted"): "Hello {name}, following up about your property. Shall I share the valuation range and our plan to find qualified buyers?",
    ("seller", "visit"): "Hello {name}, thank you for your time at your property. I am preparing the valuation and marketing plan and will share it shortly. Is there anything you would like me to include?",
    ("seller", "negotiation"): "Hello {name}, there is interest in your property. Can we speak today about the offer and next steps?",
}
