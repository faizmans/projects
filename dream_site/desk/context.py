from django.core.cache import cache

from properties import reminders
from properties.models import Inquiry


def badges(request):
    """Red 'new leads' counter in the sidebar, for signed-in staff only."""
    user = getattr(request, "user", None)
    if user and user.is_authenticated and user.is_staff:
        due = cache.get(reminders.CACHE_KEY)
        if due is None:
            due = len(reminders.due_leads())
            cache.set(reminders.CACHE_KEY, due, 60)
        return {"new_leads": Inquiry.objects.filter(status="new").count(), "due_count": due}
    return {}
