import json
from datetime import timedelta

from django.contrib.auth.models import User
from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.test import SimpleTestCase, TestCase
from django.urls import reverse
from django.utils import timezone

from desk import analytics
from . import cadence, reminders, services
from .leads import add_lead, register_enquiry, set_status
from .models import Inquiry, Locality, Property, PropertyEvent
from .utils import emi, format_inr, indian_commas, normalize_phone, price_per_sqft


class MoneyLogic(SimpleTestCase):
    def test_format(self):
        self.assertEqual(indian_commas(12345678), "1,23,45,678")
        self.assertEqual(format_inr(16_500_000), "₹1.65 Cr")
        self.assertEqual(format_inr(9_500_000), "₹95 Lakh")
        self.assertEqual(format_inr(45_000, rent=True), "₹45,000 / month")

    def test_rate_and_emi(self):
        self.assertEqual(price_per_sqft(16_500_000, 1800), 9167)
        self.assertEqual(emi(8_000_000, 8.5, 20), 69426)
        self.assertEqual(emi(1_200_000, 0, 10), 10_000)

    def test_phone(self):
        self.assertEqual(normalize_phone("+91 79840 78909"), "7984078909")
        with self.assertRaises(ValueError):
            normalize_phone("12345")


class Base(TestCase):
    def setUp(self):
        cache.clear()
        self.loc = Locality.objects.create(name="Bopal", zone="west", map_x=90, map_y=400)

    def make(self, **kw):
        base = dict(title="Skyline 3 BHK", locality=self.loc, property_type="Apartment", bedrooms=3, area_sqft=1650, price=9_500_000)
        base.update(kw)
        return Property(**base)


class PropertyRules(Base):
    def test_valid_and_slug(self):
        p = self.make(); p.full_clean(); p.save()
        self.assertEqual(p.slug, "skyline-3-bhk-bopal")
        p2 = self.make(); p2.save()
        self.assertEqual(p2.slug, "skyline-3-bhk-bopal-2")

    def test_bhk_rules(self):
        with self.assertRaises(ValidationError):
            self.make(bedrooms=0).full_clean()
        with self.assertRaises(ValidationError):
            self.make(property_type="Plot", bedrooms=2).full_clean()

    def test_price_typo_guard(self):
        with self.assertRaises(ValidationError):
            self.make(price=9_500).full_clean()

    def test_floor_rule(self):
        with self.assertRaises(ValidationError):
            self.make(floor=9, total_floors=5).full_clean()

    def test_payload(self):
        self.make().save()
        row = services.listings_payload()[0]
        self.assertEqual(row["p"], 95.0)
        self.assertFalse(row["v"])


class LeadLogic(Base):
    def test_status_records_first_response_and_note(self):
        lead = Inquiry.objects.create(name="A", phone="9825011111", interest="Buy")
        self.assertTrue(set_status(lead, "contacted"))
        lead.refresh_from_db()
        self.assertIsNotNone(lead.first_response_at)
        self.assertEqual(lead.notes_log.count(), 1)
        self.assertFalse(set_status(lead, "contacted"))
        with self.assertRaises(ValueError):
            set_status(lead, "bogus")

    def test_repeat_enquiry_does_not_duplicate(self):
        p = self.make(); p.save()
        a, created = register_enquiry(name="A", phone="9825011111", interest="Buy")
        b, created2 = register_enquiry(name="A", phone="9825011111", interest="Buy", property_id=p.pk, source="property")
        self.assertTrue(created); self.assertFalse(created2)
        self.assertEqual(Inquiry.objects.count(), 1)
        b.refresh_from_db()
        self.assertEqual(b.property_id, p.pk)

    def test_closed_lead_allows_new_one(self):
        a, _ = register_enquiry(name="A", phone="9825011111", interest="Buy")
        set_status(a, "won")
        _, created = register_enquiry(name="A", phone="9825011111", interest="Rent")
        self.assertTrue(created)


class Endpoints(Base):
    def post(self, name, body):
        return self.client.post(reverse(name), json.dumps(body), content_type="application/json")

    def test_enquiry_saves_with_property(self):
        p = self.make(); p.save()
        r = self.post("enquiry", {"name": "Asha", "phone": "+91 98250 11111", "interest": "Buy", "property": p.pk, "source": "property"})
        self.assertEqual(r.status_code, 200)
        lead = Inquiry.objects.get()
        self.assertEqual((lead.phone, lead.property_id, lead.source), ("9825011111", p.pk, "property"))

    def test_enquiry_rejects_bad_phone_and_honeypot(self):
        self.assertEqual(self.post("enquiry", {"name": "A", "phone": "123", "interest": "Buy"}).status_code, 400)
        self.post("enquiry", {"name": "Bot", "phone": "9825011111", "interest": "Buy", "website": "spam"})
        self.assertEqual(Inquiry.objects.count(), 0)

    def test_track_counts_once_per_visitor(self):
        p = self.make(); p.save()
        for _ in range(3):
            self.post("track", {"p": p.pk, "k": "view", "v": "abc"})
        self.assertEqual(PropertyEvent.objects.filter(kind="view").count(), 1)
        self.assertEqual(self.post("track", {"p": p.pk, "k": "hack", "v": "x"}).status_code, 400)
        self.assertEqual(self.post("track", {"p": 99999, "k": "view", "v": "x"}).status_code, 400)

    def test_get_not_allowed(self):
        self.assertEqual(self.client.get(reverse("enquiry")).status_code, 405)


class DeskSecurity(Base):
    def setUp(self):
        super().setUp()
        self.staff = User.objects.create_user("broker", password="Str0ng-pass-123", is_staff=True)
        self.plain = User.objects.create_user("visitor", password="Str0ng-pass-123")

    def test_anonymous_is_sent_to_login(self):
        for name in ("desk:dashboard", "desk:leads", "desk:properties", "desk:property_new"):
            r = self.client.get(reverse(name))
            self.assertEqual(r.status_code, 302)
            self.assertIn("/login/", r["Location"])

    def test_default_admin_path_is_gone(self):
        self.assertEqual(self.client.get("/admin/").status_code, 404)

    def test_non_staff_cannot_sign_in(self):
        r = self.client.post(reverse("desk:login"), {"username": "visitor", "password": "Str0ng-pass-123"})
        self.assertEqual(r.status_code, 200)
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_staff_sign_in_and_pages(self):
        self.assertEqual(self.client.post(reverse("desk:login"), {"username": "broker", "password": "Str0ng-pass-123"}).status_code, 302)
        p = self.make(); p.save()
        PropertyEvent.objects.create(property=p, kind="view", visitor="a")
        register_enquiry(name="A", phone="9825011111", interest="Buy", property_id=p.pk, source="property")
        for name in ("desk:dashboard", "desk:leads", "desk:properties", "desk:property_new", "desk:password"):
            self.assertEqual(self.client.get(reverse(name)).status_code, 200, name)
        self.assertEqual(self.client.get(reverse("desk:leads") + "?view=table").status_code, 200)

    def test_lockout_after_failed_attempts(self):
        for _ in range(5):
            self.client.post(reverse("desk:login"), {"username": "broker", "password": "wrong"})
        r = self.client.post(reverse("desk:login"), {"username": "broker", "password": "Str0ng-pass-123"})
        self.assertEqual(r.status_code, 429)

    def test_logout_requires_post(self):
        self.client.force_login(self.staff)
        self.assertEqual(self.client.get(reverse("desk:logout")).status_code, 405)

    def test_only_owner_verifies(self):
        p = self.make(); p.save()
        self.client.force_login(self.staff)
        r = self.client.post(reverse("desk:property_toggle", args=[p.pk, "is_verified"]))
        self.assertEqual(r.status_code, 403)


class Analytics(Base):
    def test_dashboard_numbers(self):
        p = self.make(); p.save()
        for kind in ("view", "view", "save", "whatsapp"):
            PropertyEvent.objects.create(property=p, kind=kind, visitor=kind)
        lead, _ = register_enquiry(name="A", phone="9825011111", interest="Buy", property_id=p.pk, source="property")
        set_status(lead, "won")
        d = analytics.dashboard(30)
        self.assertEqual(d["kpis"][0]["num"], 1)
        self.assertEqual(d["kpis"][1]["num"], 100)
        top = d["top_props"][0]
        self.assertEqual((top.views, top.saves, top.taps, top.lead_n), (2, 1, 1, 1))
        self.assertEqual(top.score, 2 + 3 + 5 + 10)


class CadenceRules(SimpleTestCase):
    def due(self, **kw):
        from datetime import datetime
        now = datetime(2026, 12, 10, 12, 0)
        base = dict(now=now, anchor=now - timedelta(hours=80), gap_hours=72, nudges=0, max_nudges=3)
        base.update(kw)
        return cadence.due_state(**base)[0]

    def test_gap_edges(self):
        from datetime import datetime
        now = datetime(2026, 12, 10, 12, 0)
        self.assertTrue(self.due())
        self.assertFalse(self.due(anchor=now - timedelta(hours=71)))
        self.assertTrue(self.due(anchor=now - timedelta(hours=72)))

    def test_limits_and_overrides(self):
        from datetime import datetime
        now = datetime(2026, 12, 10, 12, 0)
        self.assertFalse(self.due(nudges=3))
        self.assertTrue(self.due(nudges=3, followup_due=True))
        self.assertFalse(self.due(snoozed_until=now + timedelta(hours=1)))
        self.assertFalse(self.due(optout=True, followup_due=True))
        self.assertFalse(self.due(active=False))

    def test_audience_quiet_and_render(self):
        self.assertEqual(cadence.audience("Sell"), "seller")
        self.assertEqual(cadence.audience("Rent"), "buyer")
        self.assertTrue(cadence.is_quiet(21) and cadence.is_quiet(8))
        self.assertFalse(cadence.is_quiet(9) or cadence.is_quiet(20))
        self.assertEqual(cadence.render("Hi {name} {x} {a.b}", name="Asha"), "Hi Asha  {a.b}")


class Reminders(Base):
    def mk(self, status="contacted", hours_ago=100, **kw):
        lead = Inquiry.objects.create(name="Asha Patel", phone=kw.pop("phone", "9825011111"), interest=kw.pop("interest", "Buy"), status=status, **kw)
        when = timezone.now() - timedelta(hours=hours_ago)
        Inquiry.objects.filter(pk=lead.pk).update(created_at=when, last_contact_at=None if status == "new" else when)
        lead.refresh_from_db()
        return lead

    def test_due_only_after_stage_gap(self):
        old, fresh = self.mk(hours_ago=80), self.mk(hours_ago=10, phone="9825022222")
        ids = [l.pk for l in reminders.due_leads()]
        self.assertIn(old.pk, ids)
        self.assertNotIn(fresh.pk, ids)

    def test_new_lead_is_due_after_four_hours(self):
        self.assertIn(self.mk(status="new", hours_ago=5).pk, [l.pk for l in reminders.due_leads()])
        self.assertNotIn(self.mk(status="new", hours_ago=2, phone="9825033333").pk, [l.pk for l in reminders.due_leads()])

    def test_closed_and_optout_never_due(self):
        won, nope = self.mk(status="won"), self.mk(phone="9825044444", do_not_contact=True)
        ids = [l.pk for l in reminders.due_leads()]
        self.assertNotIn(won.pk, ids)
        self.assertNotIn(nope.pk, ids)

    def test_first_message_moves_new_to_contacted(self):
        lead = self.mk(status="new", hours_ago=6)
        reminders.mark_sent(lead, "whatsapp", "Hello")
        lead.refresh_from_db()
        self.assertEqual((lead.status, lead.nudge_count), ("contacted", 0))
        self.assertIsNotNone(lead.first_response_at)
        self.assertTrue(lead.notes_log.filter(channel="whatsapp").exists())
        self.assertNotIn(lead.pk, [l.pk for l in reminders.due_leads()])

    def test_later_message_counts_as_a_nudge_until_limit(self):
        lead = self.mk(status="visit", hours_ago=100)
        for n in range(1, 4):
            reminders.mark_sent(lead, "whatsapp", "Hi")
            lead.refresh_from_db()
            self.assertEqual(lead.nudge_count, n)
        Inquiry.objects.filter(pk=lead.pk).update(last_contact_at=timezone.now() - timedelta(hours=200))
        self.assertNotIn(lead.pk, [l.pk for l in reminders.due_leads()])  # limit of 3 reached
        Inquiry.objects.filter(pk=lead.pk).update(follow_up_on=timezone.localdate())
        self.assertIn(lead.pk, [l.pk for l in reminders.due_leads()])    # his own follow-up date overrides

    def test_stage_change_restarts_clock(self):
        lead = self.mk(hours_ago=100)
        set_status(lead, "negotiation")
        self.assertNotIn(lead.pk, [l.pk for l in reminders.due_leads()])

    def test_snooze_and_repeat_enquiry(self):
        lead = self.mk(hours_ago=100)
        reminders.snooze(lead, 3)
        self.assertNotIn(lead.pk, [l.pk for l in reminders.due_leads()])
        register_enquiry(name="Asha", phone="9825011111", interest="Buy")  # she wrote again
        self.assertIn(lead.pk, [l.pk for l in reminders.due_leads()])

    def test_wording_by_audience_and_property(self):
        p = self.make(); p.save()
        seller = self.mk(interest="Sell")
        buyer = self.mk(phone="9825055555", property=p)
        self.assertIn("valuation", reminders.message_for(seller))
        text = reminders.message_for(buyer)
        self.assertIn("Skyline 3 BHK", text)
        self.assertIn("Asha", text)

    def test_stage_and_audience_filters(self):
        self.mk(status="contacted", interest="Sell")
        self.mk(status="visit", phone="9825066666")
        self.assertEqual({l.status for l in reminders.due_leads(stage="contacted")}, {"contacted"})
        self.assertEqual({l.audience for l in reminders.due_leads(aud="seller")}, {"seller"})


class ReminderEndpoints(Base):
    def setUp(self):
        super().setUp()
        self.staff = User.objects.create_user("broker", password="Str0ng-pass-123", is_staff=True)
        self.client.force_login(self.staff)

    def lead(self, **kw):
        return Inquiry.objects.create(name="Asha Patel", phone="9825011111", interest="Buy", status="contacted", **kw)

    def post(self, name, pk, body):
        return self.client.post(reverse(name, args=[pk]), json.dumps(body), content_type="application/json")

    def test_whatsapp_log(self):
        lead = self.lead()
        self.assertEqual(self.post("desk:reminder_sent", lead.pk, {"body": "Hello"}).status_code, 200)
        lead.refresh_from_db()
        self.assertEqual(lead.nudge_count, 1)

    def test_email_sends_and_logs(self):
        lead = self.lead(email="asha@example.com")
        self.assertEqual(self.post("desk:reminder_email", lead.pk, {"body": "Hello Asha"}).status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ["asha@example.com"])
        self.assertTrue(lead.notes_log.filter(channel="email").exists())

    def test_email_refused_without_address_or_when_opted_out(self):
        self.assertEqual(self.post("desk:reminder_email", self.lead().pk, {"body": "Hi"}).status_code, 400)
        out = self.lead(email="a@example.com", do_not_contact=True)
        self.assertEqual(self.post("desk:reminder_email", out.pk, {"body": "Hi"}).status_code, 400)
        self.assertEqual(len(mail.outbox), 0)

    def test_snooze_validates(self):
        lead = self.lead()
        self.assertEqual(self.post("desk:reminder_snooze", lead.pk, {"days": 9}).status_code, 400)
        self.assertEqual(self.post("desk:reminder_snooze", lead.pk, {"days": 3}).status_code, 200)

    def test_pages_and_settings(self):
        for name in ("desk:reminders", "desk:reminder_settings"):
            self.assertEqual(self.client.get(reverse(name)).status_code, 200, name)
        r = self.client.post(reverse("desk:reminder_settings"), {"action": "rules", "gap_contacted": "48", "max_contacted": "2",
                                                                "on_contacted": "on", "gap_new": "4", "max_new": "2", "on_new": "on",
                                                                "gap_visit": "48", "max_visit": "3", "on_visit": "on",
                                                                "gap_negotiation": "48", "max_negotiation": "4", "on_negotiation": "on"})
        self.assertEqual(r.status_code, 302)
        self.assertEqual(reminders.get_rules()["contacted"].gap_hours, 48)

    def test_anonymous_cannot_send(self):
        self.client.logout()
        lead = self.lead()
        self.assertEqual(self.post("desk:reminder_sent", lead.pk, {"body": "x"}).status_code, 302)


class ManualLeadsAndLostReasons(Base):
    def test_lost_needs_a_reason_and_reopen_clears_it(self):
        lead = Inquiry.objects.create(name="A", phone="9825011111", interest="Buy", status="contacted")
        with self.assertRaises(ValueError):
            set_status(lead, "lost")
        set_status(lead, "lost", reason="price")
        lead.refresh_from_db()
        self.assertEqual((lead.status, lead.lost_reason), ("lost", "price"))
        self.assertTrue(lead.notes_log.filter(text__contains="Price too high").exists())
        set_status(lead, "contacted")
        lead.refresh_from_db()
        self.assertEqual(lead.lost_reason, "")

    def test_add_by_hand_backdates_and_starts_clock(self):
        day = timezone.localdate() - timedelta(days=5)
        lead, created = add_lead(user=None, name="Walk In", phone="9825011111", interest="Buy", source="walkin", spoke=True, received_on=day)
        self.assertTrue(created)
        self.assertEqual((lead.source, lead.status), ("walkin", "contacted"))
        self.assertEqual(timezone.localtime(lead.created_at).date(), day)
        self.assertIsNotNone(lead.last_contact_at)
        self.assertNotIn(lead.pk, [l.pk for l in reminders.due_leads()])  # just spoke: not due

    def test_add_by_hand_merges_duplicates(self):
        a, _ = add_lead(user=None, name="A", phone="9825011111", interest="Buy", source="phone")
        b, created = add_lead(user=None, name="A again", phone="9825011111", interest="Buy", source="99acres", message="saw listing")
        self.assertFalse(created)
        self.assertEqual(Inquiry.objects.count(), 1)
        self.assertTrue(a.notes_log.filter(text__contains="99acres").exists())

    def test_response_time_ignores_hand_entered_leads(self):
        web = Inquiry.objects.create(name="W", phone="9825011111", interest="Buy", source="form")
        hand = Inquiry.objects.create(name="H", phone="9825022222", interest="Buy", source="phone")
        t = timezone.now() - timedelta(hours=3)
        Inquiry.objects.filter(pk=web.pk).update(created_at=t, first_response_at=t + timedelta(minutes=30))
        Inquiry.objects.filter(pk=hand.pk).update(created_at=t, first_response_at=t)
        self.assertEqual(analytics.dashboard(30)["kpis"][2]["text"], "30 min")

    def test_lost_reasons_and_source_table(self):
        for i, (src, status, why) in enumerate([("99acres", "won", ""), ("99acres", "lost", "price"), ("phone", "lost", "price"), ("phone", "lost", "no_response")]):
            lead = Inquiry.objects.create(name=f"L{i}", phone=f"98250{i}1111", interest="Buy", source=src, status=status, lost_reason=why)
        d = analytics.dashboard(30)
        self.assertEqual({x["k"]: x["v"] for x in d["chart"]["lost"]}, {"Price too high": 2, "No response": 1})
        row = {s["k"]: s for s in d["sources"]}["99acres"]
        self.assertEqual((row["n"], row["won"], row["rate"]), (2, 1, 50))

    def test_public_form_cannot_claim_a_portal_source(self):
        self.client.post(reverse("enquiry"), json.dumps({"name": "A", "phone": "9825011111", "interest": "Buy", "source": "99acres"}), content_type="application/json")
        self.assertEqual(Inquiry.objects.get().source, "form")


class DeskLeadPages(Base):
    def setUp(self):
        super().setUp()
        self.staff = User.objects.create_user("broker", password="Str0ng-pass-123", is_staff=True)
        self.client.force_login(self.staff)

    def test_add_lead_form(self):
        self.assertEqual(self.client.get(reverse("desk:lead_new")).status_code, 200)
        bad = self.client.post(reverse("desk:lead_new"), {"name": "A", "phone": "123", "interest": "Buy", "source": "phone"})
        self.assertEqual(bad.status_code, 200)
        self.assertEqual(Inquiry.objects.count(), 0)
        future = (timezone.localdate() + timedelta(days=3)).isoformat()
        self.assertEqual(self.client.post(reverse("desk:lead_new"), {"name": "A", "phone": "9825011111", "interest": "Buy", "source": "phone", "received_on": future}).status_code, 200)
        ok = self.client.post(reverse("desk:lead_new"), {"name": "Asha", "phone": "+91 98250 11111", "interest": "Buy", "source": "magicbricks", "spoke": "on"})
        self.assertEqual(ok.status_code, 302)
        lead = Inquiry.objects.get()
        self.assertEqual((lead.phone, lead.source, lead.status), ("9825011111", "magicbricks", "contacted"))

    def test_lost_api_needs_reason(self):
        lead = Inquiry.objects.create(name="A", phone="9825011111", interest="Buy", status="contacted")
        url = reverse("desk:lead_status", args=[lead.pk])
        self.assertEqual(self.client.post(url, json.dumps({"status": "lost"}), content_type="application/json").status_code, 400)
        self.assertEqual(self.client.post(url, json.dumps({"status": "lost", "reason": "budget"}), content_type="application/json").status_code, 200)
        lead.refresh_from_db()
        self.assertEqual(lead.lost_reason, "budget")

    def test_csv_preview_then_confirm(self):
        day = (timezone.localdate() - timedelta(days=3)).isoformat()
        data = f"Name,Phone,Source,Date,Status\nAsha,9825011111,99acres,{day},Contacted\nBad,123,,,\n".encode()
        r = self.client.post(reverse("desk:lead_import"), {"action": "preview", "source": "other", "interest": "Buy", "file": SimpleUploadedFile("x.csv", data, content_type="text/csv")})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(Inquiry.objects.count(), 0)  # nothing saved before confirming
        r = self.client.post(reverse("desk:lead_import"), {"action": "confirm"})
        self.assertEqual(r.status_code, 302)
        lead = Inquiry.objects.get()
        self.assertEqual((lead.source, lead.status), ("99acres", "contacted"))
        self.assertEqual(timezone.localtime(lead.created_at).date().isoformat(), day)
        self.assertNotIn(lead.pk, [l.pk for l in reminders.due_leads()])  # imported leads do not flood the queue

    def test_csv_skips_people_already_in_pipeline(self):
        Inquiry.objects.create(name="Existing", phone="9825011111", interest="Buy")
        data = b"Name,Phone\nAsha,9825011111\n"
        self.client.post(reverse("desk:lead_import"), {"action": "preview", "file": SimpleUploadedFile("x.csv", data)})
        self.client.post(reverse("desk:lead_import"), {"action": "confirm"})
        self.assertEqual(Inquiry.objects.count(), 1)

    def test_sample_csv(self):
        r = self.client.get(reverse("desk:lead_import_sample"))
        self.assertEqual(r.status_code, 200)
        self.assertIn("text/csv", r["Content-Type"])
